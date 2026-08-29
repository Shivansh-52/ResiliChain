const mongoose = require('mongoose');

const checkSchema = new mongoose.Schema({
  check_id: { type: String, required: true },
  check_name: { type: String, required: true },
  category: { type: String, required: true },
  result: { type: String, enum: ['PASS', 'FAIL', 'WARNING', 'REVIEW_REQUIRED', 'NOT_APPLICABLE'], required: true },
  severity: { type: String, enum: ['BLOCKING', 'CRITICAL', 'WARNING', 'INFO'], default: 'INFO' },
  expected: { type: mongoose.Schema.Types.Mixed },
  actual: { type: mongoose.Schema.Types.Mixed },
  evidence: { type: String },
  explanation: { type: String }
}, { _id: false });

const guardianValidationSchema = new mongoose.Schema({
  guardian_validation_id: { type: String, required: true, unique: true },
  disruption_event_id: { type: String, required: true },
  impact_analysis_id: { type: String, required: true },
  scenario_analysis_id: { type: String, required: true },
  recommendation_id: { type: String, required: true },
  logistics_analysis_id: { type: String },
  inventory_analysis_id: { type: String },
  compliance_analysis_id: { type: String },
  
  validation_status: { type: String, enum: ['VALIDATED', 'INVALID', 'REVIEW_REQUIRED', 'BLOCKED', 'INVALIDATED_BY_HUMAN_MODIFICATION'], required: true },
  validation_score: { type: Number },
  confidence: { type: Number },
  
  checks: [checkSchema],
  critical_failures: [checkSchema],
  inconsistencies: [checkSchema],
  warnings: [checkSchema],
  
  recalculations: { type: mongoose.Schema.Types.Mixed },
  provenance_checks: [checkSchema],
  narrative_checks: [checkSchema],
  evidence: [{ type: String }],
  
  decision_package_hash: { type: String, required: true },
  blockchain_audit_status: { type: String, enum: ['CONFIRMED', 'PENDING', 'FAILED', 'BLOCKCHAIN_AUDIT_PENDING'], default: 'BLOCKCHAIN_AUDIT_PENDING' },
  
  guardian_version: { type: String, required: true },
  configuration_version: { type: String, required: true },
  
  human_approval_status: { type: String, enum: ['PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'MODIFIED', 'NOT_REQUIRED'], default: 'PENDING_APPROVAL' },
  human_approval_timestamp: { type: Date },
  human_modification_details: { type: mongoose.Schema.Types.Mixed },
  
  execution_status: { type: String, enum: ['NOT_STARTED', 'PENDING_EXECUTION', 'EXECUTING', 'COMPLETED', 'FAILED'], default: 'NOT_STARTED' },
  learning_signals: [{ type: String }],
  data_mode: { type: String, default: 'SYNTHETIC' }
}, { timestamps: { createdAt: 'validated_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('GuardianValidation', guardianValidationSchema);
