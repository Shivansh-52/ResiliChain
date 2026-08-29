
const RootCauseAnalysis = require('../models/RootCauseAnalysis');
const improvementProposalService = require('./improvementProposalService');

class RootCauseService {
  async analyzeSignal(signal, outcome) {
    // Only analyze repeated patterns or critical signals
    if (signal.frequency === 'SINGLE_OBSERVATION') return null;
    
    // Check if root cause analysis already underway
    let rca = await RootCauseAnalysis.findOne({ evidence: signal.learning_signal_id });
    if (rca) return rca;

    // Hardcoded logic representing the evidence-based inference engine
    // In production, this would correlate with actual weather/congestion APIs
    
    let level2 = 'Unknown';
    let level3 = 'Unknown';
    let level4 = 'Unknown';
    let errorType = 'UNKNOWN';

    if (signal.signal_type.includes('TRANSIT_UNDERESTIMATION')) {
      errorType = 'TIMING_ERROR';
      level2 = 'Airport congestion or weather delay';
      level3 = 'Transit model missing congestion adjustment';
      level4 = 'Update transit-risk parameter for this region';
    } else if (signal.signal_type.includes('COLD_CHAIN')) {
      errorType = 'COLD_CHAIN_ERROR';
      level2 = 'Transport lacked required cold chain capabilities';
      level3 = 'Agent 5 logistics validation missing constraint';
      level4 = 'Enforce cold-chain constraint weighting';
    }

    rca = new RootCauseAnalysis({
      root_cause_id: `RCA-${Date.now()}`,
      outcome_id: outcome.outcome_id,
      error_type: errorType,
      level_1_observed_error: signal.signal_type,
      level_2_immediate_cause: level2,
      level_3_system_cause: level3,
      level_4_potential_corrective_action: level4,
      confidence: 0.85,
      evidence: [signal.learning_signal_id, outcome.outcome_id],
      severity: signal.severity,
      status: 'ANALYZED'
    });

    await rca.save();

    // Generate Proposal
    if (level4 !== 'Unknown') {
      await improvementProposalService.createProposal(rca, signal);
      signal.status = 'PROPOSAL_CREATED';
      await signal.save();
    }

    return rca;
  }
}

module.exports = new RootCauseService();
