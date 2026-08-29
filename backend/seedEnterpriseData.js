const mongoose = require('mongoose');
require('dotenv').config();
const Facility = require('./models/Facility');
const Inventory = require('./models/Inventory');
const PurchaseOrder = require('./models/PurchaseOrder');
const Shipment = require('./models/Shipment');

async function seedData() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB. Wiping old enterprise data...");
    
    await Inventory.deleteMany({});
    await PurchaseOrder.deleteMany({});
    await Shipment.deleteMany({});
    
    const facilities = await Facility.find();
    if (facilities.length === 0) {
      console.log("No facilities found. Seed network first.");
      process.exit(1);
    }

    console.log(`Generating synthetic enterprise data for ${facilities.length} facilities...`);
    
    const products = ['Active Pharmaceutical Ingredient (API)', 'Excipients', 'Glass Vials', 'Packaging Materials', 'Finished Vaccines', 'Cardiovascular Tablets'];
    
    // 1. Generate Inventory
    const inventoryDocs = [];
    facilities.forEach(facility => {
      // 5-15 inventory lines per facility
      const numItems = Math.floor(Math.random() * 10) + 5;
      for (let i = 0; i < numItems; i++) {
        inventoryDocs.push({
          facility_id: facility.facility_id,
          product_id: `PRD-${Math.floor(Math.random() * 10000)}`,
          product_name: products[Math.floor(Math.random() * products.length)],
          category: facility.type.includes('SUPPLIER') ? 'RAW_MATERIAL' : 'FINISHED_GOODS',
          quantity: Math.floor(Math.random() * 500000),
          monetary_value: Math.floor(Math.random() * 5000000) + 100000, // $100k to $5M
          criticality: Math.random() > 0.8 ? 'CRITICAL' : 'MEDIUM'
        });
      }
    });
    await Inventory.insertMany(inventoryDocs);
    console.log(`Inserted ${inventoryDocs.length} inventory records.`);

    // 2. Generate POs & Shipments
    const poDocs = [];
    const shipmentDocs = [];
    
    // Create random connections
    for (let i = 0; i < 200; i++) {
      const supplier = facilities[Math.floor(Math.random() * facilities.length)];
      let destination = facilities[Math.floor(Math.random() * facilities.length)];
      if (supplier.facility_id === destination.facility_id) continue;
      
      const po_id = `PO-${Date.now().toString().slice(-6)}-${i}`;
      const value = Math.floor(Math.random() * 2000000) + 50000;
      
      poDocs.push({
        po_id: po_id,
        supplier_facility_id: supplier.facility_id,
        destination_facility_id: destination.facility_id,
        product_name: products[Math.floor(Math.random() * products.length)],
        quantity: Math.floor(Math.random() * 10000),
        total_value: value,
        order_date: new Date(Date.now() - Math.random() * 10000000000),
        estimated_delivery: new Date(Date.now() + Math.random() * 5000000000),
        status: 'SHIPPED',
        criticality: Math.random() > 0.9 ? 'CRITICAL' : 'HIGH'
      });
      
      // 50% of POs have active shipments
      if (Math.random() > 0.5) {
        shipmentDocs.push({
          shipment_id: `SHP-${Date.now().toString().slice(-6)}-${i}`,
          po_id: po_id,
          origin_facility_id: supplier.facility_id,
          destination_facility_id: destination.facility_id,
          transport_mode: ['AIR', 'SEA', 'ROAD'][Math.floor(Math.random() * 3)],
          status: 'IN_TRANSIT',
          total_value: value,
          estimated_arrival: new Date(Date.now() + Math.random() * 5000000000)
        });
      }
    }
    
    await PurchaseOrder.insertMany(poDocs);
    await Shipment.insertMany(shipmentDocs);
    console.log(`Inserted ${poDocs.length} Purchase Orders and ${shipmentDocs.length} Shipments.`);
    
    console.log("Enterprise Data Seeding Complete!");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seedData();
