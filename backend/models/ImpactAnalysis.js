const mongoose = require('mongoose');

const impactAnalysisSchema = new mongoose.Schema({
  impact_id: { type: String, required: true, unique: true },
  disruption_event_id: { type: String, required: true },
  analysis_status: { type: String, default: 'COMPLETED' },
  
  supplier_impacts: { type: Array, default: [] },
  material_impacts: { type: Array, default: [] },
  purchase_order_impacts: { type: Array, default: [] },
  shipment_impacts: { type: Array, default: [] },
  inventory_impacts: { type: Array, default: [] },
  production_impacts: { type: Array, default: [] },
  product_impacts: { type: Array, default: [] },
  demand_impacts: { type: Array, default: [] },
  
  cold_chain_risks: { type: Array, default: [] },
  shelf_life_risks: { type: Array, default: [] },
  
  impact_amplifiers: { type: Array, default: [] },
  
  risk_dimensions: {
    supplier_risk: String,
    material_risk: String,
    po_risk: String,
    shipment_risk: String,
    inventory_risk: String,
    production_risk: String,
    product_risk: String,
    cold_chain_risk: String,
    demand_risk: String
  },
  
  business_impact_level: { type: String, required: true },
  human_priority: { type: String, required: true },
  
  calculated_metrics: { type: Object, default: {} },
  evidence: { type: Array, default: [] },
  narrative: { type: String },
  
  analysis_timestamp: { type: Date, default: Date.now },
  data_mode: { type: String, default: 'SYNTHETIC' }
});

module.exports = mongoose.model('ImpactAnalysis', impactAnalysisSchema);
