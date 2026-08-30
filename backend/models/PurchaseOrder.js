const mongoose = require('mongoose');

const purchaseOrderSchema = new mongoose.Schema({
  po_id: { type: String, required: true, unique: true },
  supplier_id: { type: String, required: true },
  material_id: { type: String, required: true },
  quantity: { type: Number, required: true },
  status: { type: String, required: true }, // e.g., 'OPEN', 'AT_RISK', 'EXPOSED', 'FULFILLED'
  expected_delivery: { type: Date, required: true },
  destination_facility_id: { type: String, required: true },
  priority: { 
    type: String, 
    enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'],
    required: true 
  },
  data_mode: { type: String, default: 'SYNTHETIC' },
  dataset_id: { type: String },
  seed_version: { type: String },
});

module.exports = mongoose.model('PurchaseOrder', purchaseOrderSchema);
