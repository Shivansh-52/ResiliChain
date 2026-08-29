module.exports = {
  version: 'INV-1.1',
  policy_type: 'CONFIGURED_ENTERPRISE_POLICY',
  data_mode: 'SYNTHETIC',
  
  // Buffers and thresholds
  minimum_operational_buffer_days: 2, // Source must keep 2 extra days beyond safety stock
  shelf_life_buffer_days: 7, // Batch must not expire within 7 days after transfer
  
  // Default target coverages if not explicitly set
  default_required_coverage_days: {
    CRITICAL: 14,
    HIGH: 30,
    MEDIUM: 60,
    LOW: 90
  },

  // Optimization Weights (out of 100)
  scoring_weights: {
    DEFAULT: {
      shortage_reduction: 25,
      human_priority: 20,
      safety_stock_protection: 20,
      recovery_time: 15,
      expiry_risk: 10,
      logistics_risk: 10
    },
    CRITICAL_PRIORITY: {
      shortage_reduction: 35,
      human_priority: 25,
      recovery_time: 20,
      safety_stock_protection: 10,
      expiry_risk: 5,
      logistics_risk: 5
    }
  },

  // Risk bands based on coverage
  risk_thresholds: {
    CRITICAL: 3, // <= 3 days is critical
    AT_RISK: 7,  // <= 7 days is at risk
    WATCH: 14    // <= 14 days is watch
  }
};
