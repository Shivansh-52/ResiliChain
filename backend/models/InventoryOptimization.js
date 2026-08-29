const mongoose = require('mongoose');

const candidateSourceSchema = new mongoose.Schema({
  source_facility_id: { type: String, required: true },
  source_name: { type: String },
  available_inventory: { type: Number },
  reserved_inventory: { type: Number },
  quarantined_inventory: { type: Number },
  expired_inventory: { type: Number },
  usable_inventory: { type: Number },
  safety_stock: { type: Number },
  minimum_operational_buffer: { type: Number },
  transferable_surplus: { type: Number },
  daily_demand: { type: Number },
  current_coverage_days: { type: Number },
  projected_coverage_days: { type: Number },
  transfer_quantity: { type: Number },
  destination_coverage_before: { type: Number },
  destination_coverage_after: { type: Number },
  expiry_status: { type: String },
  cold_chain_status: { type: String },
  logistics_status: { type: String },
  network_impact: { type: mongoose.Schema.Types.Mixed },
  risk: { type: String },
  optimization_score: { type: Number },
  feasibility: { type: String, enum: ['FEASIBLE', 'INFEASIBLE', 'REQUIRES_REVIEW', 'UNKNOWN'] },
  rejection_reasons: [{ type: String }],
  data_mode: { type: String, default: 'SYNTHETIC' },
  last_updated: { type: Date, default: Date.now }
});

const transferPlanSchema = new mongoose.Schema({
  transfer_plan_id: { type: String, required: true },
  destination_facility_id: { type: String, required: true },
  product_id: { type: String, required: true },
  transfers: [{
    source_facility_id: String,
    quantity: Number,
    batch_ids: [String],
    transfer_time_hours: Number,
    logistics_analysis_id: String
  }],
  total_quantity: { type: Number },
  destination_coverage_before: { type: Number },
  destination_coverage_after: { type: Number },
  source_coverage_before: { type: mongoose.Schema.Types.Mixed }, // Map of source -> coverage
  source_coverage_after: { type: mongoose.Schema.Types.Mixed },
  network_risk_before: { type: String },
  network_risk_after: { type: String },
  remaining_gap: { type: Number },
  feasibility: { type: String },
  status: { type: String, enum: ['PROPOSED', 'PENDING_COMPLIANCE_REVIEW', 'PENDING_GUARDIAN_VALIDATION', 'REJECTED', 'NOT_EXECUTED'], default: 'PENDING_COMPLIANCE_REVIEW' }
});

const inventoryOptimizationSchema = new mongoose.Schema({
  inventory_analysis_id: { type: String, required: true, unique: true },
  disruption_event_id: { type: String, required: true },
  impact_analysis_id: { type: String, required: true },
  scenario_analysis_id: { type: String, required: true },
  recommendation_id: { type: String, required: true },
  logistics_analysis_id: { type: String },
  destination_facility_id: { type: String, required: true },
  product_id: { type: String, required: true },
  material_id: { type: String },
  
  current_inventory: { type: mongoose.Schema.Types.Mixed },
  inventory_risk: { type: String },
  coverage_days: { type: Number },
  coverage_gap: { type: Number },
  
  candidate_sources: [candidateSourceSchema],
  recommended_transfer_plan: { type: transferPlanSchema },
  
  optimization_score: { type: Number },
  human_priority: { type: String },
  network_impact: { type: mongoose.Schema.Types.Mixed },
  
  constraints: [{ type: String }],
  assumptions: [{ type: String }],
  evidence: [{ type: String }],
  
  agent4_alignment: { type: String },
  agent5_alignment: { type: String },
  agent7_status: { type: String, default: 'PENDING' },
  guardian_status: { type: String, default: 'PENDING' },
  
  data_mode: { type: String, default: 'SYNTHETIC' },
  configuration_version: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model('InventoryOptimization', inventoryOptimizationSchema);
