const express = require('express');
const router = express.Router();
const recommendationAgent = require('../agents/recommendation/recommendationAgent');
const SmartRecommendation = require('../models/SmartRecommendation');

// Generate Recommendation
router.post('/:scenarioAnalysisId', async (req, res) => {
  try {
    const existing = await SmartRecommendation.findOne({ scenario_analysis_id: req.params.scenarioAnalysisId });
    if (existing) {
      await SmartRecommendation.deleteOne({ scenario_analysis_id: req.params.scenarioAnalysisId });
    }
    
    const result = await recommendationAgent.generateRecommendation(req.params.scenarioAnalysisId);
    res.json({ message: 'Recommendation Complete', result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Recommendation
router.get('/:scenarioAnalysisId', async (req, res) => {
  try {
    const result = await SmartRecommendation.findOne({ scenario_analysis_id: req.params.scenarioAnalysisId });
    if (!result) return res.status(404).json({ error: 'Recommendation not found' });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Send to Guardian
router.post('/:recommendationId/submit-to-guardian', async (req, res) => {
  try {
    const rec = await SmartRecommendation.findOne({ recommendation_id: req.params.recommendationId });
    if (!rec) return res.status(404).json({ error: 'Recommendation not found' });
    
    if (rec.guardian_handoff_status !== 'NOT_READY') {
      return res.status(400).json({ error: 'Recommendation already submitted to Guardian' });
    }
    
    rec.guardian_handoff_status = 'PENDING';
    rec.status = 'PENDING_GUARDIAN_VALIDATION';
    await rec.save();
    
    res.json({ message: 'Submitted to Guardian', status: rec.guardian_handoff_status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
