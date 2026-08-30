const express = require('express');
const router = express.Router();
const scenarioOverlayService = require('../services/scenarioOverlayService');
const pipelineService = require('../services/resilichainPipelineService');

// Get all scenarios
router.get('/', (req, res) => {
    try {
        const scenarios = scenarioOverlayService.getScenarios();
        res.json(scenarios);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get basic scenario definition
router.get('/:scenarioId', (req, res) => {
    try {
        const scenario = scenarioOverlayService.getScenarioDefinition(req.params.scenarioId);
        res.json(scenario);
    } catch (err) {
        res.status(404).json({ error: err.message });
    }
});

// Get rich scenario preview (resolved against DB)
router.get('/:scenarioId/preview', async (req, res) => {
    try {
        const preview = await scenarioOverlayService.getScenarioPreview(req.params.scenarioId);
        res.json(preview);
    } catch (err) {
        res.status(404).json({ error: err.message });
    }
});

// Activate scenario (start pipeline)
router.post('/:scenarioId/activate', async (req, res) => {
    try {
        const { mode } = req.body;
        const pipeline = await pipelineService.startPipeline(req.params.scenarioId, mode || 'SIMULATED');
        res.status(201).json({ message: "Scenario activated", pipeline });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
