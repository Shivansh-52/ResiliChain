module.exports = {
  version: '1.0',
  data_source: 'CONFIGURED_ENTERPRISE_POLICY',
  
  tolerances: {
    inventory_calculation_mismatch: 0, // strict 0 tolerance for integer mismatches
    coverage_days_mismatch: 0.1, // floating point tolerance
    recommendation_score_mismatch: 1.0, // score tolerance
    stale_critical_data_hours: 48
  },

  critical_entities: [
    'disruption_event_id',
    'impact_analysis_id',
    'scenario_analysis_id',
    'recommendation_id',
    'logistics_analysis_id',
    'inventory_analysis_id',
    'compliance_analysis_id'
  ]
};
