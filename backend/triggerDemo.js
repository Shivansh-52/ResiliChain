const mongoose = require('mongoose');
require('dotenv').config();
const DisruptionEvent = require('./models/DisruptionEvent');
const geospatialService = require('./services/geospatialService');

async function triggerNepalEarthquake() {
  await mongoose.connect(process.env.MONGODB_URI);
  
  const mockEvent = new DisruptionEvent({
    event_id: `EVT-TEST-${Date.now()}`,
    event_type: 'EARTHQUAKE',
    category: 'NATURAL_DISASTER',
    title: 'Magnitude 7.8 Earthquake near Kathmandu',
    description: 'A massive magnitude 7.8 earthquake has struck Kathmandu, Nepal, causing severe ground shaking.',
    severity: 'CRITICAL',
    status: 'ACTIVE',
    confidence: 1.0,
    evidence_level: 'SIMULATED',
    mode: 'SIMULATED',
    location: {
      country: 'Nepal',
      city: 'Kathmandu',
      latitude: 27.7172,
      longitude: 85.3240
    },
    raw_data: {
      properties: { mag: 7.8, url: 'https://earthquake.usgs.gov/earthquakes/eventpage/us6000test/executive' }
    },
    source_signals: ['SIG-SIM-NEPAL'],
    reasoning_summary: 'Simulated testing event injected manually to demonstrate geographic exposure.'
  });

  // Calculate exposures
  const exposed = await geospatialService.detectExposures(mockEvent);
  mockEvent.affected_facilities = exposed;

  await mockEvent.save();
  console.log('Injected Nepal Earthquake with exposed facilities:', exposed.length);
  process.exit(0);
}

triggerNepalEarthquake();
