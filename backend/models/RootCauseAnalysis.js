const mongoose = require('mongoose');

const rootCauseAnalysisSchema = new mongoose.Schema({
  root_cause_id: { type: String, required: true, unique: true },
  outcome_id: { type: String, required: true },
  
  error_type: { 
    type: String, 
    enum: [
      'DATA_ERROR', 'PREDICTION_ERROR', 'TIMING_ERROR', 'LOGISTICS_ERROR', 
      'INVENTORY_ERROR', 'SUPPLIER_ERROR', 'COMPLIANCE_ERROR', 'DEMAND_FORECAST_ERROR', 
      'ROUTE_EXPOSURE_ERROR', 'COLD_CHAIN_ERROR', 'SCENARIO_SELECTION_ERROR', 
      'RECOMMENDATION_ERROR', 'HUMAN_OVERRIDE', 'EXTERNAL_UNCERTAINTY', 'UNKNOWN'
    ],
    required: true
  },
  
  level_1_observed_error: { type: String, required: true },
  level_2_immediate_cause: { type: String },
  level_3_system_cause: { type: String },
  level_4_potential_corrective_action: { type: String },
  
  confidence: { type: Number },
  evidence: [{ type: String }],
  
  affected_agent: { type: String },
  repeat_count: { type: Number, default: 1 },
  severity: { type: String, enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] },
  
  first_seen: { type: Date, default: Date.now },
  last_seen: { type: Date, default: Date.now },
  
  status: { type: String, enum: ['EVIDENCE_GATHERING', 'INSUFFICIENT_EVIDENCE', 'ANALYZED', 'LEARNING_SIGNAL_GENERATED'] }
}, { timestamps: true });

module.exports = mongoose.model('RootCauseAnalysis', rootCauseAnalysisSchema);
