const mongoose = require('mongoose');

const improvementProposalSchema = new mongoose.Schema({
  proposal_id: { type: String, required: true, unique: true },
  learning_signal_id: { type: String, required: true },
  
  proposal_type: { 
    type: String, 
    enum: [
      'RULE_UPDATE', 'THRESHOLD_UPDATE', 'WEIGHT_UPDATE', 'PROMPT_UPDATE', 
      'RETRIEVAL_UPDATE', 'DATA_SOURCE_UPDATE', 'MODEL_UPDATE', 'FEATURE_UPDATE', 
      'FORECAST_PARAMETER_UPDATE', 'ROUTE_RISK_PARAMETER_UPDATE', 
      'SUPPLIER_RISK_PARAMETER_UPDATE', 'INVENTORY_FORECAST_UPDATE'
    ],
    required: true
  },
  
  target_component: { type: String, required: true },
  
  current_configuration: { type: mongoose.Schema.Types.Mixed },
  proposed_configuration: { type: mongoose.Schema.Types.Mixed },
  
  reason: { type: String },
  supporting_evidence: [{ type: String }],
  expected_improvement: { type: String },
  risk: { type: String, enum: ['HIGH', 'MEDIUM', 'LOW', 'UNKNOWN'] },
  
  backtest_result: { type: mongoose.Schema.Types.Mixed },
  safety_regression: { type: String, enum: ['NONE_DETECTED', 'SAFETY_REGRESSION_DETECTED', 'PENDING_EVALUATION'] },
  
  validation_status: { type: String, enum: ['DRAFT', 'BACKTESTED', 'VALIDATED', 'FAILED_VALIDATION'] },
  governance_status: { type: String, enum: ['PENDING_GOVERNANCE', 'APPROVED', 'REJECTED', 'BLOCKED_PENDING_REVIEW'] },
  
  approved_by: { type: String },
  approved_at: { type: Date },
  
  version: { type: String },
  rollback_version: { type: String }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('ImprovementProposal', improvementProposalSchema);
