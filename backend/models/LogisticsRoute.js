const mongoose = require('mongoose');

const routeLegSchema = new mongoose.Schema({
  sequence: { type: Number, required: true },
  origin: { type: String, required: true },
  destination: { type: String, required: true },
  mode: { type: String, enum: ['ROAD', 'RAIL', 'AIR', 'SEA'], required: true },
  distance_km: { type: Number },
  transit_hours: { type: Number },
  capacity: { type: Number },
  cold_chain_supported: { type: Boolean, default: false },
  risk_level: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL', 'UNKNOWN'], default: 'UNKNOWN' }
});

const logisticsRouteSchema = new mongoose.Schema({
  route_id: { type: String, required: true, unique: true },
  route_name: { type: String, required: true },
  origin_facility_id: { type: String, required: true },
  destination_facility_id: { type: String, required: true },
  legs: [routeLegSchema],
  distance_km: { type: Number },
  baseline_transit_hours: { type: Number },
  risk_level: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL', 'UNKNOWN'], default: 'UNKNOWN' },
  route_capacity: { type: Number },
  cold_chain_supported: { type: Boolean, default: false },
  exposure_zones: [{ type: String }],
  status: { type: String, default: 'ACTIVE' },
  data_mode: { type: String, default: 'SYNTHETIC' },
  dataset_id: { type: String },
  seed_version: { type: String },
  source: { type: String, default: 'LogisticsConfig' },
  last_updated: { type: Date, default: Date.now }
});

module.exports = mongoose.model('LogisticsRoute', logisticsRouteSchema);
