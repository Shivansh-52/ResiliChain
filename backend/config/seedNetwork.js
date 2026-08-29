const mongoose = require('mongoose');
const Facility = require('../models/Facility');
require('dotenv').config();

const facilitiesData = [
  // --- ASIA ---
  { id: 'FAC-IN-001', name: 'ResiliChain Pharma Mumbai', type: 'MANUFACTURING_PLANT', country: 'India', city: 'Mumbai', lat: 19.0760, lon: 72.8777, crit: 'CRITICAL', prec: 'CITY_LEVEL' },
  { id: 'FAC-IN-002', name: 'Synthetic API Supplier Ahmedabad', type: 'API_SUPPLIER', country: 'India', city: 'Ahmedabad', lat: 23.0225, lon: 72.5714, crit: 'HIGH', prec: 'CITY_LEVEL' },
  { id: 'FAC-IN-003', name: 'Logistics Hub Delhi', type: 'LOGISTICS_PARTNER', country: 'India', city: 'New Delhi', lat: 28.6139, lon: 77.2090, crit: 'MEDIUM', prec: 'CITY_LEVEL' },
  { id: 'FAC-NP-001', name: 'Kathmandu Regional Branch', type: 'REGIONAL_OFFICE', country: 'Nepal', city: 'Kathmandu', lat: 27.7172, lon: 85.3240, crit: 'MEDIUM', prec: 'CITY_LEVEL' },
  { id: 'FAC-NP-002', name: 'Himalayan Botanicals Supplier', type: 'RAW_MATERIAL_SUPPLIER', country: 'Nepal', city: 'Kathmandu', lat: 27.7172, lon: 85.3240, crit: 'HIGH', prec: 'CITY_LEVEL' },
  { id: 'FAC-CN-001', name: 'Shanghai Excipient Supplier', type: 'EXCIPIENT_SUPPLIER', country: 'China', city: 'Shanghai', lat: 31.2304, lon: 121.4737, crit: 'HIGH', prec: 'CITY_LEVEL' },
  { id: 'FAC-CN-002', name: 'Shenzhen Tech Packaging', type: 'PACKAGING_SUPPLIER', country: 'China', city: 'Shenzhen', lat: 22.5431, lon: 114.0579, crit: 'LOW', prec: 'CITY_LEVEL' },
  { id: 'FAC-CN-003', name: 'Port of Ningbo-Zhoushan', type: 'PORT', country: 'China', city: 'Ningbo', lat: 29.8683, lon: 121.5440, crit: 'CRITICAL', prec: 'PORT_LEVEL' },
  { id: 'FAC-JP-001', name: 'Tokyo R&D Center', type: 'R_AND_D', country: 'Japan', city: 'Tokyo', lat: 35.6762, lon: 139.6503, crit: 'HIGH', prec: 'CITY_LEVEL' },
  { id: 'FAC-JP-002', name: 'Osaka Contract Manufacturer', type: 'CONTRACT_MANUFACTURER', country: 'Japan', city: 'Osaka', lat: 34.6937, lon: 135.5023, crit: 'HIGH', prec: 'CITY_LEVEL' },
  { id: 'FAC-SG-001', name: 'Singapore APAC Distribution', type: 'DISTRIBUTION_CENTER', country: 'Singapore', city: 'Singapore', lat: 1.3521, lon: 103.8198, crit: 'CRITICAL', prec: 'CITY_LEVEL' },
  { id: 'FAC-KR-001', name: 'Seoul API Sourcing', type: 'API_SUPPLIER', country: 'South Korea', city: 'Seoul', lat: 37.5665, lon: 126.9780, crit: 'HIGH', prec: 'CITY_LEVEL' },
  
  // --- EUROPE ---
  { id: 'FAC-DE-001', name: 'Frankfurt Central Hub', type: 'CORPORATE_BRANCH', country: 'Germany', city: 'Frankfurt', lat: 50.1109, lon: 8.6821, crit: 'CRITICAL', prec: 'CITY_LEVEL' },
  { id: 'FAC-DE-002', name: 'Munich Cold Chain', type: 'COLD_CHAIN_HUB', country: 'Germany', city: 'Munich', lat: 48.1351, lon: 11.5820, crit: 'HIGH', prec: 'CITY_LEVEL' },
  { id: 'FAC-CH-001', name: 'Basel BioPharma Supplier', type: 'TIER_1_SUPPLIER', country: 'Switzerland', city: 'Basel', lat: 47.5596, lon: 7.5886, crit: 'CRITICAL', prec: 'CITY_LEVEL' },
  { id: 'FAC-CH-002', name: 'Zurich API Plant', type: 'API_MANUFACTURING', country: 'Switzerland', city: 'Zurich', lat: 47.3769, lon: 8.5417, crit: 'CRITICAL', prec: 'CITY_LEVEL' },
  { id: 'FAC-FR-001', name: 'Paris Packaging Supplier', type: 'PACKAGING_SUPPLIER', country: 'France', city: 'Paris', lat: 48.8566, lon: 2.3522, crit: 'MEDIUM', prec: 'CITY_LEVEL' },
  { id: 'FAC-NL-001', name: 'Port of Rotterdam Logistics', type: 'PORT', country: 'Netherlands', city: 'Rotterdam', lat: 51.9225, lon: 4.4791, crit: 'CRITICAL', prec: 'PORT_LEVEL' },
  { id: 'FAC-BE-001', name: 'Antwerp Pharma Materials', type: 'RAW_MATERIAL_SUPPLIER', country: 'Belgium', city: 'Antwerp', lat: 51.2194, lon: 4.4025, crit: 'HIGH', prec: 'CITY_LEVEL' },
  { id: 'FAC-IE-001', name: 'Dublin Regional Office', type: 'REGIONAL_OFFICE', country: 'Ireland', city: 'Dublin', lat: 53.3498, lon: -6.2603, crit: 'LOW', prec: 'CITY_LEVEL' },
  { id: 'FAC-UK-001', name: 'London Heathrow Pharma Cargo', type: 'AIRPORT', country: 'United Kingdom', city: 'London', lat: 51.4700, lon: -0.4543, crit: 'CRITICAL', prec: 'AIRPORT_LEVEL' },
  
  // --- NORTH AMERICA ---
  { id: 'FAC-US-001', name: 'ResiliChain US HQ', type: 'CORPORATE_BRANCH', country: 'United States', city: 'New York', lat: 40.7128, lon: -74.0060, crit: 'CRITICAL', prec: 'CITY_LEVEL' },
  { id: 'FAC-US-002', name: 'New Jersey Manufacturing', type: 'MANUFACTURING_PLANT', country: 'United States', city: 'Newark', lat: 40.7357, lon: -74.1724, crit: 'CRITICAL', prec: 'CITY_LEVEL' },
  { id: 'FAC-US-003', name: 'Los Angeles Port Hub', type: 'PORT', country: 'United States', city: 'Los Angeles', lat: 33.7405, lon: -118.2755, crit: 'HIGH', prec: 'PORT_LEVEL' },
  { id: 'FAC-US-004', name: 'Chicago Distribution Center', type: 'DISTRIBUTION_CENTER', country: 'United States', city: 'Chicago', lat: 41.8781, lon: -87.6298, crit: 'HIGH', prec: 'CITY_LEVEL' },
  { id: 'FAC-US-005', name: 'Texas Chemical Supplier', type: 'RAW_MATERIAL_SUPPLIER', country: 'United States', city: 'Houston', lat: 29.7604, lon: -95.3698, crit: 'HIGH', prec: 'CITY_LEVEL' },
  { id: 'FAC-CA-001', name: 'Toronto R&D Labs', type: 'R_AND_D', country: 'Canada', city: 'Toronto', lat: 43.6510, lon: -79.3470, crit: 'MEDIUM', prec: 'CITY_LEVEL' },
  { id: 'FAC-MX-001', name: 'Mexico City Contract Mfg', type: 'CONTRACT_MANUFACTURER', country: 'Mexico', city: 'Mexico City', lat: 19.4326, lon: -99.1332, crit: 'HIGH', prec: 'CITY_LEVEL' },

  // --- SOUTH AMERICA ---
  { id: 'FAC-BR-001', name: 'Sao Paulo Warehouse', type: 'WAREHOUSE', country: 'Brazil', city: 'Sao Paulo', lat: -23.5505, lon: -46.6333, crit: 'MEDIUM', prec: 'CITY_LEVEL' },
  { id: 'FAC-AR-001', name: 'Buenos Aires Logistics', type: 'LOGISTICS_PARTNER', country: 'Argentina', city: 'Buenos Aires', lat: -34.6037, lon: -58.3816, crit: 'MEDIUM', prec: 'CITY_LEVEL' },
  { id: 'FAC-CO-001', name: 'Bogota Supplier', type: 'TIER_2_SUPPLIER', country: 'Colombia', city: 'Bogota', lat: 4.7110, lon: -74.0721, crit: 'LOW', prec: 'CITY_LEVEL' },
  { id: 'FAC-CL-001', name: 'Santiago Excipients', type: 'EXCIPIENT_SUPPLIER', country: 'Chile', city: 'Santiago', lat: -33.4489, lon: -70.6693, crit: 'MEDIUM', prec: 'CITY_LEVEL' },

  // --- MIDDLE EAST & AFRICA ---
  { id: 'FAC-AE-001', name: 'Dubai Global Transport Hub', type: 'TRANSPORT_HUB', country: 'UAE', city: 'Dubai', lat: 25.2048, lon: 55.2708, crit: 'CRITICAL', prec: 'CITY_LEVEL' },
  { id: 'FAC-SA-001', name: 'Riyadh Distribution', type: 'DISTRIBUTION_CENTER', country: 'Saudi Arabia', city: 'Riyadh', lat: 24.7136, lon: 46.6753, crit: 'HIGH', prec: 'CITY_LEVEL' },
  { id: 'FAC-ZA-001', name: 'Johannesburg Regional Branch', type: 'REGIONAL_OFFICE', country: 'South Africa', city: 'Johannesburg', lat: -26.2041, lon: 28.0473, crit: 'MEDIUM', prec: 'CITY_LEVEL' },
  { id: 'FAC-ZA-002', name: 'Cape Town Port', type: 'PORT', country: 'South Africa', city: 'Cape Town', lat: -33.9249, lon: 18.4241, crit: 'HIGH', prec: 'PORT_LEVEL' },

  // --- OCEANIA ---
  { id: 'FAC-AU-001', name: 'Sydney Oceania HQ', type: 'REGIONAL_OFFICE', country: 'Australia', city: 'Sydney', lat: -33.8688, lon: 151.2093, crit: 'HIGH', prec: 'CITY_LEVEL' },
  { id: 'FAC-AU-002', name: 'Melbourne Bio-Supplier', type: 'TIER_1_SUPPLIER', country: 'Australia', city: 'Melbourne', lat: -37.8136, lon: 144.9631, crit: 'HIGH', prec: 'CITY_LEVEL' },
  { id: 'FAC-NZ-001', name: 'Auckland Warehouse', type: 'WAREHOUSE', country: 'New Zealand', city: 'Auckland', lat: -36.8485, lon: 174.7633, crit: 'LOW', prec: 'CITY_LEVEL' },
];

async function seedNetwork() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB. Seeding network...');
    
    await Facility.deleteMany({});
    console.log('Cleared existing facilities.');
    
    const facilityDocs = facilitiesData.map(f => ({
      facility_id: f.id,
      name: f.name,
      type: f.type,
      country: f.country,
      city: f.city,
      latitude: f.lat,
      longitude: f.lon,
      criticality: f.crit,
      location_precision: f.prec,
      data_mode: 'SYNTHETIC'
    }));
    
    await Facility.insertMany(facilityDocs);
    console.log(`Successfully seeded ${facilityDocs.length} facilities across the globe.`);
    
    process.exit(0);
  } catch(e) {
    console.error('Seed Error:', e);
    process.exit(1);
  }
}

seedNetwork();
