const rules = require('../../config/impactRules').human_weights;
const thresholds = require('../../config/impactRules').human_priority_thresholds;

class HumanPriorityService {
  calculatePriority(product, demand, inventoryStatus, coldChainRisk) {
    let score = 0;
    
    // Product Criticality
    score += rules.product_criticality[product.criticality] || 0;
    
    // Demand
    if (demand) {
      score += rules.demand_priority[demand.priority] || 0;
    }
    
    // Inventory
    score += rules.inventory_risk[inventoryStatus] || 0;
    
    // Cold Chain
    if (coldChainRisk && coldChainRisk.has_risk) {
      score += rules.cold_chain_risk.POTENTIAL_EXPIRY_RISK;
    }
    
    // Classify
    if (score >= thresholds.CRITICAL) return 'CRITICAL';
    if (score >= thresholds.HIGH) return 'HIGH';
    if (score >= thresholds.MEDIUM) return 'MEDIUM';
    return 'LOW';
  }
}

module.exports = new HumanPriorityService();
