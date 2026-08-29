const mongoose = require('mongoose');

const recoveryOutcomeSchema = new mongoose.Schema({
  outcome_id: { type: String, required: true, unique: true },
  disruption_event_id: { type: String, required: true },
  impact_analysis_id: { type: String, required: true },
  scenario_analysis_id: { type: String, required: true },
  recommendation_id: { type: String, required: true },
  guardian_validation_id: { type: String, required: true },
  human_decision_id: { type: String },
  execution_reference: { type: String },
  
  execution_status: { type: String, enum: ['NOT_STARTED', 'PENDING_EXECUTION', 'EXECUTING', 'COMPLETED', 'FAILED'], required: true },
  outcome_status: { type: String, enum: ['OUTCOME_PENDING', 'OUTCOME_PARTIAL', 'OUTCOME_COMPLETE', 'OUTCOME_UNAVAILABLE', 'OUTCOME_INCOMPLETE'], required: true },
  data_mode: { type: String, enum: ['LIVE', 'SYNTHETIC', 'SIMULATED', 'CONFIGURED', 'DERIVED'], required: true },
  
  predicted_values: { type: mongoose.Schema.Types.Mixed },
  actual_values: { type: mongoose.Schema.Types.Mixed },
  
  operational_events: [{ type: String }],
  evidence: [{ type: String }],
  
  outcome_confidence: { type: Number },
  measurement_quality: { type: String, enum: ['HIGH', 'MEDIUM', 'LOW', 'INSUFFICIENT'] },
  outcome_completeness: { type: Number },
  
  outcome_timestamp: { type: Date }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('RecoveryOutcome', recoveryOutcomeSchema);
