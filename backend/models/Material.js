const mongoose = require('mongoose');

const materialSchema = new mongoose.Schema({
  material_id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  material_type: { type: String, required: true }, // e.g., 'API', 'EXCIPIENT', 'PACKAGING'
  criticality: { 
    type: String, 
    enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'],
    required: true 
  },
  daily_consumption: { type: Number, required: true },
  safety_stock: { type: Number, required: true },
  lead_time: { type: Number, required: true },
  approved_supplier_ids: [{ type: String }],
  required_for_products: [{ type: String }],
  data_mode: { type: String, default: 'SYNTHETIC' },
  dataset_id: { type: String },
  seed_version: { type: String },
});

module.exports = mongoose.model('Material', materialSchema);
