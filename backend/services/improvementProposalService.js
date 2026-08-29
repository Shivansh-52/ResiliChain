
const ImprovementProposal = require('../models/ImprovementProposal');

class ImprovementProposalService {
  async createProposal(rca, signal) {
    const proposal = new ImprovementProposal({
      proposal_id: `PROP-${Date.now()}`,
      learning_signal_id: signal.learning_signal_id,
      proposal_type: 'ROUTE_RISK_PARAMETER_UPDATE', // Mapped from RCA in production
      target_component: 'Agent 5',
      current_configuration: { congestion_factor: 1.0 },
      proposed_configuration: { congestion_factor: 1.2 },
      reason: rca.level_4_potential_corrective_action,
      supporting_evidence: [rca.root_cause_id, signal.learning_signal_id],
      expected_improvement: 'Reduction in transit time underestimation by 15%',
      risk: 'LOW',
      validation_status: 'DRAFT',
      governance_status: 'PENDING_GOVERNANCE',
      version: 'v1.5',
      rollback_version: 'v1.4'
    });
    
    await proposal.save();
    return proposal;
  }
}

module.exports = new ImprovementProposalService();
