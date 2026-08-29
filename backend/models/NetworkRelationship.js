const mongoose = require('mongoose');

const networkRelationshipSchema = new mongoose.Schema({
  relationship_id: { type: String, required: true, unique: true },
  source_facility_id: { type: String, required: true },
  target_facility_id: { type: String, required: true },
  relationship_type: { 
    type: String, 
    enum: ['SUPPLIES', 'SHIPS_TO', 'MANUFACTURES_FOR', 'DISTRIBUTES_TO'],
    required: true
  },
  material_category: { type: String },
  lead_time_days: { type: Number },
  data_mode: { type: String, default: 'SYNTHETIC' }
}, { timestamps: true });

module.exports = mongoose.model('NetworkRelationship', networkRelationshipSchema);
