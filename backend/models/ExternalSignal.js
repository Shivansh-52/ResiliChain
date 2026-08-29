const mongoose = require('mongoose');

const externalSignalSchema = new mongoose.Schema({
  signal_id: { type: String, required: true, unique: true },
  source_type: { 
    type: String, 
    enum: ['WEATHER', 'NEWS', 'WTO', 'FX', 'MANUAL', 'OTHER', 'EARTHQUAKE', 'TARIFF', 'AVIATION'], 
    required: true 
  },
  source_name: { type: String, required: true },
  source: { type: String },
  source_event_id: { type: String },
  source_url: { type: String },
  retrieved_at: { type: Date, default: Date.now },
  timestamp: { type: Date, default: Date.now },
  title: { type: String, required: true },
  description: { type: String },
  location: {
    country: { type: String },
    region: { type: String },
    city: { type: String },
    latitude: { type: Number },
    longitude: { type: Number }
  },
  raw_data: { type: mongoose.Schema.Types.Mixed },
  confidence: { type: Number, min: 0, max: 1, default: 0.5 },
  source_confidence: { type: Number, min: 0, max: 1 },
  evidence_level: {
    type: String,
    enum: ['DIRECT_SOURCE', 'WEATHER_SIGNAL', 'EXTERNAL_REPORT', 'SIMULATED']
  },
  data_mode: {
    type: String,
    enum: ['LIVE', 'SIMULATED', 'SYNTHETIC'],
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('ExternalSignal', externalSignalSchema);
