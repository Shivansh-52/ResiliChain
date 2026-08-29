const mongoose = require('mongoose');

const executiveReportSchema = new mongoose.Schema({
  report_id: { type: String, required: true, unique: true },
  disruption_event_id: { type: String, required: true },
  report_type: { type: String, enum: ['INCIDENT_REPORT', 'EXECUTIVE_RECOVERY_REPORT', 'DISRUPTION_IMPACT_REPORT', 'DECISION_EXPLANATION_REPORT', 'GUARDIAN_AUDIT_REPORT', 'HUMAN_DECISION_REPORT', 'PREDICTION_VS_ACTUAL_REPORT', 'CONTINUOUS_LEARNING_REPORT', 'RESILIENCE_PERFORMANCE_REPORT', 'PHARMACEUTICAL_CRITICALITY_REPORT', 'GOVERNANCE_REPORT', 'END_TO_END_REPORT'], required: true },
  report_version: { type: String, required: true, default: 'v1.0' },
  
  executive_summary: { type: String },
  incident_summary: { type: mongoose.Schema.Types.Mixed },
  impact_summary: { type: mongoose.Schema.Types.Mixed },
  human_priority_summary: { type: mongoose.Schema.Types.Mixed },
  recommendation_summary: { type: mongoose.Schema.Types.Mixed },
  logistics_summary: { type: mongoose.Schema.Types.Mixed },
  inventory_summary: { type: mongoose.Schema.Types.Mixed },
  compliance_summary: { type: mongoose.Schema.Types.Mixed },
  guardian_summary: { type: mongoose.Schema.Types.Mixed },
  human_decision_summary: { type: mongoose.Schema.Types.Mixed },
  outcome_summary: { type: mongoose.Schema.Types.Mixed },
  learning_summary: { type: mongoose.Schema.Types.Mixed },
  governance_summary: { type: mongoose.Schema.Types.Mixed },
  
  timeline: [{
    timestamp: { type: Date },
    agent: { type: String },
    action: { type: String },
    status: { type: String },
    evidence: { type: String },
    provenance: { type: String }
  }],
  
  blockchain_audit: {
    status: { type: String, enum: ['BLOCKCHAIN_AUDIT_PENDING', 'BLOCKCHAIN_CONFIRMED'] },
    hash: { type: String }
  },

  provenance: [{ type: String, enum: ['LIVE', 'SYNTHETIC', 'SIMULATED', 'CONFIGURED', 'DERIVED'] }],
  references: [{ type: String }],
  
  generated_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ExecutiveReport', executiveReportSchema);
