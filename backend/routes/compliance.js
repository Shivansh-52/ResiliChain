const express = require('express');
const router = express.Router();
const complianceAgent = require('../agents/08_complianceGovernance/complianceAgent');
const ComplianceAnalysis = require('../models/ComplianceAnalysis');

// POST /api/compliance/:recommendationId (trigger analysis)
router.post('/:recommendationId', async (req, res) => {
  try {
    const payload = req.body;
    payload.recommendation_id = req.params.recommendationId;
    
    const result = await complianceAgent.runComplianceCheck(payload);
    res.json(result);
  } catch (error) {
    console.error("Compliance Route Error:", error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/compliance/:recommendationId
router.get('/:recommendationId', async (req, res) => {
  try {
    const analysis = await ComplianceAnalysis.findOne({ recommendation_id: req.params.recommendationId }).sort({ evaluated_at: -1 });
    if (!analysis) return res.status(404).json({ error: 'Compliance analysis not found' });
    res.json(analysis);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
