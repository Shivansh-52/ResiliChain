const mongoose = require('mongoose');

const evaluatedOptionSchema = new mongoose.Schema({
  option_id: { type: String, required: true },
  route_id: { type: String },
  mode: { type: String },
  legs: [{ type: mongoose.Schema.Types.Mixed }],
  transit_time_hours: { type: Number },
  estimated_arrival: { type: Date },
  deadline_status: { type: String, enum: ['ON_TIME', 'AT_RISK', 'LATE', 'UNKNOWN'] },
  capacity_status: { type: String, enum: ['AVAILABLE', 'INSUFFICIENT', 'UNKNOWN'] },
  cold_chain_status: { type: String, enum: ['SUPPORTED', 'INCOMPATIBLE', 'UNKNOWN'] },
  temperature_status: { type: String, enum: ['COMPATIBLE', 'INCOMPATIBLE', 'UNKNOWN'] },
  shelf_life_status: { type: String, enum: ['SAFE', 'AT_RISK', 'INSUFFICIENT', 'UNKNOWN'] },
  route_exposure: { type: String, enum: ['DIRECT_EXPOSURE', 'NEARBY', 'REGIONAL_RISK', 'NOT_EXPOSED', 'UNKNOWN'] },
  logistics_risk: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL', 'UNKNOWN'] },
  cost: { type: mongoose.Schema.Types.Mixed },
  feasibility: { type: String, enum: ['FEASIBLE', 'INFEASIBLE', 'REQUIRES_REVIEW', 'UNKNOWN'] },
  reasons: [{ type: String }],
  assumptions: [{ type: String }],
  evidence: [{ type: String }],
  data_mode: { type: String, default: 'SYNTHETIC' },
  last_updated: { type: Date, default: Date.now }
});

const logisticsAnalysisSchema = new mongoose.Schema({
  logistics_analysis_id: { type: String, required: true, unique: true },
  disruption_event_id: { type: String, required: true },
  impact_analysis_id: { type: String, required: true },
  scenario_analysis_id: { type: String, required: true },
  recommendation_id: { type: String, required: true },
  shipment_id: { type: String },
  
  current_logistics: { type: mongoose.Schema.Types.Mixed },
  route_analysis: { type: mongoose.Schema.Types.Mixed },
  
  transport_options: [evaluatedOptionSchema],
  recommended_logistics_option: { type: String, default: null },

  risk_summary: { type: mongoose.Schema.Types.Mixed },
  recovery_time: { type: mongoose.Schema.Types.Mixed },
  deadline_analysis: { type: mongoose.Schema.Types.Mixed },
  cold_chain_analysis: { type: mongoose.Schema.Types.Mixed },
  shelf_life_analysis: { type: mongoose.Schema.Types.Mixed },
  capacity_analysis: { type: mongoose.Schema.Types.Mixed },
  
  assumptions: [{ type: String }],
  constraints: [{ type: String }],
  evidence: [{ type: String }],
  
  agent4_alignment: { 
    type: String, 
    enum: ['SUPPORTS_RECOMMENDATION', 'CONFLICTS_WITH_RECOMMENDATION', 'INSUFFICIENT_DATA', 'NOT_APPLICABLE'],
    default: 'NOT_APPLICABLE'
  },
  
  status: { type: String, default: 'COMPLETED' },
  data_mode: { type: String, default: 'SYNTHETIC' },
  configuration_version: { type: String, required: true },
  llm_used: { type: Boolean, default: false },
  llm_status: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('LogisticsAnalysis', logisticsAnalysisSchema);
