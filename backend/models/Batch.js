const mongoose = require('mongoose');

const batchSchema = new mongoose.Schema({
  batch_id: { type: String, required: true, unique: true },
  product_id: { type: String, required: true },
  facility_id: { type: String, required: true },
  quantity: { type: Number, required: true },
  manufacturing_date: { type: Date },
  expiry_date: { type: Date, required: true },
  temperature_requirement: { type: String },
  quality_status: { type: String, enum: ['RELEASED', 'QUARANTINED', 'REJECTED', 'EXPIRED'], default: 'RELEASED' },
  data_mode: { type: String, default: 'SYNTHETIC' },
  dataset_id: { type: String },
  seed_version: { type: String },
  last_updated: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Batch', batchSchema);
