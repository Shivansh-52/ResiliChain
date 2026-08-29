const ImprovementProposal = require('../models/ImprovementProposal');

class BacktestService {
  async runBacktest(proposalId) {
    const proposal = await ImprovementProposal.findOne({ proposal_id: proposalId });
    if (!proposal) throw new Error('Proposal not found');

    // Simulate backtest execution
    proposal.backtest_result = {
      accuracy_improvement: '+15%',
      false_positives: 0,
      false_negatives: -2
    };

    // Simulate safety regression check (crucial constraint)
    // In a real system, this evaluates cold-chain violations on historical data
    if (proposal.proposed_configuration?.congestion_factor > 2.0) {
      proposal.safety_regression = 'SAFETY_REGRESSION_DETECTED';
      proposal.governance_status = 'BLOCKED_PENDING_REVIEW';
      proposal.validation_status = 'FAILED_VALIDATION';
    } else {
      proposal.safety_regression = 'NONE_DETECTED';
      proposal.validation_status = 'BACKTESTED';
    }

    await proposal.save();
    return proposal;
  }
}

module.exports = new BacktestService();
