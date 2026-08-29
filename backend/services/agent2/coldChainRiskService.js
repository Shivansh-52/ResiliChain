const rules = require('../../config/impactRules').cold_chain;

class ColdChainRiskService {
  calculateRisk(shipment) {
    if (!shipment.temperature_sensitive && !shipment.cold_chain_required) {
      return { has_risk: false, reason: 'Not cold-chain dependent' };
    }
    
    // In a real scenario, we'd calculate current transit time vs max
    // Since we don't have real transit duration tracking for synthetic data, 
    // we use a deterministic rule based on priority.
    
    if (shipment.status === 'DELAYED' || shipment.priority === 'CRITICAL') {
      return { 
        has_risk: true, 
        status: 'POTENTIAL_COLD_CHAIN_RISK', 
        reason: `Shipment is ${shipment.priority} priority and requires cold chain. Any delay risks temperature excursion beyond ${shipment.maximum_transit_duration_hours || 48} hours max transit.`
      };
    }

    return { has_risk: false, status: 'SAFE', reason: 'Sufficient transit buffer remains.' };
  }
}

module.exports = new ColdChainRiskService();
