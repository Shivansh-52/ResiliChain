const express = require('express');
const router = express.Router();
const guardianAgent = require('../agents/09_guardianValidation/guardianAgent');
const GuardianValidation = require('../models/GuardianValidation');

// POST /api/guardian/:recommendationId/validate
router.post('/:recommendationId/validate', async (req, res) => {
  try {
    const payload = req.body;
    payload.recommendation_id = req.params.recommendationId;
    
    const result = await guardianAgent.validateDecisionPackage(payload);
    res.json(result);
  } catch (error) {
    console.error("Guardian Validate Route Error:", error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/guardian/:recommendationId
router.get('/:recommendationId', async (req, res) => {
  try {
    const validation = await GuardianValidation.findOne({ recommendation_id: req.params.recommendationId }).sort({ validated_at: -1 });
    if (!validation) return res.status(404).json({ error: 'Validation record not found' });
    res.json(validation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/guardian/:recommendationId/human-decision
router.post('/:recommendationId/human-decision', async (req, res) => {
  try {
    const { decision, modifications } = req.body;
    if (!['APPROVE', 'REJECT', 'MODIFY'].includes(decision)) {
        return res.status(400).json({ error: 'Invalid human decision' });
    }
    const result = await guardianAgent.processHumanDecision(req.params.recommendationId, decision, modifications);
    res.json(result);
  } catch (error) {
    console.error("Guardian Human Decision Error:", error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
