const mongoose = require('mongoose');

const ruleResultSchema = new mongoose.Schema({
  rule_id: { type: String, required: true },
  rule_name: { type: String, required: true },
  result: { type: String, enum: ['PASS', 'FAIL', 'REVIEW_REQUIRED', 'NOT_APPLICABLE'], required: true },
  severity: { type: String, enum: ['BLOCKING', 'WARNING', 'REVIEW', 'NON_BLOCKING'] },
  evidence: { type: String },
  explanation: { type: String }
}, { _id: false });

const complianceAnalysisSchema = new mongoose.Schema({
  compliance_analysis_id: { type: String, required: true, unique: true },
  disruption_event_id: { type: String, required: true },
  impact_analysis_id: { type: String, required: true },
  scenario_analysis_id: { type: String, required: true },
  recommendation_id: { type: String, required: true },
  logistics_analysis_id: { type: String },
  inventory_analysis_id: { type: String, required: true },
  
  overall_result: { type: String, enum: ['PASS', 'FAIL', 'REVIEW_REQUIRED'], required: true },
  governance_priority: { type: String, enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'NORMAL', 'LOW'], default: 'NORMAL' },
  compliance_score: { type: Number },
  
  findings: [ruleResultSchema],
  blocking_issues: [ruleResultSchema],
  warnings: [ruleResultSchema],
  review_required_items: [ruleResultSchema],
  rule_results: [ruleResultSchema],
  
  evidence: [{ type: String }],
  conflicts: [{ type: String }],
  assumptions: [{ type: String }],
  data_provenance: [{ type: String }],
  
  configuration_version: { type: String, required: true },
  data_mode: { type: String, default: 'SYNTHETIC' },
  guardian_handoff_status: { type: String, enum: ['READY_FOR_GUARDIAN', 'BLOCKED_BEFORE_GUARDIAN', 'PENDING_GUARDIAN_REVIEW'], required: true }
}, { timestamps: { createdAt: 'evaluated_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('ComplianceAnalysis', complianceAnalysisSchema);
