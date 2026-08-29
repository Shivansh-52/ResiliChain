const mongoose = require('mongoose');
require('dotenv').config();

const Facility = require('./models/Facility');
const Product = require('./models/Product');
const Material = require('./models/Material');
const Supplier = require('./models/Supplier');
const PurchaseOrder = require('./models/PurchaseOrder');
const Shipment = require('./models/Shipment');
const Inventory = require('./models/Inventory');
const ProductionOrder = require('./models/ProductionOrder');
const Demand = require('./models/Demand');

async function seedAgent2Data() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/resilichain');
  console.log('Connected to MongoDB. Seeding Agent 2 Pharmaceutical Data...');

  // Clear relevant collections
  await Product.deleteMany({});
  await Material.deleteMany({});
  await Supplier.deleteMany({});
  await PurchaseOrder.deleteMany({});
  await Shipment.deleteMany({});
  await Inventory.deleteMany({});
  await ProductionOrder.deleteMany({});
  await Demand.deleteMany({});

  // Assume "FAC-NP-002" (Himalayan Botanicals Supplier) and "FAC-NP-001" (Kathmandu Regional Branch) exist from Agent 1
  const supplierFacilityId = 'FAC-NP-002'; // Himalayan Botanicals Supplier (Exposed by Nepal Flood)
  const destFacilityId = 'FAC-NP-001'; // Kathmandu Regional Branch (Or any other facility)

  // --- DEMO A: CRITICAL VACCINE ---

  // 1. Product (Critical Vaccine)
  const productA = new Product({
    product_id: 'PROD-VACCINE-01',
    name: 'Synthetic Critical Vaccine A',
    category: 'VACCINE',
    criticality: 'CRITICAL',
    temperature_sensitive: true,
    cold_chain_required: true,
    shelf_life_days: 14,
    data_mode: 'SYNTHETIC'
  });
  await productA.save();

  // 2. Material (Critical API)
  const materialA = new Material({
    material_id: 'MAT-API-VACC',
    name: 'Synthetic Critical API',
    material_type: 'API',
    criticality: 'CRITICAL',
    daily_consumption: 100,
    safety_stock: 500,
    lead_time: 10,
    approved_supplier_ids: [supplierFacilityId, 'FAC-IN-002'], // Added backup approved supplier!
    required_for_products: ['PROD-VACCINE-01'],
    data_mode: 'SYNTHETIC'
  });
  await materialA.save();

  // Create backup supplier so it doesn't fail
  const backupSupplier = new Supplier({
    supplier_id: 'FAC-IN-002', // Synthetic API Supplier Ahmedabad
    name: 'Ahmedabad Backup API Supplier',
    criticality: 'HIGH',
    approved_status: 'APPROVED',
    lead_time_days: 2,
    capacity: 5000,
    materials_supplied: ['MAT-API-VACC'],
    alternative_supplier_count: 1,
    data_mode: 'SYNTHETIC'
  });
  await backupSupplier.save();

  // 3. Supplier (Links to FAC-NP-002)
  const supplierA = new Supplier({
    supplier_id: supplierFacilityId,
    name: 'Tokyo Pharma Synthetic API Supplier',
    criticality: 'CRITICAL',
    approved_status: 'APPROVED',
    lead_time_days: 10,
    capacity: 10000,
    materials_supplied: ['MAT-API-VACC'],
    alternative_supplier_count: 1,
    data_mode: 'SYNTHETIC'
  });
  await supplierA.save();

  // 4. Inventory (Low Coverage at Destination)
  const inventoryA = new Inventory({
    facility_id: destFacilityId,
    material_id: 'MAT-API-VACC',
    available_quantity: 400,
    reserved_quantity: 100, // Usable = 300. Daily consumption = 100. Coverage = 3 days.
    daily_consumption: 100,
    safety_stock: 500,
    data_mode: 'SYNTHETIC'
  });
  await inventoryA.save();

  // 4b. Inventory (Excess Coverage at another facility for redistribution!)
  const inventoryBackup = new Inventory({
    facility_id: 'FAC-US-002', // New Jersey
    material_id: 'MAT-API-VACC',
    available_quantity: 10000,
    reserved_quantity: 1000, // Usable = 9000.
    daily_consumption: 100,
    safety_stock: 500, // Excess = 8500
    data_mode: 'SYNTHETIC'
  });
  await inventoryBackup.save();

  // 5. PO & Shipment (In Transit, Critical Priority, Cold Chain)
  const poA = new PurchaseOrder({
    po_id: 'PO-1001-CRIT',
    supplier_id: supplierFacilityId,
    material_id: 'MAT-API-VACC',
    quantity: 1000,
    status: 'AT_RISK',
    expected_delivery: new Date(Date.now() + 86400000 * 2),
    destination_facility_id: destFacilityId,
    priority: 'CRITICAL',
    data_mode: 'SYNTHETIC'
  });
  await poA.save();

  const shipmentA = new Shipment({
    shipment_id: 'SHP-999-COLD',
    po_id: 'PO-1001-CRIT',
    origin_facility_id: supplierFacilityId,
    destination_facility_id: destFacilityId,
    material_id: 'MAT-API-VACC',
    quantity: 1000,
    status: 'IN_TRANSIT',
    dispatch_date: new Date(Date.now() - 86400000 * 2),
    expected_arrival: new Date(Date.now() + 86400000 * 14), // 14 days by Sea
    priority: 'CRITICAL',
    transport_mode: 'SEA', // Changed from AIR to SEA so it can be expedited!
    temperature_sensitive: true,
    cold_chain_required: true,
    required_temperature_min: 2,
    required_temperature_max: 8,
    maximum_transit_duration_hours: 336,
    data_mode: 'SYNTHETIC'
  });
  await shipmentA.save();

  // 6. Production & Demand
  const prodOrderA = new ProductionOrder({
    production_order_id: 'PRD-VAC-01',
    facility_id: destFacilityId,
    product_id: 'PROD-VACCINE-01',
    material_requirements: [{ material_id: 'MAT-API-VACC', quantity_required: 1000 }],
    planned_start: new Date(),
    planned_end: new Date(Date.now() + 86400000),
    required_quantity: 1000,
    priority: 'CRITICAL',
    status: 'PLANNED'
  });
  await prodOrderA.save();

  const demandA = new Demand({
    demand_id: 'DMD-IND-01',
    product_id: 'PROD-VACCINE-01',
    region: 'South Asia',
    daily_demand: 5000,
    priority: 'CRITICAL',
    forecast_demand: 100000
  });
  await demandA.save();


  // --- DEMO B: STANDARD PACKAGING (Low Impact) ---
  
  // (We use a different supplier facility for this so they don't overlap in the same event if needed)
  const packagingSupplierId = 'FAC-03';

  const productB = new Product({
    product_id: 'PROD-STD-02',
    name: 'Standard Aspirin',
    category: 'STANDARD_MEDICINE',
    criticality: 'NORMAL',
    temperature_sensitive: false,
    cold_chain_required: false,
    shelf_life_days: 730,
    data_mode: 'SYNTHETIC'
  });
  await productB.save();

  const materialB = new Material({
    material_id: 'MAT-PACK-01',
    name: 'Standard Blister Packaging',
    material_type: 'PACKAGING',
    criticality: 'LOW',
    daily_consumption: 500,
    safety_stock: 5000,
    lead_time: 5,
    approved_supplier_ids: [packagingSupplierId, 'FAC-04', 'FAC-05'], // Multiple sources!
    required_for_products: ['PROD-STD-02'],
    data_mode: 'SYNTHETIC'
  });
  await materialB.save();

  const supplierB = new Supplier({
    supplier_id: packagingSupplierId,
    name: 'Shenzhen Packaging Corp',
    criticality: 'LOW',
    approved_status: 'APPROVED',
    lead_time_days: 5,
    capacity: 500000,
    materials_supplied: ['MAT-PACK-01'],
    alternative_supplier_count: 2,
    data_mode: 'SYNTHETIC'
  });
  await supplierB.save();

  const inventoryB = new Inventory({
    facility_id: destFacilityId,
    material_id: 'MAT-PACK-01',
    available_quantity: 20000,
    reserved_quantity: 0, // Usable = 20000. Coverage = 40 days. (HIGH INVENTORY)
    daily_consumption: 500,
    safety_stock: 5000,
    data_mode: 'SYNTHETIC'
  });
  await inventoryB.save();

  console.log('✅ Seeded Agent 2 Data Successfully.');
  process.exit(0);
}

seedAgent2Data().catch(console.error);
