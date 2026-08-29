const mongoose = require('mongoose');
const TransportOption = require('./models/TransportOption');
const LogisticsRoute = require('./models/LogisticsRoute');
const Shipment = require('./models/Shipment');
require('dotenv').config();

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/resilichain');
  console.log('Connected to DB');

  await TransportOption.deleteMany({});
  await LogisticsRoute.deleteMany({});
  
  // Find a shipment to mock routes for
  const shipment = await Shipment.findOne({});
  if (!shipment) {
    console.log("No shipments found. Cannot seed Agent 5 routes.");
    process.exit(0);
  }

  console.log("Seeding transport options for shipment", shipment.shipment_id);

  // Seed Transport Options
  const options = [
    {
      transport_option_id: `OPT-AIR-${Date.now()}`,
      mode: 'AIR',
      origin_facility_id: shipment.origin_facility_id,
      destination_facility_id: shipment.destination_facility_id,
      capacity_units: 500,
      available_capacity_units: 500,
      transit_time_hours: 24,
      handling_time_hours: 6,
      cold_chain_supported: true,
      indicative_cost: 15000,
      currency: 'USD',
      risk_level: 'LOW'
    },
    {
      transport_option_id: `OPT-ROAD-${Date.now()}`,
      mode: 'ROAD',
      origin_facility_id: shipment.origin_facility_id,
      destination_facility_id: shipment.destination_facility_id,
      capacity_units: 2000,
      available_capacity_units: 2000,
      transit_time_hours: 72,
      handling_time_hours: 4,
      cold_chain_supported: true,
      indicative_cost: 5000,
      currency: 'USD',
      risk_level: 'MEDIUM'
    },
    {
      transport_option_id: `OPT-SEA-${Date.now()}`,
      mode: 'SEA',
      origin_facility_id: shipment.origin_facility_id,
      destination_facility_id: shipment.destination_facility_id,
      capacity_units: 10000,
      available_capacity_units: 10000,
      transit_time_hours: 336, // 2 weeks
      handling_time_hours: 48,
      cold_chain_supported: true,
      indicative_cost: 2000,
      currency: 'USD',
      risk_level: 'LOW'
    },
    {
      transport_option_id: `OPT-RAIL-NO-COLD-${Date.now()}`,
      mode: 'RAIL',
      origin_facility_id: shipment.origin_facility_id,
      destination_facility_id: shipment.destination_facility_id,
      capacity_units: 5000,
      available_capacity_units: 5000,
      transit_time_hours: 120,
      handling_time_hours: 24,
      cold_chain_supported: false,
      indicative_cost: 3000,
      currency: 'USD',
      risk_level: 'LOW'
    },
    {
       transport_option_id: `OPT-AIR-NO-CAPACITY-${Date.now()}`,
       mode: 'AIR',
       origin_facility_id: shipment.origin_facility_id,
       destination_facility_id: shipment.destination_facility_id,
       capacity_units: 500,
       available_capacity_units: 10, // Not enough for typical shipment
       transit_time_hours: 12,
       handling_time_hours: 6,
       cold_chain_supported: true,
       indicative_cost: 20000,
       currency: 'USD',
       risk_level: 'MEDIUM'
    }
  ];

  await TransportOption.insertMany(options);
  console.log("Seeded", options.length, "transport options.");

  process.exit(0);
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
