const mongoose = require('mongoose');

const disruptionEventSchema = new mongoose.Schema({
  event_id: { type: String, required: true, unique: true },
  event_type: { type: String, required: true },
  category: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String },
  severity: { 
    type: String, 
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    required: true
  },
  status: {
    type: String,
    enum: ['DEVELOPING', 'ACTIVE', 'RESOLVED', 'UNKNOWN'],
    default: 'DEVELOPING'
  },
  evidence_level: {
    type: String,
    enum: ['DIRECT_SOURCE', 'WEATHER_SIGNAL', 'EXTERNAL_REPORT', 'SIMULATED']
  },
  confidence: { type: Number, min: 0, max: 1 },
  location: {
    country: { type: String },
    region: { type: String },
    city: { type: String },
    latitude: { type: Number },
    longitude: { type: Number }
  },
  affected_modes: [{ type: String, enum: ['ROAD', 'SEA', 'AIR', 'RAIL'] }],
  potential_impacts: [{ type: String }],
  source_signals: [{ type: String }], // Array of signal_ids
  affected_facilities: [{
    facility_id: String,
    facility_name: String,
    facility_type: String,
    distance_km: Number,
    proximity_status: { type: String, enum: ['DIRECT_EXPOSURE', 'NEARBY', 'REGIONAL_RISK', 'CITY_LEVEL_RISK', 'PORT_LEVEL_RISK'] },
    criticality: String,
    exposure_reason: String,
    exposure_basis: String,
    location_precision: String
  }],
  business_impact: {
    total_value_at_risk_usd: { type: Number, default: 0 },
    inventory_items_at_risk: { type: Number, default: 0 },
    purchase_orders_delayed: { type: Number, default: 0 },
    shipments_delayed: { type: Number, default: 0 },
    mitigation_strategy: { type: String },
    calculated_at: { type: Date }
  },
  reasoning_summary: { type: String },
  detected_at: { type: Date, default: Date.now },
  disruption_group_id: { type: String },
  data_mode: {
    type: String,
    enum: ['LIVE', 'SIMULATED', 'SYNTHETIC'],
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('DisruptionEvent', disruptionEventSchema);
