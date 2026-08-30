const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema({
  supplier_id: { type: String, required: true, unique: true }, // Links to facility_id
  name: { type: String, required: true },
  criticality: { 
    type: String, 
    enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'],
    required: true 
  },
  approved_status: { type: String, required: true }, // e.g., 'APPROVED', 'PENDING'
  lead_time_days: { type: Number, required: true },
  capacity: { type: Number, required: true },
  materials_supplied: [{ type: String }], // Array of material_ids
  alternative_supplier_count: { type: Number, required: true },
  data_mode: { type: String, default: 'SYNTHETIC' },
  dataset_id: { type: String },
  seed_version: { type: String },
});

module.exports = mongoose.model('Supplier', supplierSchema);
