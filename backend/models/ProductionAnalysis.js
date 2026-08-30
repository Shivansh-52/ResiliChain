const mongoose = require('mongoose');

const productionAnalysisSchema = new mongoose.Schema({
  analysis_id: { type: String, required: true, unique: true },
  pipeline_id: { type: String, required: true },
  disruption_event_id: { type: String, required: true },
  impacted_production_orders: [{
    production_order_id: String,
    facility_id: String,
    product_id: String,
    original_start_date: Date,
    original_end_date: Date,
    shortfall_reason: String
  }],
  rescheduling_options: [{
    production_order_id: String,
    proposed_facility_id: String,
    proposed_start_date: Date,
    proposed_end_date: Date,
    estimated_cost_impact: Number,
    feasibility_score: Number
  }],
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ProductionAnalysis', productionAnalysisSchema);
