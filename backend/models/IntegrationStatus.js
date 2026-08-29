const mongoose = require('mongoose');

const integrationStatusSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  type: { type: String, required: true }, // e.g. WEATHER, NEWS
  status: { 
    type: String, 
    enum: ['CONNECTED', 'DISCONNECTED', 'NOT_CONFIGURED', 'ERROR'],
    default: 'NOT_CONFIGURED'
  },
  last_check: { type: Date, default: Date.now },
  error_message: { type: String },
  is_required: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('IntegrationStatus', integrationStatusSchema);
