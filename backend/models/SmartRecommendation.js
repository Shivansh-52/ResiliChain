const mongoose = require('mongoose');

const smartRecommendationSchema = new mongoose.Schema({
  recommendation_id: { type: String, required: true, unique: true },
  scenario_analysis_id: { type: String, required: true },
  impact_analysis_id: { type: String, required: true },
  disruption_event_id: { type: String, required: true },
  
  status: { 
    type: String, 
    enum: ['GENERATING', 'COMPLETED', 'PENDING_GUARDIAN_VALIDATION', 'REQUIRES_HUMAN_REVIEW', 'ESCALATED', 'NO_ACTION_RECOMMENDED', 'FAILED'],
    default: 'GENERATING'
  },
  
  primary_recommendation: {
    scenario_id: String,
    scenario_type: String,
    title: String,
    recommendation_score: Number,
    confidence: String
  },
  
  backup_option: {
    scenario_id: String,
    title: String
  },

  considered_scenarios: [{ type: String }], // Array of scenario_ids
  excluded_scenarios: [{ type: String }], // Array of scenario_ids
  exclusion_reasons: { type: Map, of: String },

  decision_factors: {
    human_priority: { type: mongoose.Schema.Types.Mixed },
    recovery_time: { type: mongoose.Schema.Types.Mixed },
    risk: { type: mongoose.Schema.Types.Mixed },
    business_priority: { type: mongoose.Schema.Types.Mixed },
    cost: { type: mongoose.Schema.Types.Mixed },
    compliance: { type: mongoose.Schema.Types.Mixed }
  },
  
  weights_used: { type: mongoose.Schema.Types.Mixed },
  recommendation_rules_version: { type: String, required: true },

  why_this_option: { type: String },
  why_not_others: [{
    scenario_id: String,
    scenario_type: String,
    title: String,
    status: String,
    reason: String
  }],
  tradeoffs: { type: mongoose.Schema.Types.Mixed },

  sensitivity_analysis: { type: mongoose.Schema.Types.Mixed },
  robustness: { 
    type: String, 
    enum: ['ROBUST', 'MODERATELY_SENSITIVE', 'HIGHLY_SENSITIVE', 'INSUFFICIENT_DATA']
  },

  assumptions: [{ type: String }],
  constraints: [{ type: String }],
  evidence: [{ type: String }],

  specialist_status: {
    logistics: { type: String, default: 'NOT_YET_AVAILABLE' },
    inventory: { type: String, default: 'NOT_YET_AVAILABLE' },
    compliance: { type: String, default: 'NOT_YET_AVAILABLE' }
  },

  llm_used: { type: Boolean, default: false },
  llm_status: { type: String },

  guardian_handoff_status: { type: String, enum: ['NOT_READY', 'PENDING', 'VALIDATED', 'REJECTED'], default: 'NOT_READY' },
  
  data_mode: { type: String, default: 'SYNTHETIC' }
}, { timestamps: true });

module.exports = mongoose.model('SmartRecommendation', smartRecommendationSchema);
