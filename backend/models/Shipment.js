const mongoose = require('mongoose');

const shipmentSchema = new mongoose.Schema({
  shipment_id: { type: String, required: true, unique: true },
  po_id: { type: String }, // Optional, some shipments may not have PO
  origin_facility_id: { type: String, required: true },
  destination_facility_id: { type: String, required: true },
  material_id: { type: String },
  product_id: { type: String },
  quantity: { type: Number, required: true },
  status: { type: String, required: true }, // 'PENDING', 'IN_TRANSIT', 'DELIVERED', 'DELAYED'
  dispatch_date: { type: Date, required: true },
  expected_arrival: { type: Date, required: true },
  priority: { 
    type: String, 
    enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'],
    required: true 
  },
  transport_mode: { type: String, required: true }, // 'AIR', 'SEA', 'ROAD', 'RAIL'
  temperature_sensitive: { type: Boolean, default: false },
  cold_chain_required: { type: Boolean, default: false },
  required_temperature_min: { type: Number },
  required_temperature_max: { type: Number },
  maximum_transit_duration_hours: { type: Number },
  data_mode: { type: String, default: 'SYNTHETIC' },
  dataset_id: { type: String },
  seed_version: { type: String },
});

module.exports = mongoose.model('Shipment', shipmentSchema);
