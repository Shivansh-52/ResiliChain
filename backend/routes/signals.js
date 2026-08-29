const express = require('express');
const router = express.Router();
const ExternalSignal = require('../models/ExternalSignal');

router.get('/', async (req, res) => {
  try {
    const signals = await ExternalSignal.find().sort({ timestamp: -1 }).limit(50);
    res.json(signals);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
