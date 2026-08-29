const express = require('express');
const router = express.Router();
const pipelineService = require('../services/resilichainPipelineService');
const PipelineRun = require('../models/PipelineRun');

// Start the one-click pipeline
router.post('/run', async (req, res) => {
  try {
    const { scenario, mode } = req.body;
    const pipeline = await pipelineService.startPipeline(scenario, mode || 'SIMULATED');
    res.status(201).json(pipeline);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get pipeline status
router.get('/:pipelineId', async (req, res) => {
  try {
    const pipeline = await PipelineRun.findOne({ pipeline_id: req.params.pipelineId });
    if (!pipeline) return res.status(404).json({ error: 'Pipeline not found' });
    res.json(pipeline);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Human actions
router.post('/:pipelineId/approve', async (req, res) => {
  try {
    const pipeline = await pipelineService.approvePipeline(req.params.pipelineId);
    res.json(pipeline);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:pipelineId/reject', async (req, res) => {
  try {
    const pipeline = await pipelineService.rejectPipeline(req.params.pipelineId);
    res.json(pipeline);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
