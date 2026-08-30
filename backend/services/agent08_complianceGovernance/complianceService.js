const rulesConfig = require('../../config/complianceRules');

class ComplianceService {
  evaluateSupplier(data, rule) {
    if (!rule.enabled) return { rule_id: rule.rule_id, rule_name: rule.rule_name, result: 'NOT_APPLICABLE', severity: 'NON_BLOCKING' };
    
    // Check if supplier is explicit in data, or if this is just an inventory transfer with no new supplier
    if (!data.supplier_id) {
        // Just inventory transfer, supplier might not be relevant for Agent 6 handoffs
        return { rule_id: rule.rule_id, rule_name: rule.rule_name, result: 'PASS', severity: rule.severity, evidence: 'Internal inventory transfer, no external supplier involved.' };
    }

    if (!data.supplier_eligible) {
      return { rule_id: rule.rule_id, rule_name: rule.rule_name, result: 'REVIEW_REQUIRED', severity: rule.severity, evidence: `Supplier ${data.supplier_id} missing configured eligibility evidence.` };
    }

    return { rule_id: rule.rule_id, rule_name: rule.rule_name, result: 'PASS', severity: rule.severity, evidence: `Supplier ${data.supplier_id} enterprise-configured eligible.` };
  }

  evaluateFacility(data, rule) {
    if (!rule.enabled) return { rule_id: rule.rule_id, rule_name: rule.rule_name, result: 'NOT_APPLICABLE', severity: 'NON_BLOCKING' };
    
    if (!data.source_facility || !data.destination_facility) {
      return { rule_id: rule.rule_id, rule_name: rule.rule_name, result: 'REVIEW_REQUIRED', severity: rule.severity, evidence: 'Missing facility authorization data.' };
    }
    
    return { rule_id: rule.rule_id, rule_name: rule.rule_name, result: 'PASS', severity: rule.severity, evidence: `Facilities ${data.source_facility.facility_id} and ${data.destination_facility.facility_id} are active.` };
  }

  evaluateBatches(data, rules) {
    const results = [];
    
    const expiredRule = rules.find(r => r.rule_id === 'BATCH-001');
    const rejectedRule = rules.find(r => r.rule_id === 'BATCH-002');
    const quarantinedRule = rules.find(r => r.rule_id === 'BATCH-003');

    let hasExpired = false;
    let hasRejected = false;
    let hasQuarantined = false;

    if (data.batches && data.batches.length > 0) {
      for (const batch of data.batches) {
        if (batch.status === 'EXPIRED') hasExpired = true;
        if (batch.status === 'REJECTED') hasRejected = true;
        if (batch.status === 'QUARANTINED') hasQuarantined = true;
      }
    }

    if (expiredRule && expiredRule.enabled) {
      results.push({
        rule_id: expiredRule.rule_id, rule_name: expiredRule.rule_name,
        result: hasExpired ? 'FAIL' : 'PASS',
        severity: expiredRule.severity,
        evidence: hasExpired ? 'Expired batches found in proposal.' : 'No expired batches.',
        explanation: expiredRule.description
      });
    }

    if (rejectedRule && rejectedRule.enabled) {
      results.push({
        rule_id: rejectedRule.rule_id, rule_name: rejectedRule.rule_name,
        result: hasRejected ? 'FAIL' : 'PASS',
        severity: rejectedRule.severity,
        evidence: hasRejected ? 'Rejected batches found in proposal.' : 'No rejected batches.',
        explanation: rejectedRule.description
      });
    }

    if (quarantinedRule && quarantinedRule.enabled) {
      results.push({
        rule_id: quarantinedRule.rule_id, rule_name: quarantinedRule.rule_name,
        result: hasQuarantined ? 'REVIEW_REQUIRED' : 'PASS',
        severity: quarantinedRule.severity,
        evidence: hasQuarantined ? 'Quarantined batches found. Requires review.' : 'No quarantined batches.',
        explanation: quarantinedRule.description
      });
    }

    return results;
  }

  evaluateColdChain(data, rule) {
    if (!rule.enabled) return { rule_id: rule.rule_id, rule_name: rule.rule_name, result: 'NOT_APPLICABLE', severity: 'NON_BLOCKING' };
    
    const isColdChainRequired = data.product?.temperature_requirement || data.product?.cold_chain_required;
    
    if (isColdChainRequired) {
      // Check Source, Transport, and Dest
      const sourceValid = data.source_facility?.cold_chain_capable;
      const transportValid = data.logistics?.cold_chain_capable;
      const destValid = data.destination_facility?.cold_chain_capable;

      if (sourceValid === undefined || transportValid === undefined || destValid === undefined) {
        return { rule_id: rule.rule_id, rule_name: rule.rule_name, result: 'REVIEW_REQUIRED', severity: rule.severity, evidence: 'Missing cold-chain capability data across chain of custody.', explanation: rule.description };
      }

      if (!sourceValid || !transportValid || !destValid) {
        return { rule_id: rule.rule_id, rule_name: rule.rule_name, result: 'FAIL', severity: rule.severity, evidence: 'Cold-chain chain of custody broken.', explanation: rule.description };
      }

      return { rule_id: rule.rule_id, rule_name: rule.rule_name, result: 'PASS', severity: rule.severity, evidence: 'Cold-chain integrity verified from source to destination.', explanation: rule.description };
    }

    return { rule_id: rule.rule_id, rule_name: rule.rule_name, result: 'PASS', severity: rule.severity, evidence: 'Product does not require cold-chain.', explanation: rule.description };
  }

  evaluateQuantityConsistency(data, rule) {
    if (!rule.enabled) return { rule_id: rule.rule_id, rule_name: rule.rule_name, result: 'NOT_APPLICABLE', severity: 'NON_BLOCKING' };
    
    const proposed = data.proposed_quantity || 0;
    const eligibleBatchQty = data.eligible_batch_quantity || proposed;

    if (proposed > eligibleBatchQty) {
      return { rule_id: rule.rule_id, rule_name: rule.rule_name, result: 'FAIL', severity: rule.severity, evidence: `Proposed quantity (${proposed}) exceeds eligible batch quantity (${eligibleBatchQty}).`, explanation: rule.description };
    }
    
    return { rule_id: rule.rule_id, rule_name: rule.rule_name, result: 'PASS', severity: rule.severity, evidence: 'Quantity is consistent with eligible inventory.', explanation: rule.description };
  }

  evaluateCrossAgentConsistency(data, rule) {
    if (!rule.enabled) return { rule_id: rule.rule_id, rule_name: rule.rule_name, result: 'NOT_APPLICABLE', severity: 'NON_BLOCKING' };
    
    if (data.logistics?.feasibility === 'INFEASIBLE') {
      return { rule_id: rule.rule_id, rule_name: rule.rule_name, result: 'FAIL', severity: rule.severity, evidence: 'Agent 5 indicates logistics are infeasible.', explanation: rule.description };
    }

    if (data.inventory?.agent4_alignment === 'CONFLICTS_WITH_RECOMMENDATION') {
      return { rule_id: rule.rule_id, rule_name: rule.rule_name, result: 'REVIEW_REQUIRED', severity: 'REVIEW', evidence: 'Inventory plan conflicts with Agent 4 recommendation.', explanation: rule.description };
    }

    return { rule_id: rule.rule_id, rule_name: rule.rule_name, result: 'PASS', severity: rule.severity, evidence: 'All upstream agents aligned.', explanation: rule.description };
  }

  evaluateJurisdiction(data, rule) {
    if (!rule.enabled) return { rule_id: rule.rule_id, rule_name: rule.rule_name, result: 'NOT_APPLICABLE', severity: 'NON_BLOCKING' };
    
    if (data.is_cross_border && !data.regulatory_evidence_provided) {
      return { rule_id: rule.rule_id, rule_name: rule.rule_name, result: 'REVIEW_REQUIRED', severity: rule.severity, evidence: 'Cross-border scenario lacks authoritative regulatory evidence (EXTERNAL_REGULATORY_VERIFICATION_REQUIRED).', explanation: rule.description };
    }
    
    return { rule_id: rule.rule_id, rule_name: rule.rule_name, result: 'PASS', severity: rule.severity, evidence: 'Jurisdictional constraints satisfied or not applicable.', explanation: rule.description };
  }

  evaluateFreshness(data, rule) {
    if (!rule.enabled) return { rule_id: rule.rule_id, rule_name: rule.rule_name, result: 'NOT_APPLICABLE', severity: 'NON_BLOCKING' };
    
    const now = new Date();
    const dataTime = new Date(data.timestamp || now);
    const hoursOld = (now - dataTime) / (1000 * 60 * 60);

    if (hoursOld > rulesConfig.thresholds.stale_critical_data_hours) {
      return { rule_id: rule.rule_id, rule_name: rule.rule_name, result: 'REVIEW_REQUIRED', severity: rule.severity, evidence: `Data is ${hoursOld.toFixed(1)} hours old (Stale Critical Data).`, explanation: rule.description };
    }

    return { rule_id: rule.rule_id, rule_name: rule.rule_name, result: 'PASS', severity: rule.severity, evidence: 'Data freshness within acceptable limits.', explanation: rule.description };
  }

  runAll(data) {
    const findings = [];
    const rules = rulesConfig.rules;

    // Supplier
    const supplierRule = rules.find(r => r.rule_id === 'SUPPLIER-001');
    if (supplierRule) findings.push(this.evaluateSupplier(data, supplierRule));

    // Facility
    const facilityRule = rules.find(r => r.rule_id === 'FACILITY-001');
    if (facilityRule) findings.push(this.evaluateFacility(data, facilityRule));

    // Batches
    const batchResults = this.evaluateBatches(data, rules);
    findings.push(...batchResults);

    // Cold chain
    const ccRule = rules.find(r => r.rule_id === 'COLDCHAIN-001');
    if (ccRule) findings.push(this.evaluateColdChain(data, ccRule));

    // Quantity
    const qtyRule = rules.find(r => r.rule_id === 'QTY-001');
    if (qtyRule) findings.push(this.evaluateQuantityConsistency(data, qtyRule));

    // Consistency
    const consistencyRule = rules.find(r => r.rule_id === 'CONSISTENCY-001');
    if (consistencyRule) findings.push(this.evaluateCrossAgentConsistency(data, consistencyRule));

    // Jurisdiction
    const jurisRule = rules.find(r => r.rule_id === 'JURISDICTION-001');
    if (jurisRule) findings.push(this.evaluateJurisdiction(data, jurisRule));
    
    // Freshness
    const freshRule = rules.find(r => r.rule_id === 'DATA-001');
    if (freshRule) findings.push(this.evaluateFreshness(data, freshRule));

    // Calculate Overall
    let overallResult = 'PASS';
    for (const f of findings) {
      if (f.result === 'FAIL' && f.severity === 'BLOCKING') {
        overallResult = 'FAIL';
        break; // categorical dominance
      }
    }

    if (overallResult !== 'FAIL') {
      for (const f of findings) {
        if (f.result === 'REVIEW_REQUIRED') {
          overallResult = 'REVIEW_REQUIRED';
          break;
        }
      }
    }

    return {
      findings,
      overallResult
    };
  }
}

module.exports = new ComplianceService();
