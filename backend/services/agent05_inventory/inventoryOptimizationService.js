const rules = require('../../config/inventoryRules');

class InventoryOptimizationService {
  calculateUsableInventory(inventory) {
    if (!inventory) return 0;
    const available = inventory.available_quantity || 0;
    const reserved = inventory.reserved_quantity || 0;
    const quarantined = inventory.quarantined_quantity || 0;
    const expired = inventory.expired_quantity || 0;
    const usable = available - reserved - quarantined - expired;
    return Math.max(0, usable);
  }

  calculateCoverageDays(usable, dailyConsumption) {
    if (!dailyConsumption || dailyConsumption === 0) return null; // UNKNOWN
    return usable / dailyConsumption;
  }

  determineRiskLevel(coverageDays) {
    if (coverageDays === null) return 'UNKNOWN';
    if (coverageDays <= rules.risk_thresholds.CRITICAL) return 'CRITICAL';
    if (coverageDays <= rules.risk_thresholds.AT_RISK) return 'AT_RISK';
    if (coverageDays <= rules.risk_thresholds.WATCH) return 'WATCH';
    return 'SUFFICIENT';
  }

  calculateSourceSurplus(usable, safetyStock, dailyConsumption) {
    const minOperationalBuffer = dailyConsumption * rules.minimum_operational_buffer_days;
    const surplus = usable - safetyStock - minOperationalBuffer;
    return Math.max(0, surplus);
  }

  calculateDestinationShortage(usable, dailyConsumption, priority) {
    const requiredCoverage = rules.default_required_coverage_days[priority] || rules.default_required_coverage_days.NORMAL;
    const targetInventory = dailyConsumption * requiredCoverage;
    const shortage = targetInventory - usable;
    return {
      required_coverage_days: requiredCoverage,
      target_inventory: targetInventory,
      shortage: Math.max(0, shortage)
    };
  }

  scoreCandidate(candidate, requiredTransfer, humanPriority) {
    const weights = humanPriority === 'CRITICAL' ? rules.scoring_weights.CRITICAL_PRIORITY : rules.scoring_weights.DEFAULT;
    let score = 0;
    
    // Shortage Reduction (Proportion of required transfer met)
    const reductionRatio = Math.min(candidate.transfer_quantity / requiredTransfer, 1);
    score += reductionRatio * weights.shortage_reduction;
    
    // Human Priority (Assume base score if we are doing this)
    score += weights.human_priority;
    
    // Safety Stock Protection (Ratio of remaining surplus)
    const postTransferSurplus = candidate.transferable_surplus - candidate.transfer_quantity;
    const safetyScore = postTransferSurplus > 0 ? weights.safety_stock_protection : 0;
    score += safetyScore;
    
    // Recovery Time (Faster is better)
    const timeScore = candidate.transfer_time_hours < 48 ? weights.recovery_time : (weights.recovery_time / 2);
    score += timeScore;
    
    // Expiry Risk (0 if expired/quarantined, full points if healthy)
    const expiryScore = candidate.expiry_status === 'EXPIRY_RISK' ? 0 : weights.expiry_risk;
    score += expiryScore;
    
    // Logistics Risk
    const logScore = candidate.logistics_status === 'HIGH' ? 0 : weights.logistics_risk;
    score += logScore;
    
    return Math.round(score);
  }
}

module.exports = new InventoryOptimizationService();
