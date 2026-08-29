const ImprovementProposal = require('../models/ImprovementProposal');

class RollbackService {
  async executeRollback(proposalId) {
    const proposal = await ImprovementProposal.findOne({ proposal_id: proposalId });
    if (!proposal) throw new Error('Proposal not found');

    if (proposal.governance_status !== 'APPROVED') {
      throw new Error('Can only rollback approved configurations.');
    }

    // In a real implementation this would revert the active Config document to proposal.rollback_version.
    // For this demonstration, we just update the proposal state to signify rollback.
    proposal.governance_status = 'REJECTED'; // Logically it's rolled back, so it's no longer the active approved state.
    proposal.reason += ' [ROLLED BACK]';
    await proposal.save();

    return { status: 'ROLLBACK_EXECUTED', restored_version: proposal.rollback_version };
  }
}

module.exports = new RollbackService();
