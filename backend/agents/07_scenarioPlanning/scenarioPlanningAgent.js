const { OpenAI } = require('openai');
const generatorService = require('../../services/agent07_scenarioPlanning/scenarioGeneratorService');
const scoringEngine = require('../../services/agent07_scenarioPlanning/scenarioScoringEngine');
const rules = require('../../config/scenarioRules');

class ScenarioPlanningAgent {
  constructor() {
    if (process.env.GROQ_API_KEY) {
      this.openai = new OpenAI({ 
        apiKey: process.env.GROQ_API_KEY,
        baseURL: "https://api.groq.com/openai/v1"
      });
    }
  }

  async generateScenarios(impactAnalysis) {
    try {
      const scenarios = [];

      // Generate all potential scenarios based on data
      const altSupp = await generatorService.generateAlternativeSupplier(impactAnalysis);
      if (altSupp) scenarios.push(altSupp);

      const invRedist = await generatorService.generateInventoryRedistribution(impactAnalysis);
      if (invRedist) scenarios.push(invRedist);

      const expShip = await generatorService.generateExpeditedShipment(impactAnalysis);
      if (expShip) scenarios.push(expShip);

      const noAct = await generatorService.generateNoAction(impactAnalysis);
      if (noAct) scenarios.push(noAct);

      // Score and rank
      const rankedScenarios = scoringEngine.scoreScenarios(scenarios, impactAnalysis);
      
      const feasibleScenarios = rankedScenarios.filter(s => s.feasibility.status === 'FEASIBLE');
      const recommended = feasibleScenarios.length > 0 ? feasibleScenarios[0] : null;

      const why_not_others = [];
      let recommendation_reason = "Determined via deterministic scoring matrix.";

      if (recommended) {
        // Build the rejection reasons for others
        rankedScenarios.forEach(s => {
          if (s.scenario_id !== recommended.scenario_id) {
            why_not_others.push({
              scenario_id: s.scenario_id,
              title: s.title,
              status: s.feasibility.status === 'INFEASIBLE' ? 'REJECTED' : 'OUT_SCORED',
              reason: s.feasibility.status === 'INFEASIBLE' ? s.feasibility.reasons[0] : 'Scored lower in trade-off comparison.'
            });
          }
        });

        // 3. LLM Narrative Generation (Strictly Descriptive)
        if (this.openai) {
          const prompt = `You are Agent 3 in the ResiliChain system. Summarize why the recommended scenario won.
DO NOT invent any suppliers, locations, monetary values, transit times, or health impacts. Use ONLY the data provided.

Disruption: ${impactAnalysis.disruption_event_id}
Human Priority: ${impactAnalysis.human_priority}
Recommended Option: ${recommended.title}
Advantages: ${recommended.advantages.join(', ')}

Explain in 2 concise sentences why this option is recommended, specifically noting how its advantages address the human priority.`;

          try {
            const response = await this.openai.chat.completions.create({
              model: process.env.OPENAI_MODEL || 'llama3-8b-8192',
              messages: [{ role: 'user', content: prompt }]
            });
            recommendation_reason = response.choices[0].message.content.trim();
          } catch (llmErr) {
            console.warn("Agent 3 LLM Error:", llmErr.message);
          }
        }
      }

      return {
        scenario_analysis_id: `SCEN-PLAN-${Date.now()}`,
        impact_analysis_id: impactAnalysis.impact_id,
        disruption_event_id: impactAnalysis.disruption_event_id,
        scenario_status: "COMPLETED",
        scenarios: rankedScenarios,
        recommended_scenario_id: recommended ? recommended.scenario_id : null,
        recommendation_reason,
        why_not_others,
        decision_factors: impactAnalysis.human_priority === 'CRITICAL' ? rules.weights.critical_human_priority : rules.weights.standard,
        assumptions: ["Synthetic scenario costs and constraints"],
        constraints: ["Must not break cold-chain", "Must protect safety stock"],
        evidence: [],
        generated_at: new Date(),
        data_mode: "SYNTHETIC",
        next_step: "GUARDIAN_VALIDATION"
      };

    } catch (error) {
      console.error("Scenario Planning Agent Error:", error.message);
      return null;
    }
  }
}

module.exports = new ScenarioPlanningAgent();
