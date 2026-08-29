module.exports = {
  // Inventory Risk Thresholds (Inventory Coverage Days)
  // Coverage = Usable / Daily Consumption
  inventory: {
    required_coverage_days: 14,
    thresholds: {
      SUFFICIENT: (coverage, required) => coverage >= required,
      WATCH: (coverage, required) => coverage >= required * 0.75 && coverage < required,
      AT_RISK: (coverage, required) => coverage > 0 && coverage < required * 0.75,
      CRITICAL: (coverage, required) => coverage <= 0
    }
  },

  // Cold Chain Thresholds
  cold_chain: {
    transit_buffer_hours: 48, // if delay > max_transit - buffer -> AT_RISK
  },

  // Business Impact Weights (Out of 100)
  business_weights: {
    supplier_criticality: { CRITICAL: 20, HIGH: 15, MEDIUM: 5, LOW: 0 },
    material_criticality: { CRITICAL: 20, HIGH: 15, MEDIUM: 5, LOW: 0 },
    single_source: { YES: 15, NO: 0 },
    inventory_risk: { CRITICAL: 20, AT_RISK: 15, WATCH: 5, SUFFICIENT: 0 },
    shipment_exposure: { CRITICAL: 15, HIGH: 10, MEDIUM: 5, LOW: 0 },
    production_risk: { POTENTIAL_SHORTAGE: 10, AT_RISK: 5, SUFFICIENT: 0 }
  },

  // Business Impact Classification Boundaries
  business_impact_thresholds: {
    CRITICAL: 75,
    HIGH: 50,
    MEDIUM: 25,
    LOW: 0
  },

  // Human Priority Weights (Out of 100)
  human_weights: {
    product_criticality: { CRITICAL: 40, HIGH: 25, MEDIUM: 10, NORMAL: 0 },
    demand_priority: { CRITICAL: 20, HIGH: 15, MEDIUM: 5, LOW: 0 },
    inventory_risk: { CRITICAL: 20, AT_RISK: 15, WATCH: 5, SUFFICIENT: 0 },
    cold_chain_risk: { POTENTIAL_EXPIRY_RISK: 20, SAFE: 0 }
  },

  // Human Priority Classification Boundaries
  human_priority_thresholds: {
    CRITICAL: 65,
    HIGH: 45,
    MEDIUM: 20,
    LOW: 0
  }
};
