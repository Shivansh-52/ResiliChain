const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  product_id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['CRITICAL_MEDICINE', 'ESSENTIAL_MEDICINE', 'STANDARD_MEDICINE', 'VACCINE', 'BIOLOGICAL', 'OTHER_PHARMA'],
    required: true 
  },
  criticality: { 
    type: String, 
    enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'NORMAL'],
    required: true 
  },
  temperature_sensitive: { type: Boolean, default: false },
  cold_chain_required: { type: Boolean, default: false },
  shelf_life_days: { type: Number, required: true },
  data_mode: { type: String, default: 'SYNTHETIC' },
  dataset_id: { type: String },
  seed_version: { type: String },
});

module.exports = mongoose.model('Product', productSchema);
