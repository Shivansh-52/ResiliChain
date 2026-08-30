const express = require('express');
const router = express.Router();
const signalIngestionService = require('../services/agent01_disruptionSensing/signalIngestionService');

const SIMULATED_TYPES = [
  'Flood', 'Cyclone/Hurricane', 'Extreme Rainfall', 'Extreme Heat', 'Earthquake',
  'Wildfire', 'Road Closure', 'Bridge/Infrastructure Failure', 'Port Closure',
  'Port Congestion', 'Airport Disruption', 'Supplier Shutdown', 'Supplier Bankruptcy',
  'Raw Material Shortage', 'Component Shortage', 'Tariff Increase',
  'Import/Export Restriction', 'Geopolitical Conflict', 'Strike/Labor Disruption',
  'Fuel/Energy Shock'
];

router.get('/types', (req, res) => {
  res.json(SIMULATED_TYPES);
});

router.post('/', async (req, res) => {
  const { type, location, severity_hint } = req.body;
  
  if (!SIMULATED_TYPES.includes(type)) {
    return res.status(400).json({ error: 'Unsupported event type' });
  }

  // Create a synthetic signal based on the type
  const signal = {
    signal_id: `SIG-SIM-${Date.now()}`,
    source_type: 'MANUAL',
    source_name: 'Demo Simulator',
    title: `Simulated ${type} reported`,
    description: `A simulated disruption of type ${type} has been triggered. ${severity_hint ? 'Hint: ' + severity_hint : ''}`,
    location: location || { country: 'Simulated Region' },
    raw_data: { simulated: true },
    source_url: 'resilichain-simulator',
    confidence: 1.0,
    mode: 'SIMULATED'
  };

  try {
    const event = await signalIngestionService.processSignal(signal);
    res.json({ message: 'Simulation triggered', event });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
