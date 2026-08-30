const express = require('express');
const router = express.Router();
const ImpactAnalysis = require('../models/ImpactAnalysis');
const DisruptionEvent = require('../models/DisruptionEvent');
const businessImpactAgent = require('../agents/02_impactAnalysis/businessImpactAgent');

// Trigger Manual Analysis
router.post('/:disruptionEventId', async (req, res) => {
  try {
    const event = await DisruptionEvent.findOne({ event_id: req.params.disruptionEventId });
    if (!event) return res.status(404).json({ error: 'Event not found' });

    // Check if already analyzed
    let existing = await ImpactAnalysis.findOne({ disruption_event_id: event.event_id });
    if (existing) {
      // Overwrite or return existing depending on rules, we will overwrite for demo
      await ImpactAnalysis.deleteOne({ disruption_event_id: event.event_id });
    }

    const impact = await businessImpactAgent.calculateImpact(event);
    if (!impact) return res.status(500).json({ error: 'Impact analysis failed due to missing facility data or internal error.' });

    const newAnalysis = new ImpactAnalysis(impact);
    await newAnalysis.save();

    res.json({ message: 'Analysis Complete', impact: newAnalysis });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Full Summary
router.get('/:disruptionEventId', async (req, res) => {
  try {
    const analysis = await ImpactAnalysis.findOne({ disruption_event_id: req.params.disruptionEventId });
    if (!analysis) return res.status(404).json({ error: 'Analysis not found' });
    res.json(analysis);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Cascading Node Map
router.get('/:disruptionEventId/graph', async (req, res) => {
  try {
    const analysis = await ImpactAnalysis.findOne({ disruption_event_id: req.params.disruptionEventId });
    if (!analysis) return res.status(404).json({ error: 'Analysis not found' });
    
    // Construct a node/edge graph from the cascading arrays
    const nodes = [];
    const edges = [];
    
    // 1. Root Node
    nodes.push({ id: 'EVENT', label: 'Disruption Event', type: 'EVENT' });

    // 2. Suppliers
    analysis.supplier_impacts.forEach(s => {
      nodes.push({ id: s.supplier_id, label: s.name, type: 'SUPPLIER' });
      edges.push({ source: 'EVENT', target: s.supplier_id });
    });

    // 3. Materials
    analysis.material_impacts.forEach(m => {
      nodes.push({ id: m.material_id, label: m.name, type: 'MATERIAL', critical: m.criticality === 'CRITICAL' });
      // Map to supplier (assuming first supplier for simplicity of graph)
      if (analysis.supplier_impacts[0]) {
        edges.push({ source: analysis.supplier_impacts[0].supplier_id, target: m.material_id });
      }
    });

    // 4. Products
    analysis.product_impacts.forEach(p => {
      nodes.push({ id: p.product_id, label: p.name, type: 'PRODUCT', critical: p.criticality === 'CRITICAL' });
      if (analysis.material_impacts[0]) {
        edges.push({ source: analysis.material_impacts[0].material_id, target: p.product_id });
      }
    });

    // 5. Output
    nodes.push({ id: 'IMPACT', label: `Business: ${analysis.business_impact_level} | Human: ${analysis.human_priority}`, type: 'IMPACT' });
    if (analysis.product_impacts[0]) {
      edges.push({ source: analysis.product_impacts[0].product_id, target: 'IMPACT' });
    }

    res.json({ nodes, edges });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Amplifiers
router.get('/:disruptionEventId/amplifiers', async (req, res) => {
  try {
    const analysis = await ImpactAnalysis.findOne({ disruption_event_id: req.params.disruptionEventId });
    if (!analysis) return res.status(404).json({ error: 'Analysis not found' });
    res.json({ amplifiers: analysis.impact_amplifiers });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
