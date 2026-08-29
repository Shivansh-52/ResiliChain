const rules = require('../../config/impactRules').inventory;

class InventoryRiskService {
  calculateRisk(available, reserved, daily_consumption) {
    if (daily_consumption <= 0) return { usable: available - reserved, coverage_days: 999, gap: 0, status: 'SUFFICIENT' };
    
    const usable = available - reserved;
    const coverage = usable / daily_consumption;
    const req = rules.required_coverage_days;
    const gap = req - coverage;
    
    let status = 'SUFFICIENT';
    if (rules.thresholds.CRITICAL(coverage, req)) status = 'CRITICAL';
    else if (rules.thresholds.AT_RISK(coverage, req)) status = 'AT_RISK';
    else if (rules.thresholds.WATCH(coverage, req)) status = 'WATCH';

    return {
      usable_inventory: usable,
      inventory_coverage_days: coverage,
      required_coverage_days: req,
      coverage_gap_days: gap,
      status: status
    };
  }
}

module.exports = new InventoryRiskService();
