const mongoose = require('mongoose');
const Inventory = require('./models/Inventory');
const Batch = require('./models/Batch');
const Product = require('./models/Product');
const Demand = require('./models/Demand');
require('dotenv').config();

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/resilichain');
  console.log('Connected to DB');

  // Clear relevant collections
  await Inventory.deleteMany({});
  await Batch.deleteMany({});
  await Product.deleteMany({});

  const productId = `PROD-VAC-${Date.now()}`;

  // 1. Product (CRITICAL_VACCINE)
  const product = new Product({
    product_id: productId,
    name: 'NeoVax-C',
    category: 'VACCINE',
    criticality: 'CRITICAL',
    temperature_sensitive: true,
    cold_chain_required: true,
    min_temperature: 2,
    max_temperature: 8,
    shelf_life_days: 90
  });
  await product.save();

  // 2. Destination Inventory (FAC-DEST - Shortage)
  await Inventory.create({
    inventory_id: `INV-DEST-${Date.now()}`,
    facility_id: 'FAC-DEST',
    product_id: productId,
    available_quantity: 1500,
    reserved_quantity: 0,
    daily_consumption: 500, // Coverage: 3 days
    safety_stock: 1000,
    cold_chain_supported: true
  });

  // 3. Source A (FAC-A - High Stock, High Demand)
  await Inventory.create({
    inventory_id: `INV-A-${Date.now()}`,
    facility_id: 'FAC-A',
    product_id: productId,
    available_quantity: 10000,
    reserved_quantity: 0,
    daily_consumption: 3000, // High demand!
    safety_stock: 4000, // Min operational buffer = 3000 * 2 = 6000. Safety+Buffer = 10000. Surplus = 0.
    cold_chain_supported: true
  });
  await Batch.create({
    batch_id: `BAT-A1-${Date.now()}`,
    product_id: productId,
    facility_id: 'FAC-A',
    quantity: 10000,
    expiry_date: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days
    quality_status: 'RELEASED'
  });

  // 4. Source B (FAC-B - Moderate Stock, Healthy Surplus)
  await Inventory.create({
    inventory_id: `INV-B-${Date.now()}`,
    facility_id: 'FAC-B',
    product_id: productId,
    available_quantity: 15000,
    reserved_quantity: 0,
    daily_consumption: 500,
    safety_stock: 2000, // Min buffer = 1000. Surplus = 15000 - 3000 = 12000.
    cold_chain_supported: true
  });
  await Batch.create({
    batch_id: `BAT-B1-${Date.now()}`,
    product_id: productId,
    facility_id: 'FAC-B',
    quantity: 15000,
    expiry_date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
    quality_status: 'RELEASED'
  });

  // 5. Source C (FAC-C - Expired Inventory)
  await Inventory.create({
    inventory_id: `INV-C-${Date.now()}`,
    facility_id: 'FAC-C',
    product_id: productId,
    available_quantity: 5000,
    reserved_quantity: 0,
    expired_quantity: 5000, // Usable = 0
    daily_consumption: 100,
    safety_stock: 500,
    cold_chain_supported: true
  });
  await Batch.create({
    batch_id: `BAT-C1-${Date.now()}`,
    product_id: productId,
    facility_id: 'FAC-C',
    quantity: 5000,
    expiry_date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // Expired
    quality_status: 'EXPIRED'
  });

  // 6. Source D (FAC-D - No Cold Chain)
  await Inventory.create({
    inventory_id: `INV-D-${Date.now()}`,
    facility_id: 'FAC-D',
    product_id: productId,
    available_quantity: 20000,
    reserved_quantity: 0,
    daily_consumption: 1000,
    safety_stock: 2000,
    cold_chain_supported: false // WILL FAIL COLD CHAIN
  });
  await Batch.create({
    batch_id: `BAT-D1-${Date.now()}`,
    product_id: productId,
    facility_id: 'FAC-D',
    quantity: 20000,
    expiry_date: new Date(Date.now() + 80 * 24 * 60 * 60 * 1000),
    quality_status: 'RELEASED'
  });

  console.log('Agent 6 Seeding complete.');
  process.exit(0);
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
