const mongoose = require('mongoose');

const facilitySchema = new mongoose.Schema({
  facility_id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  type: { 
    type: String, 
    enum: [
      'MANUFACTURING_PLANT', 'API_MANUFACTURING', 'R_AND_D', 'CORPORATE_BRANCH', 
      'REGIONAL_OFFICE', 'DISTRIBUTION_CENTER', 'WAREHOUSE', 'COLD_CHAIN_HUB', 
      'PACKAGING_SUPPLIER', 'EXCIPIENT_SUPPLIER', 'API_SUPPLIER', 'RAW_MATERIAL_SUPPLIER', 
      'CONTRACT_MANUFACTURER', 'LOGISTICS_PARTNER', 'PORT', 'AIRPORT', 'TRANSPORT_HUB', 
      'CUSTOMS_POINT', 'CRITICAL_SUPPLIER', 'TIER_1_SUPPLIER', 'TIER_2_SUPPLIER'
    ],
    required: true 
  },
  country: { type: String, required: true },
  region: { type: String },
  city: { type: String, required: true },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  criticality: { 
    type: String, 
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    default: 'MEDIUM' 
  },
  industry: { type: String, default: 'PHARMACEUTICAL' },
  operational_status: { type: String, default: 'ACTIVE' },
  location_precision: { 
    type: String, 
    enum: ['EXACT', 'CITY_LEVEL', 'PORT_LEVEL', 'AIRPORT_LEVEL'],
    default: 'EXACT'
  },
  data_mode: { type: String, default: 'SYNTHETIC' },
  dataset_id: { type: String },
  seed_version: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Facility', facilitySchema);
