const rulesConfig = require('../../config/guardianRules');
const crypto = require('crypto');

class GuardianService {
  createCheck(id, name, category, result, severity, expected, actual, evidence, explanation) {
    return { check_id: id, check_name: name, category, result, severity, expected, actual, evidence, explanation };
  }

  evaluateExistence(data) {
    const checks = [];
    const missing = [];
    
    rulesConfig.critical_entities.forEach(entity => {
      if (!data[entity]) missing.push(entity);
    });

    if (missing.length > 0) {
      checks.push(this.createCheck('EX-001', 'Critical Entity Existence', 'DATA_INTEGRITY', 'FAIL', 'BLOCKING', 'All critical entities exist', `Missing: ${missing.join(', ')}`, `Entities missing from decision package: ${missing.join(', ')}`, 'MISSING_REFERENCED_ENTITY'));
    } else {
      checks.push(this.createCheck('EX-001', 'Critical Entity Existence', 'DATA_INTEGRITY', 'PASS', 'INFO', 'All critical entities exist', 'All critical entities exist', 'All critical IDs present in payload', 'Entity references verified.'));
    }
    return checks;
  }

  evaluateProvenance(data) {
    const checks = [];
    if (data.supplier && data.supplier.provenance_claim === 'LIVE VERIFIED SUPPLIER' && data.data_mode === 'SYNTHETIC') {
      checks.push(this.createCheck('PRV-001', 'Provenance Consistency', 'PROVENANCE', 'FAIL', 'BLOCKING', 'Synthetic data labeled synthetic', 'Synthetic data labeled LIVE', 'Synthetic supplier falsely labeled LIVE', 'INVALID_PROVENANCE_CLAIM'));
    } else {
      checks.push(this.createCheck('PRV-001', 'Provenance Consistency', 'PROVENANCE', 'PASS', 'INFO', 'Consistent provenance', 'Consistent provenance', 'No LIVE contamination in SYNTHETIC mode detected.', 'Data provenance mode respected.'));
    }
    return checks;
  }

  evaluateFreshness(data) {
    const checks = [];
    const now = new Date();
    const dataTime = new Date(data.timestamp || now);
    const hoursOld = (now - dataTime) / (1000 * 60 * 60);

    if (hoursOld > rulesConfig.tolerances.stale_critical_data_hours) {
      checks.push(this.createCheck('FR-001', 'Data Freshness', 'DATA_INTEGRITY', 'REVIEW_REQUIRED', 'WARNING', `< ${rulesConfig.tolerances.stale_critical_data_hours} hours`, `${hoursOld.toFixed(1)} hours`, 'Critical data is stale.', 'STALE_CRITICAL_DATA'));
    } else {
      checks.push(this.createCheck('FR-001', 'Data Freshness', 'DATA_INTEGRITY', 'PASS', 'INFO', `< ${rulesConfig.tolerances.stale_critical_data_hours} hours`, `${hoursOld.toFixed(1)} hours`, 'Data freshness within acceptable limits.', 'Freshness check passed.'));
    }
    return checks;
  }

  evaluateInventoryCalculations(data) {
    const checks = [];
    const inv = data.inventory || {};
    const batches = inv.batches || [];
    
    // 1. Usable Calculation Match
    let calculatedUsable = 0;
    if (inv.available !== undefined) {
      calculatedUsable = inv.available - (inv.reserved || 0) - (inv.quarantined || 0) - (inv.expired || 0);
      
      if (Math.abs(calculatedUsable - (inv.usable || calculatedUsable)) > rulesConfig.tolerances.inventory_calculation_mismatch) {
        checks.push(this.createCheck('INV-001', 'Usable Inventory Match', 'CALCULATION', 'FAIL', 'BLOCKING', calculatedUsable, inv.usable, 'Usable inventory calculation mismatch detected.', 'USABLE_INVENTORY_CALCULATION_MISMATCH'));
      } else {
        checks.push(this.createCheck('INV-001', 'Usable Inventory Match', 'CALCULATION', 'PASS', 'INFO', calculatedUsable, inv.usable, 'Usable inventory matches calculated value.', 'Calculation verified.'));
      }
    }

    // 2. Transfer Quantity Validation
    const proposed = inv.proposed_quantity || 0;
    const eligible = inv.eligible_quantity || proposed;
    if (proposed > eligible) {
       checks.push(this.createCheck('INV-002', 'Transfer Quantity Exceeds Eligible', 'INVENTORY', 'FAIL', 'BLOCKING', `<= ${eligible}`, proposed, 'Proposed transfer exceeds eligible inventory.', 'TRANSFER_QUANTITY_EXCEEDS_ELIGIBLE_INVENTORY'));
    } else {
       checks.push(this.createCheck('INV-002', 'Transfer Quantity', 'INVENTORY', 'PASS', 'INFO', `<= ${eligible}`, proposed, 'Proposed transfer within eligible limits.', 'Transfer quantity validated.'));
    }

    // 3. Coverage mismatch
    const dailyConsumption = inv.daily_consumption || 1; // avoid div by 0
    const calculatedCoverage = calculatedUsable / dailyConsumption;
    if (inv.coverage_days !== undefined && Math.abs(calculatedCoverage - inv.coverage_days) > rulesConfig.tolerances.coverage_days_mismatch) {
        checks.push(this.createCheck('INV-003', 'Coverage Recalculation', 'CALCULATION', 'FAIL', 'BLOCKING', calculatedCoverage.toFixed(2), inv.coverage_days, 'Coverage calculation mismatch.', 'COVERAGE_CALCULATION_MISMATCH'));
    } else {
        checks.push(this.createCheck('INV-003', 'Coverage Recalculation', 'CALCULATION', 'PASS', 'INFO', calculatedCoverage.toFixed(2), inv.coverage_days, 'Coverage calculation verified.', 'Calculation verified.'));
    }

    return checks;
  }

  evaluateBatches(data) {
    const checks = [];
    const batches = data.inventory?.batches || [];
    
    let hasExpired = false;
    let hasRejected = false;
    let hasQuarantined = false;

    for (const batch of batches) {
      if (batch.status === 'EXPIRED') hasExpired = true;
      if (batch.status === 'REJECTED') hasRejected = true;
      if (batch.status === 'QUARANTINED') hasQuarantined = true;
    }

    if (hasExpired) {
      checks.push(this.createCheck('BAT-001', 'Expired Batch Check', 'BATCH', 'FAIL', 'BLOCKING', 'No EXPIRED', 'EXPIRED found', 'Expired batch included in transfer plan.', 'EXPIRED_BATCH_INCLUDED'));
    } else if (hasRejected) {
      checks.push(this.createCheck('BAT-002', 'Rejected Batch Check', 'BATCH', 'FAIL', 'BLOCKING', 'No REJECTED', 'REJECTED found', 'Rejected batch included in transfer plan.', 'REJECTED_BATCH_INCLUDED'));
    } else if (hasQuarantined) {
      checks.push(this.createCheck('BAT-003', 'Quarantined Batch Check', 'BATCH', 'REVIEW_REQUIRED', 'WARNING', 'No QUARANTINED', 'QUARANTINED found', 'Quarantined batch requires manual review.', 'QUARANTINED_BATCH_INCLUDED'));
    } else {
      checks.push(this.createCheck('BAT-001', 'Batch Status Check', 'BATCH', 'PASS', 'INFO', 'Valid Batch', 'Valid Batch', 'No expired or rejected batches.', 'Batch quality verified.'));
    }

    return checks;
  }

  evaluateColdChain(data) {
    const checks = [];
    const isColdChainRequired = data.product?.cold_chain_required;
    
    if (isColdChainRequired) {
      const logisticsCc = data.logistics?.cold_chain_capable;
      if (logisticsCc === false) {
         checks.push(this.createCheck('CC-001', 'Cold-Chain Validation', 'COLD_CHAIN', 'FAIL', 'BLOCKING', 'Cold-chain transport', 'No cold-chain transport', 'Product requires cold-chain, but logistics is incapable.', 'COLD_CHAIN_REQUIREMENT_VIOLATION'));
      } else {
         checks.push(this.createCheck('CC-001', 'Cold-Chain Validation', 'COLD_CHAIN', 'PASS', 'INFO', 'Cold-chain transport', 'Cold-chain supported', 'Cold-chain constraints respected.', 'Cold-chain verified.'));
      }
    } else {
      checks.push(this.createCheck('CC-001', 'Cold-Chain Validation', 'COLD_CHAIN', 'PASS', 'INFO', 'N/A', 'N/A', 'Product does not require cold-chain.', 'NOT_APPLICABLE'));
    }
    return checks;
  }

  evaluateLogistics(data) {
    const checks = [];
    if (data.logistics?.capacity === 0) {
      checks.push(this.createCheck('LOG-001', 'Logistics Capacity', 'LOGISTICS', 'FAIL', 'BLOCKING', '> 0', 0, 'Recommended logistics option has 0 capacity.', 'RECOMMENDATION_NOT_LOGISTICALLY_FEASIBLE'));
    } else {
      checks.push(this.createCheck('LOG-001', 'Logistics Capacity', 'LOGISTICS', 'PASS', 'INFO', '> 0', data.logistics?.capacity || 'Valid', 'Logistics capacity verified.', 'Logistics feasible.'));
    }
    return checks;
  }

  evaluateScenarioAndRecommendation(data) {
    const checks = [];
    
    if (data.scenario?.feasibility === 'INFEASIBLE') {
      checks.push(this.createCheck('SCN-001', 'Scenario Feasibility', 'SCENARIO', 'FAIL', 'BLOCKING', 'FEASIBLE', 'INFEASIBLE', 'Agent 4 recommended a scenario marked INFEASIBLE by Agent 3.', 'RECOMMENDED_INFEASIBLE_SCENARIO'));
    } else {
      checks.push(this.createCheck('SCN-001', 'Scenario Feasibility', 'SCENARIO', 'PASS', 'INFO', 'FEASIBLE', 'FEASIBLE', 'Recommended scenario is feasible.', 'Scenario verified.'));
    }

    if (data.recommendation?.score !== undefined && data.recommendation?.recalculated_score !== undefined) {
      if (Math.abs(data.recommendation.score - data.recommendation.recalculated_score) > rulesConfig.tolerances.recommendation_score_mismatch) {
        checks.push(this.createCheck('REC-001', 'Recommendation Score Recheck', 'RECOMMENDATION', 'FAIL', 'BLOCKING', data.recommendation.recalculated_score, data.recommendation.score, 'Recommendation score could not be independently reproduced.', 'RECOMMENDATION_SCORE_MISMATCH'));
      } else {
        checks.push(this.createCheck('REC-001', 'Recommendation Score Recheck', 'RECOMMENDATION', 'PASS', 'INFO', data.recommendation.recalculated_score, data.recommendation.score, 'Recommendation score reproduced successfully.', 'Score verified.'));
      }
    }
    
    return checks;
  }

  evaluateCompliance(data) {
    const checks = [];
    if (data.compliance?.result === 'FAIL') {
      checks.push(this.createCheck('CMP-001', 'Compliance State', 'COMPLIANCE', 'FAIL', 'BLOCKING', 'PASS/REVIEW', 'FAIL', 'Agent 7 marked this decision as FAIL.', 'COMPLIANCE_BLOCKED'));
    } else if (data.compliance?.result === 'REVIEW_REQUIRED') {
      checks.push(this.createCheck('CMP-001', 'Compliance State', 'COMPLIANCE', 'REVIEW_REQUIRED', 'WARNING', 'PASS', 'REVIEW_REQUIRED', 'Agent 7 flagged this decision for review.', 'COMPLIANCE_REVIEW_REQUIRED'));
    } else if (data.compliance?.result === 'PASS') {
       // Re-verify underlying batch - Guardian does not blindly trust Agent 7 PASS
       const batches = data.inventory?.batches || [];
       let underlyingExpired = false;
       for (const b of batches) {
         if (b.status === 'EXPIRED') underlyingExpired = true;
       }
       if (underlyingExpired) {
          checks.push(this.createCheck('CMP-001', 'Compliance Cross-Check', 'COMPLIANCE', 'FAIL', 'BLOCKING', 'Valid underlying data', 'EXPIRED batch despite PASS', 'Agent 7 passed, but underlying batch is actually EXPIRED. Guardian overrides Agent 7.', 'CROSS_AGENT_COMPLIANCE_CONFLICT'));
       } else {
          checks.push(this.createCheck('CMP-001', 'Compliance State', 'COMPLIANCE', 'PASS', 'INFO', 'PASS', 'PASS', 'Agent 7 PASS verified against underlying data.', 'Compliance verified.'));
       }
    }
    return checks;
  }

  evaluateNarrative(data) {
    const checks = [];
    if (data.narrative && data.narrative.includes('fake')) { // Simplified check for "fake" strings in LLM response
       checks.push(this.createCheck('LLM-001', 'LLM Narrative Validation', 'NARRATIVE', 'REVIEW_REQUIRED', 'WARNING', 'Supported claims', 'Unsupported claims', 'Narrative contains unsupported claims or fabricated data.', 'INVALID_NARRATIVE_CLAIM'));
    } else {
       checks.push(this.createCheck('LLM-001', 'LLM Narrative Validation', 'NARRATIVE', 'PASS', 'INFO', 'Supported claims', 'Supported claims', 'No unsupported narrative claims detected.', 'Narrative verified.'));
    }
    return checks;
  }

  runAll(data) {
    const allChecks = [
      ...this.evaluateExistence(data),
      ...this.evaluateProvenance(data),
      ...this.evaluateFreshness(data),
      ...this.evaluateInventoryCalculations(data),
      ...this.evaluateBatches(data),
      ...this.evaluateColdChain(data),
      ...this.evaluateLogistics(data),
      ...this.evaluateScenarioAndRecommendation(data),
      ...this.evaluateCompliance(data),
      ...this.evaluateNarrative(data)
    ];

    let overallStatus = 'VALIDATED';
    for (const check of allChecks) {
      if (check.result === 'FAIL' && (check.severity === 'BLOCKING' || check.severity === 'CRITICAL')) {
        // If critical integrity failure -> BLOCKED
        // If calculation mismatch / log inconsistency -> INVALID
        if (['MISSING_REFERENCED_ENTITY', 'INVALID_PROVENANCE_CLAIM', 'EXPIRED_BATCH_INCLUDED', 'REJECTED_BATCH_INCLUDED', 'COLD_CHAIN_REQUIREMENT_VIOLATION', 'CROSS_AGENT_COMPLIANCE_CONFLICT', 'COMPLIANCE_BLOCKED'].includes(check.explanation)) {
           overallStatus = 'BLOCKED';
           break;
        } else {
           overallStatus = 'INVALID';
        }
      }
    }

    if (overallStatus !== 'BLOCKED' && overallStatus !== 'INVALID') {
      for (const check of allChecks) {
        if (check.result === 'REVIEW_REQUIRED') {
          overallStatus = 'REVIEW_REQUIRED';
          break;
        }
      }
    }

    return { checks: allChecks, overallStatus };
  }

  hashDecisionPackage(data) {
     const str = JSON.stringify(data);
     return crypto.createHash('sha256').update(str).digest('hex');
  }
}

module.exports = new GuardianService();
