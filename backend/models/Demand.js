const mongoose = require('mongoose');

const demandSchema = new mongoose.Schema({
  demand_id: { type: String, required: true, unique: true },
  product_id: { type: String, required: true },
  facility_id: { type: String },
  region: { type: String, required: true },
  daily_demand: { type: Number, required: true },
  priority: { 
    type: String, 
    enum: ['EMERGENCY', 'CRITICAL', 'HIGH', 'MEDIUM', 'NORMAL', 'LOW'],
    required: true 
  },
  criticality: { type: String },
  forecast_demand: { type: Number },
  forecast_horizon_days: { type: Number, default: 30 },
  last_updated: { type: Date, default: Date.now },
  data_mode: { type: String, default: 'SYNTHETIC' },
  dataset_id: { type: String },
  seed_version: { type: String },
});

module.exports = mongoose.model('Demand', demandSchema);
