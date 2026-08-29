const mongoose = require('mongoose');

const scenarioSchema = new mongoose.Schema({
  scenario_id: { type: String, required: true },
  scenario_type: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  
  feasibility: {
    status: { type: String, enum: ['FEASIBLE', 'INFEASIBLE'], required: true },
    reasons: [{ type: String }],
    constraints: [{ type: String }]
  },

  estimated_recovery_time_hours: { type: Number, default: 0 },
  estimated_recovery_time_days: { type: Number, default: 0 },

  cost: {
    value: { type: Number, default: null },
    currency: { type: String, default: null },
    type: { type: String, default: 'SYNTHETIC' },
    source: { type: String, default: null }
  },

  scores: {
    cost_score: { type: Number, default: 0 },
    time_score: { type: Number, default: 0 },
    risk_score: { type: Number, default: 0 },
    human_impact_score: { type: Number, default: 0 },
    business_priority_score: { type: Number, default: 0 }
  },

  compliance_status: { type: String, enum: ['PASS', 'FAIL'], default: 'PASS' },
  overall_score: { type: Number, default: 0 },

  advantages: [{ type: String }],
  disadvantages: [{ type: String }],
  constraints: [{ type: String }],
  assumptions: [{ type: String }],
  evidence: [{ type: String }],
  data_mode: { type: String, default: 'SYNTHETIC' }
});

const scenarioPlanningResultSchema = new mongoose.Schema({
  scenario_analysis_id: { type: String, required: true, unique: true },
  impact_analysis_id: { type: String, required: true },
  disruption_event_id: { type: String, required: true },
  scenario_status: { type: String, default: 'COMPLETED' },
  
  scenarios: [scenarioSchema],
  
  recommended_scenario_id: { type: String, default: null },
  recommendation_reason: { type: String, default: "" },
  why_not_others: [{
    scenario_id: String,
    title: String,
    status: String,
    reason: String
  }],
  
  decision_factors: {
    cost_weight: Number,
    time_weight: Number,
    risk_weight: Number,
    human_impact_weight: Number,
    business_priority_weight: Number
  },
  
  assumptions: [{ type: String }],
  constraints: [{ type: String }],
  evidence: [{ type: String }],
  
  generated_at: { type: Date, default: Date.now },
  data_mode: { type: String, default: 'SYNTHETIC' },
  next_step: { type: String, default: 'GUARDIAN_VALIDATION' }
});

module.exports = mongoose.model('ScenarioPlanningResult', scenarioPlanningResultSchema);
