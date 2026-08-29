const rules = require('../../config/scenarioRules');

class ScenarioScoringEngine {
  scoreScenarios(scenarios, impactData) {
    const isCriticalHuman = impactData.human_priority === 'CRITICAL';
    const weights = isCriticalHuman ? rules.weights.critical_human_priority : rules.weights.standard;

    // Filter out infeasible
    const feasibleScenarios = scenarios.filter(s => s && s.feasibility.status === 'FEASIBLE');
    
    // Ensure infeasible ones still get returned with 0 score
    const infeasibleScenarios = scenarios.filter(s => s && s.feasibility.status === 'INFEASIBLE');
    infeasibleScenarios.forEach(s => { s.overall_score = 0; s.scores = {}; });

    feasibleScenarios.forEach(scenario => {
      let scores = {
        cost_score: rules.scoring_functions.calculateCostScore(scenario.cost.value),
        time_score: rules.scoring_functions.calculateTimeScore(scenario.estimated_recovery_time_days),
        risk_score: 90, // Baseline, reduced by assumptions
        human_impact_score: isCriticalHuman ? (scenario.estimated_recovery_time_days <= 2 ? 100 : 20) : 50,
        business_priority_score: impactData.business_impact_level === 'CRITICAL' ? 80 : 50
      };

      // Penalize NO_ACTION if human priority is CRITICAL
      if (scenario.scenario_type === 'NO_ACTION' && isCriticalHuman) {
        scores.human_impact_score = 0;
        scores.risk_score = 0;
      }

      // Calculate weighted overall score
      let overall = 0;
      overall += (scores.cost_score * (weights.cost / 100));
      overall += (scores.time_score * (weights.time / 100));
      overall += (scores.risk_score * (weights.risk / 100));
      overall += (scores.human_impact_score * (weights.human_impact / 100));
      overall += (scores.business_priority_score * (weights.business_priority / 100));

      scenario.scores = scores;
      scenario.overall_score = Math.round(overall);
    });

    // Sort descending by score
    feasibleScenarios.sort((a, b) => b.overall_score - a.overall_score);

    return [...feasibleScenarios, ...infeasibleScenarios];
  }
}

module.exports = new ScenarioScoringEngine();
