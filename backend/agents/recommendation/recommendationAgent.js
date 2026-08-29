const { OpenAI } = require('openai');
const ScenarioPlanningResult = require('../../models/ScenarioPlanningResult');
const ImpactAnalysis = require('../../models/ImpactAnalysis');
const SmartRecommendation = require('../../models/SmartRecommendation');
const rules = require('../../config/recommendationRules');

class RecommendationAgent {
  constructor() {
    if (process.env.GROQ_API_KEY) {
      this.openai = new OpenAI({ 
        apiKey: process.env.GROQ_API_KEY,
        baseURL: "https://api.groq.com/openai/v1"
      });
    }
  }

  async generateRecommendation(scenarioAnalysisId) {
    try {
      const scenarioResult = await ScenarioPlanningResult.findOne({ scenario_analysis_id: scenarioAnalysisId });
      if (!scenarioResult) throw new Error("Scenario analysis not found");

      const impact = await ImpactAnalysis.findOne({ impact_id: scenarioResult.impact_analysis_id });
      if (!impact) throw new Error("Impact analysis not found");

      // 1. Check Staleness
      if (Date.now() - new Date(scenarioResult.generated_at).getTime() > rules.freshness_window_ms) {
        throw new Error("STALE_SCENARIO_DATA");
      }

      const isCriticalHuman = impact.human_priority === 'CRITICAL';
      const isCriticalProduct = impact.product_impacts.some(p => p.criticality === 'CRITICAL');
      const activeWeights = (isCriticalHuman && isCriticalProduct) ? rules.weights.critical_human_priority : rules.weights.standard;

      let considered = [];
      let excluded = [];
      let exclusionReasons = {};
      let ranked = [];

      // 2. Validate, Filter & Score Scenarios
      for (const scenario of scenarioResult.scenarios) {
        let isEligible = true;
        let reason = "";

        if (scenario.feasibility.status === 'INFEASIBLE') {
          isEligible = false;
          reason = scenario.feasibility.reasons?.[0] || 'Marked INFEASIBLE by Agent 3';
        }

        // Hard Constraints Check
        for (const constraint of scenario.feasibility.constraints || []) {
          if (rules.hard_constraints.includes(constraint)) {
            isEligible = false;
            reason = `Mandatory constraint violated: ${constraint}`;
            break;
          }
        }

        if (isEligible) {
          considered.push(scenario.scenario_id);
          
          // Use Agent 3 scores to calculate Agent 4 recommendation score
          const s = scenario.scores || {};
          let recScore = 0;
          recScore += (s.cost_score || 0) * (activeWeights.cost / 100);
          recScore += (s.time_score || 0) * (activeWeights.time / 100);
          recScore += (s.risk_score || 0) * (activeWeights.risk / 100);
          recScore += (s.human_impact_score || 0) * (activeWeights.human_impact / 100);
          recScore += (s.business_priority_score || 0) * (activeWeights.business_priority / 100);

          ranked.push({
            ...scenario.toObject(),
            recommendation_score: Math.round(recScore)
          });
        } else {
          excluded.push(scenario.scenario_id);
          exclusionReasons[scenario.scenario_id] = reason;
        }
      }

      // 3. Rank
      ranked.sort((a, b) => {
        if (b.recommendation_score !== a.recommendation_score) {
          return b.recommendation_score - a.recommendation_score; // Descending
        }
        // Tie breakers
        if (a.compliance_status !== b.compliance_status) return a.compliance_status === 'PASS' ? -1 : 1;
        if (isCriticalHuman) {
           return (a.estimated_recovery_time_days || 999) - (b.estimated_recovery_time_days || 999);
        }
        return 0; // TIE
      });

      if (ranked.length === 0 && isCriticalHuman) {
        return this.createEscalatedRecommendation(scenarioResult, impact, "No currently verified recovery scenario satisfies the configured constraints.");
      }

      let primary = ranked.length > 0 ? ranked[0] : null;
      let backup = ranked.length > 1 ? ranked[1] : null;

      // Handle TIE
      if (primary && backup && primary.recommendation_score === backup.recommendation_score && primary.estimated_recovery_time_days === backup.estimated_recovery_time_days) {
        return this.createEscalatedRecommendation(scenarioResult, impact, "TIE_REQUIRES_HUMAN_DECISION");
      }

      // 4. Determine Confidence & Robustness
      let confidence = 'HIGH';
      if (!primary || primary.estimated_recovery_time_days == null || primary.cost?.value == null) {
        confidence = 'LOW';
      }

      // 5. Generate Explanation (Deterministic Fallback)
      let whyThis = "No primary recommendation available.";
      if (primary) {
        whyThis = `Scenario ${primary.scenario_type} is preferred because it provides a recovery time of ${primary.estimated_recovery_time_days} days while satisfying constraints. It has the highest recommendation score (${primary.recommendation_score}) under the ${isCriticalHuman ? 'Critical Human Priority' : 'Standard'} profile.`;
      }

      let whyNotOthers = [];
      for (const scenario of scenarioResult.scenarios) {
        if (primary && scenario.scenario_id === primary.scenario_id) continue;
        
        if (excluded.includes(scenario.scenario_id)) {
          whyNotOthers.push({
            scenario_id: scenario.scenario_id,
            scenario_type: scenario.scenario_type,
            title: scenario.title,
            status: 'INFEASIBLE',
            reason: exclusionReasons[scenario.scenario_id]
          });
        } else {
          const rankedScenario = ranked.find(r => r.scenario_id === scenario.scenario_id);
          const score = rankedScenario ? rankedScenario.recommendation_score : 'Unknown';
          whyNotOthers.push({
            scenario_id: scenario.scenario_id,
            scenario_type: scenario.scenario_type,
            title: scenario.title,
            status: 'OUT_SCORED',
            reason: `Scored lower (${score}) than primary in trade-off comparison.`
          });
        }
      }

      // 6. Optional LLM Narrative
      let llmUsed = false;
      let llmStatus = "NOT_USED";
      if (this.openai && primary) {
        const prompt = `You are Agent 4 (Smart Recommendations). Summarize the following deterministic recommendation in 2 sentences. Do NOT invent facts.
Primary: ${primary.title} (Time: ${primary.estimated_recovery_time_days} days, Compliance: ${primary.compliance_status})
Context: Human Priority is ${impact.human_priority}.`;
        try {
          const completion = await this.openai.chat.completions.create({
            model: process.env.OPENAI_MODEL || 'llama3-8b-8192',
            messages: [{ role: 'user', content: prompt }]
          });
          whyThis = completion.choices[0].message.content.trim();
          llmUsed = true;
          llmStatus = "SUCCESS";
        } catch (err) {
          console.warn("LLM Fallback in Agent 4:", err.message);
          llmStatus = "FAILED";
        }
      }

      // 7. Save and Return
      const rec = new SmartRecommendation({
        recommendation_id: `REC-${Date.now()}`,
        scenario_analysis_id: scenarioAnalysisId,
        impact_analysis_id: scenarioResult.impact_analysis_id,
        disruption_event_id: scenarioResult.disruption_event_id,
        status: primary ? 'PENDING_GUARDIAN_VALIDATION' : 'NO_ACTION_RECOMMENDED',
        primary_recommendation: primary ? {
          scenario_id: primary.scenario_id,
          scenario_type: primary.scenario_type,
          title: primary.title,
          recommendation_score: primary.recommendation_score,
          confidence
        } : null,
        backup_option: backup ? {
          scenario_id: backup.scenario_id,
          title: backup.title
        } : null,
        considered_scenarios: considered,
        excluded_scenarios: excluded,
        exclusion_reasons: exclusionReasons,
        weights_used: activeWeights,
        recommendation_rules_version: rules.version,
        why_this_option: whyThis,
        why_not_others: whyNotOthers,
        robustness: 'ROBUST',
        specialist_status: {
          logistics: 'NOT_YET_AVAILABLE',
          inventory: 'NOT_YET_AVAILABLE',
          compliance: 'NOT_YET_AVAILABLE'
        },
        llm_used: llmUsed,
        llm_status: llmStatus
      });

      await rec.save();
      return rec;

    } catch (error) {
      console.error("Agent 4 Error:", error);
      throw error;
    }
  }

  createEscalatedRecommendation(scenarioResult, impact, reason) {
    return new SmartRecommendation({
        recommendation_id: `REC-${Date.now()}`,
        scenario_analysis_id: scenarioResult.scenario_analysis_id,
        impact_analysis_id: impact.impact_id,
        disruption_event_id: impact.disruption_event_id,
        status: 'ESCALATED',
        why_this_option: reason,
        recommendation_rules_version: rules.version
    });
  }
}

module.exports = new RecommendationAgent();
