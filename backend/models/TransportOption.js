const mongoose = require('mongoose');

const transportOptionSchema = new mongoose.Schema({
  transport_option_id: { type: String, required: true, unique: true },
  mode: { type: String, enum: ['ROAD', 'RAIL', 'AIR', 'SEA', 'MULTIMODAL'], required: true },
  origin_facility_id: { type: String, required: true },
  destination_facility_id: { type: String, required: true },
  capacity_units: { type: Number, required: true },
  available_capacity_units: { type: Number, required: true },
  transit_time_hours: { type: Number, required: true },
  handling_time_hours: { type: Number, default: 0 },
  cold_chain_supported: { type: Boolean, default: false },
  temperature_range: {
    min: { type: Number, default: null },
    max: { type: Number, default: null }
  },
  risk_level: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL', 'UNKNOWN'], default: 'LOW' },
  availability_status: { type: String, default: 'AVAILABLE' },
  indicative_cost: { type: Number, default: null },
  currency: { type: String, default: 'USD' },
  cost_type: { type: String, default: 'SYNTHETIC' },
  data_mode: { type: String, default: 'SYNTHETIC' },
  source: { type: String, default: 'LogisticsConfig' },
  last_updated: { type: Date, default: Date.now }
});

module.exports = mongoose.model('TransportOption', transportOptionSchema);
