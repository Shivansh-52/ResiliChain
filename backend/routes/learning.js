const express = require('express');
const router = express.Router();
const RecoveryOutcome = require('../models/RecoveryOutcome');
const LearningSignal = require('../models/LearningSignal');
const ImprovementProposal = require('../models/ImprovementProposal');
const RootCauseAnalysis = require('../models/RootCauseAnalysis');
const learningAgent = require('../agents/learning/learningAgent');
const backtestService = require('../services/backtestService');
const rollbackService = require('../services/rollbackService');

router.post('/outcomes', async (req, res) => {
  try {
    const outcome = new RecoveryOutcome(req.body);
    await outcome.save();
    res.status(201).json(outcome);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/analyze/:outcomeId', async (req, res) => {
  try {
    const result = await learningAgent.processOutcome(req.params.outcomeId);
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/signals', async (req, res) => {
  try {
    const signals = await LearningSignal.find().sort('-updated_at');
    res.json(signals);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/proposals', async (req, res) => {
  try {
    const proposals = await ImprovementProposal.find().sort('-updated_at');
    res.json(proposals);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/proposals/:id/backtest', async (req, res) => {
  try {
    const result = await backtestService.runBacktest(req.params.id);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/proposals/:id/approve', async (req, res) => {
  try {
    const proposal = await ImprovementProposal.findOne({ proposal_id: req.params.id });
    if (!proposal) return res.status(404).json({ error: 'Not found' });
    
    if (proposal.safety_regression === 'SAFETY_REGRESSION_DETECTED') {
       return res.status(400).json({ error: 'Cannot approve proposal with safety regression' });
    }
    
    proposal.governance_status = 'APPROVED';
    proposal.approved_at = Date.now();
    await proposal.save();
    res.json(proposal);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/proposals/:id/rollback', async (req, res) => {
  try {
    const result = await rollbackService.executeRollback(req.params.id);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
