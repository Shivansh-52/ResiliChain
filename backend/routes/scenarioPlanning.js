const express = require('express');
const router = express.Router();
const ScenarioPlanningResult = require('../models/ScenarioPlanningResult');
const ImpactAnalysis = require('../models/ImpactAnalysis');
const scenarioPlanningAgent = require('../agents/07_scenarioPlanning/scenarioPlanningAgent');

// Generate Scenarios Manually
router.post('/:impactAnalysisId', async (req, res) => {
  try {
    const impact = await ImpactAnalysis.findOne({ impact_id: req.params.impactAnalysisId });
    if (!impact) return res.status(404).json({ error: 'Impact Analysis not found' });

    // Check if already generated
    let existing = await ScenarioPlanningResult.findOne({ impact_analysis_id: impact.impact_id });
    if (existing) {
      await ScenarioPlanningResult.deleteOne({ impact_analysis_id: impact.impact_id });
    }

    const scenarioResult = await scenarioPlanningAgent.generateScenarios(impact);
    if (!scenarioResult) return res.status(500).json({ error: 'Scenario generation failed.' });

    const newScenarios = new ScenarioPlanningResult(scenarioResult);
    await newScenarios.save();

    res.json({ message: 'Scenarios Generated', result: newScenarios });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Scenarios
router.get('/:impactAnalysisId/scenarios', async (req, res) => {
  try {
    const result = await ScenarioPlanningResult.findOne({ impact_analysis_id: req.params.impactAnalysisId });
    if (!result) return res.status(404).json({ error: 'Scenarios not found' });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
