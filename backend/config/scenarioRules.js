module.exports = {
  // Configurable weights for standard scenarios
  weights: {
    standard: {
      cost: 15,
      time: 25,
      risk: 25,
      human_impact: 20,
      business_priority: 15
    },
    // If Human Priority is CRITICAL, shift weights massively towards Time & Risk
    critical_human_priority: {
      cost: 5,
      time: 40,
      risk: 30,
      human_impact: 20,
      business_priority: 5
    }
  },

  // Scoring normalizations (0 to 100 max)
  scoring_functions: {
    // Lower cost is better. Max score if 0. 
    calculateCostScore: (costValue) => {
      if (!costValue || costValue <= 0) return 100;
      if (costValue < 1000) return 90;
      if (costValue < 10000) return 70;
      if (costValue < 50000) return 40;
      return 10;
    },
    // Lower time is better
    calculateTimeScore: (days) => {
      if (days <= 1) return 100;
      if (days <= 3) return 80;
      if (days <= 7) return 50;
      if (days <= 14) return 20;
      return 0;
    },
    // Lower risk is better
    calculateRiskScore: (riskLevel) => {
      switch(riskLevel) {
        case 'LOW': return 100;
        case 'MEDIUM': return 60;
        case 'HIGH': return 20;
        case 'CRITICAL': return 0;
        default: return 50;
      }
    }
  }
};
