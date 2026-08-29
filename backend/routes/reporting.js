const express = require('express');
const router = express.Router();
const reportGeneratorService = require('../services/reporting/reportGeneratorService');
const ExecutiveReport = require('../models/ExecutiveReport');

// Generate an end-to-end report for a disruption
router.post('/:disruptionEventId/generate', async (req, res) => {
  try {
    const report = await reportGeneratorService.generateEndToEndReport(req.params.disruptionEventId);
    res.status(201).json(report);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/dashboard', async (req, res) => {
    // Mocking the dashboard KPIs
    res.json({
        active_disruptions: 3,
        potentially_exposed_facilities: 12,
        critical_human_priority_events: 1,
        pending_human_decisions: 2,
        guardian_validations: 18,
        recovery_outcomes: 45,
        learning_signals: 8,
        improvement_proposals: 2,
        model_drift: 1
    });
});

router.get('/:disruptionEventId', async (req, res) => {
  try {
    const report = await ExecutiveReport.findOne({ disruption_event_id: req.params.disruptionEventId }).sort('-generated_at');
    if (!report) return res.status(404).json({ error: 'Report not found' });
    res.json(report);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Stubs for individual granular endpoints as requested
router.get('/:disruptionEventId/executive', async (req, res) => res.json({ message: "Executive summary endpoint" }));
router.get('/:disruptionEventId/timeline', async (req, res) => res.json({ message: "Timeline endpoint" }));
router.get('/:disruptionEventId/explainability', async (req, res) => res.json({ message: "Explainability endpoint" }));
router.get('/:disruptionEventId/audit', async (req, res) => res.json({ message: "Audit endpoint" }));
router.get('/:disruptionEventId/learning', async (req, res) => res.json({ message: "Learning endpoint" }));
router.get('/:disruptionEventId/provenance', async (req, res) => res.json({ message: "Provenance endpoint" }));

router.get('/:disruptionEventId/pdf', async (req, res) => {
  // In reality, triggers a PDF generation library like pdfmake or puppeteer.
  res.json({ status: "SUCCESS", download_url: "/downloads/report.pdf", message: "PDF generation complete" });
});

router.get('/:disruptionEventId/json', async (req, res) => {
  try {
    const report = await ExecutiveReport.findOne({ disruption_event_id: req.params.disruptionEventId }).sort('-generated_at');
    res.header("Content-Type", 'application/json');
    res.send(JSON.stringify(report, null, 2));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
