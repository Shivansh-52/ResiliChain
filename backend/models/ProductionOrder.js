const mongoose = require('mongoose');

const productionOrderSchema = new mongoose.Schema({
  production_order_id: { type: String, required: true, unique: true },
  facility_id: { type: String, required: true },
  product_id: { type: String, required: true },
  material_requirements: [{
    material_id: { type: String, required: true },
    quantity_required: { type: Number, required: true }
  }],
  planned_start: { type: Date, required: true },
  planned_end: { type: Date, required: true },
  required_quantity: { type: Number, required: true },
  priority: { 
    type: String, 
    enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'],
    required: true 
  },
  status: { type: String, required: true }, // e.g., 'PLANNED', 'IN_PROGRESS'
  data_mode: { type: String, default: 'SYNTHETIC' },
  dataset_id: { type: String },
  seed_version: { type: String },
});

module.exports = mongoose.model('ProductionOrder', productionOrderSchema);
