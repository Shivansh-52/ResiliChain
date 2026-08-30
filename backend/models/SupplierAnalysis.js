const mongoose = require('mongoose');

const supplierAnalysisSchema = new mongoose.Schema({
  analysis_id: { type: String, required: true, unique: true },
  pipeline_id: { type: String, required: true },
  disruption_event_id: { type: String, required: true },
  impacted_materials: [{
    material_id: String,
    current_supplier_id: String,
    shortfall_quantity: Number
  }],
  alternative_suppliers: [{
    supplier_id: String,
    name: String,
    material_id: String,
    available_capacity: Number,
    lead_time_days: Number,
    geographic_risk: String,
    unit_cost: Number,
    confidence_score: Number
  }],
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('SupplierAnalysis', supplierAnalysisSchema);
