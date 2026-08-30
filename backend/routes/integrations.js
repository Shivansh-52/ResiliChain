const express = require('express');
const router = express.Router();
const openMeteoAdapter = require('../adapters/weather/openMeteoAdapter');
const googleNewsAdapter = require('../adapters/news/googleNewsAdapter');
const frankfurterAdapter = require('../adapters/fx/frankfurterAdapter');
const wtoAdapter = require('../adapters/wto/wtoAdapter');
const usgsAdapter = require('../adapters/disaster/usgsAdapter');
const openSkyAdapter = require('../adapters/aviation/openSkyAdapter');
const IntegrationStatus = require('../models/IntegrationStatus');
const signalIngestionService = require('../services/agent01_disruptionSensing/signalIngestionService');

router.get('/status', async (req, res) => {
  // Return current state of integrations
  const statuses = [
    { name: 'USGS', type: 'DISASTER', status: 'CONNECTED', is_required: true },
    { name: 'Open-Meteo', type: 'WEATHER', status: 'CONNECTED', is_required: false },
    { name: 'Frankfurter', type: 'FX', status: 'CONNECTED', is_required: false },
    { name: 'Google News', type: 'NEWS', status: 'CONNECTED', is_required: false },
    { name: 'WTO', type: 'TARIFF', status: process.env.WTO_API_KEY ? 'CONNECTED' : 'NOT_CONFIGURED', is_required: false },
    { name: 'OpenSky Network', type: 'AVIATION', status: 'CONNECTED', is_required: false }
  ];
  res.json(statuses);
});

router.post('/poll', async (req, res) => {
  // Trigger polling of all adapters
  const promises = [
    usgsAdapter.fetchSignals(),
    openMeteoAdapter.fetchSignals(),
    googleNewsAdapter.fetchSignals(),
    frankfurterAdapter.fetchSignals(),
    wtoAdapter.fetchSignals(),
    openSkyAdapter.fetchSignals()
  ];
  
  try {
    const results = await Promise.allSettled(promises);
    let allSignals = [];
    results.forEach(result => {
      if (result.status === 'fulfilled' && result.value) {
        allSignals = allSignals.concat(result.value);
      }
    });

    // Ingest signals in parallel (News bypasses LLM, so no rate limit risk)
    const ingestionPromises = allSignals.map(async (signal) => {
      const event = await signalIngestionService.processSignal(signal);
      return event;
    });

    const ingestionResults = await Promise.allSettled(ingestionPromises);
    
    let processedCount = 0;
    ingestionResults.forEach(res => {
      if (res.status === 'fulfilled' && res.value) {
        processedCount++;
      }
    });

    res.json({ message: `Polling complete. Fetched ${allSignals.length} signals. Created ${processedCount} disruptions.` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
