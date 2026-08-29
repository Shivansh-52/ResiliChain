module.exports = {
  version: "REC-1.0",
  
  weights: {
    standard: {
      cost: 15,
      time: 25,
      risk: 25,
      human_impact: 20,
      business_priority: 15
    },
    critical_human_priority: {
      cost: 5,
      time: 40,
      risk: 30,
      human_impact: 20,
      business_priority: 5
    }
  },

  hard_constraints: [
    'UNAPPROVED_SUPPLIER',
    'INSUFFICIENT_SUPPLIER_CAPACITY',
    'COLD_CHAIN_INCOMPATIBLE',
    'SOURCE_SAFETY_STOCK_VIOLATION',
    'INSUFFICIENT_PRODUCTION_CAPACITY',
    'INSUFFICIENT_SHELF_LIFE',
    'REGULATORY_FAILURE',
    'IMPOSSIBLE_RECOVERY_TIME',
    'MISSING_CRITICAL_SAFETY_DATA'
  ],

  freshness_window_ms: 3600000, // 1 hour

  // Tie-breaker order
  tie_breakers: [
    'compliance',
    'human_priority',
    'recovery_time',
    'risk',
    'business_priority',
    'cost'
  ]
};
