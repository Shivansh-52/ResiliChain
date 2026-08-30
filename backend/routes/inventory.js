const express = require('express');
const router = express.Router();
const inventoryAgent = require('../agents/05_inventory/inventoryAgent');
const InventoryOptimization = require('../models/InventoryOptimization');

router.post('/:scenarioAnalysisId', async (req, res) => {
  try {
    const result = await inventoryAgent.runOptimization(req.params.scenarioAnalysisId);
    res.json({ success: true, result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/:analysisId', async (req, res) => {
  try {
    const analysis = await InventoryOptimization.findOne({ inventory_analysis_id: req.params.analysisId });
    if (!analysis) return res.status(404).json({ success: false, error: "Not found" });
    res.json({ success: true, result: analysis });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
