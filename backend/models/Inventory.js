const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  inventory_id: { type: String, required: true, unique: true },
  facility_id: { type: String, required: true },
  product_id: { type: String }, // Present if finished product
  material_id: { type: String }, // Present if material
  available_quantity: { type: Number, required: true },
  reserved_quantity: { type: Number, default: 0 },
  quarantined_quantity: { type: Number, default: 0 },
  expired_quantity: { type: Number, default: 0 },
  in_transit_quantity: { type: Number, default: 0 },
  daily_consumption: { type: Number, required: true },
  daily_demand: { type: Number, default: 0 },
  safety_stock: { type: Number, required: true },
  storage_temperature_min: { type: Number },
  storage_temperature_max: { type: Number },
  cold_chain_supported: { type: Boolean, default: false },
  last_updated: { type: Date, default: Date.now },
  data_mode: { type: String, default: 'SYNTHETIC' },
  dataset_id: { type: String },
  seed_version: { type: String },
  freshness_status: { type: String, enum: ['FRESH', 'STALE', 'UNKNOWN'], default: 'FRESH' }
});

module.exports = mongoose.model('Inventory', inventorySchema);
