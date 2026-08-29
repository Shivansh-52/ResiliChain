const mongoose = require('mongoose');

const disruptionGroupSchema = new mongoose.Schema({
  group_id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String },
  primary_event_type: { type: String },
  severity: { 
    type: String, 
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
  },
  status: {
    type: String,
    enum: ['DEVELOPING', 'ACTIVE', 'RESOLVED', 'UNKNOWN'],
    default: 'DEVELOPING'
  },
  events: [{ type: String }], // Array of event_ids
  location: {
    country: { type: String },
    region: { type: String }
  },
  data_mode: {
    type: String,
    enum: ['LIVE', 'SIMULATED', 'SYNTHETIC'],
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('DisruptionGroup', disruptionGroupSchema);
