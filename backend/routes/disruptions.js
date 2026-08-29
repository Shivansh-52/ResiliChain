const express = require('express');
const router = express.Router();
const DisruptionEvent = require('../models/DisruptionEvent');
const DisruptionGroup = require('../models/DisruptionGroup');

router.get('/', async (req, res) => {
  try {
    let events = await DisruptionEvent.find().sort({ detected_at: -1 }).limit(50);
    if (events.length === 0 && global.inMemoryEvents && global.inMemoryEvents.length > 0) {
       events = global.inMemoryEvents.slice().reverse();
    }
    res.json(events);
  } catch (err) {
    if (global.inMemoryEvents) return res.json(global.inMemoryEvents.slice().reverse());
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const event = await DisruptionEvent.findOne({ event_id: req.params.id });
    if (!event) return res.status(404).json({ error: 'Not found' });
    res.json(event);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/groups/active', async (req, res) => {
  try {
    const groups = await DisruptionGroup.find({ status: { $in: ['DEVELOPING', 'ACTIVE'] } }).sort({ updatedAt: -1 });
    res.json(groups);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
