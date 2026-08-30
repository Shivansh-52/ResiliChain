const express = require('express');
const router = express.Router();
const pipelineService = require('../services/resilichainPipelineService');
const PipelineRun = require('../models/PipelineRun');
const DisruptionEvent = require('../models/DisruptionEvent');
const ImpactAnalysis = require('../models/ImpactAnalysis');
const SupplierAnalysis = require('../models/SupplierAnalysis');
const LogisticsAnalysis = require('../models/LogisticsAnalysis');
const InventoryOptimization = require('../models/InventoryOptimization');
const ProductionAnalysis = require('../models/ProductionAnalysis');
const GuardianValidation = require('../models/GuardianValidation');
const RecoveryOutcome = require('../models/RecoveryOutcome');
const LearningSignal = require('../models/LearningSignal');
const ExecutiveReport = require('../models/ExecutiveReport');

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

// Get pipeline context (Full tree)
router.get('/:pipelineId/context', async (req, res) => {
  try {
    const pipeline = await PipelineRun.findOne({ pipeline_id: req.params.pipelineId });
    if (!pipeline) return res.status(404).json({ error: 'Pipeline not found' });
    
    // Fetch all available context based on pipeline IDs
    const context = {
      pipeline,
      disruption: pipeline.disruption_event_id ? await DisruptionEvent.findOne({ event_id: pipeline.disruption_event_id }) : null,
      impact: pipeline.impact_analysis_id ? await ImpactAnalysis.findOne({ impact_id: pipeline.impact_analysis_id }) : null,
      supplier: pipeline.supplier_analysis_id ? await SupplierAnalysis.findOne({ analysis_id: pipeline.supplier_analysis_id }) : null,
      logistics: pipeline.logistics_analysis_id ? await LogisticsAnalysis.findOne({ logistics_analysis_id: pipeline.logistics_analysis_id }) : null,
      inventory: pipeline.inventory_optimization_id ? await InventoryOptimization.findOne({ inventory_analysis_id: pipeline.inventory_optimization_id }) : null,
      production: pipeline.production_analysis_id ? await ProductionAnalysis.findOne({ analysis_id: pipeline.production_analysis_id }) : null,
      guardian: pipeline.guardian_validation_id ? await GuardianValidation.findOne({ guardian_validation_id: pipeline.guardian_validation_id }) : null,
      outcome: pipeline.outcome_id ? await RecoveryOutcome.findOne({ outcome_id: pipeline.outcome_id }) : null,
      learning: pipeline.learning_signal_id ? await LearningSignal.findOne({ learning_signal_id: pipeline.learning_signal_id }) : null,
      report: pipeline.executive_report_id ? await ExecutiveReport.findOne({ report_id: pipeline.executive_report_id }) : null
    };

    res.json(context);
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
