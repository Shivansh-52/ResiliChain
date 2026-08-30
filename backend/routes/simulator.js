const express = require('express');
const router = express.Router();
const signalIngestionService = require('../services/agent01_disruptionSensing/signalIngestionService');
const ExternalSignal = require('../models/ExternalSignal');

router.post('/nepal-flood', async (req, res) => {
  try {
    const demoSignal = {
      signal_id: `SIG-SIM-NEPAL-${Date.now()}`,
      source_type: 'NEWS',
      source_name: 'ResiliChain Demo Scenario',
      source: 'ResiliChain Demo Scenario',
      source_url: 'http://localhost/demo',
      retrieved_at: new Date(),
      timestamp: new Date(),
      title: 'Massive Flooding Hits Kathmandu, Disrupting Regional Logistics',
      description: 'Simulated hyper-local news report regarding potential disruptions in Kathmandu.',
      location: { city: 'Kathmandu' },
      raw_data: { title: 'Massive Flooding Hits Kathmandu' },
      confidence: 0.99,
      source_confidence: 0.99,
      evidence_level: 'SIMULATED',
      data_mode: 'SIMULATED'
    };

    const event = await signalIngestionService.processSignal(demoSignal);
    
    if (event) {
      res.json({ message: 'Simulated Nepal Flood injected successfully.', event });
    } else {
      res.status(500).json({ error: 'Failed to inject simulated event.' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
