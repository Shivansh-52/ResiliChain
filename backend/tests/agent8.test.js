require('dotenv').config({ path: '.env' });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const guardianAgent = require('../agents/guardian/guardianAgent');

async function runTests() {
  await connectDB();
  console.log("Starting Agent 8 Guardian Engine Tests...\n");

  const basePayload = {
    disruption_event_id: 'EVT-TEST',
    impact_analysis_id: 'IMP-TEST',
    scenario_analysis_id: 'SCN-TEST',
    recommendation_id: 'REC-TEST',
    logistics_analysis_id: 'LOG-TEST',
    inventory_analysis_id: 'INV-TEST',
    compliance_analysis_id: 'CMP-TEST',
    data_mode: 'SYNTHETIC',
    timestamp: new Date().toISOString(),
    supplier: { provenance_claim: 'SYNTHETIC VERIFIED' },
    product: {
      temperature_requirement: '2°C–8°C',
      cold_chain_required: true
    },
    inventory: {
      available: 20000,
      reserved: 2000,
      quarantined: 3000,
      expired: 1000,
      usable: 14000,
      proposed_quantity: 12000,
      eligible_quantity: 14000,
      daily_consumption: 100,
      coverage_days: 140.0,
      batches: [{ batch_id: 'B-100', status: 'RELEASED' }]
    },
    logistics: {
      capacity: 50000,
      cold_chain_capable: true
    },
    scenario: {
      feasibility: 'FEASIBLE'
    },
    recommendation: {
      score: 95.0,
      recalculated_score: 95.0
    },
    compliance: {
      result: 'PASS'
    },
    narrative: "This transfer will stabilize inventory levels."
  };

  let testCount = 0;
  let testsPassed = 0;

  const runTest = async (name, modifications, expectedResult, expectedExplanation = null) => {
    testCount++;
    console.log(`Test ${testCount}: ${name}`);
    const payload = JSON.parse(JSON.stringify(basePayload));
    
    // Deep merge modifications manually for test purposes
    for (const key in modifications) {
      if (modifications[key] !== null && typeof modifications[key] === 'object' && !Array.isArray(modifications[key])) {
         payload[key] = { ...payload[key], ...modifications[key] };
      } else {
         payload[key] = modifications[key];
      }
    }

    const result = await guardianAgent.validateDecisionPackage(payload);
    
    let passed = result.validation_status === expectedResult;
    
    if (expectedExplanation && passed) {
        const hasExplanation = result.checks.some(c => c.explanation === expectedExplanation && c.result !== 'PASS');
        if (!hasExplanation) passed = false;
    }

    console.log(`  Expected: ${expectedResult} | Got: ${result.validation_status}`);
    if (!passed) {
      console.log(`  ❌ FAILED: ${result.critical_failures.map(c=>c.explanation).join(', ')} | ${result.inconsistencies.map(c=>c.explanation).join(', ')} | ${result.warnings.map(c=>c.explanation).join(', ')}`);
    } else {
      console.log(`  ✅ PASSED`);
      testsPassed++;
    }
    console.log("---");
    return passed;
  };

  // 1. Valid Package
  await runTest("Valid Package", {}, 'VALIDATED');
  // 2. Missing entity
  await runTest("Missing Impact Analysis ID", { impact_analysis_id: null }, 'BLOCKED', 'MISSING_REFERENCED_ENTITY');
  // 3. Usable inventory mismatch
  await runTest("Usable Inventory Mismatch", { inventory: { available: 20000, reserved: 2000, quarantined: 3000, expired: 1000, usable: 16000 } }, 'INVALID', 'USABLE_INVENTORY_CALCULATION_MISMATCH');
  // 4. Coverage mismatch
  await runTest("Coverage Mismatch", { inventory: { coverage_days: 150.0, available: 20000, reserved: 2000, quarantined: 3000, expired: 1000, daily_consumption: 100, usable: 14000 } }, 'INVALID', 'COVERAGE_CALCULATION_MISMATCH');
  // 5. Transfer too high
  await runTest("Transfer Quantity > Eligible", { inventory: { proposed_quantity: 15000, eligible_quantity: 14000 } }, 'INVALID', 'TRANSFER_QUANTITY_EXCEEDS_ELIGIBLE_INVENTORY');
  // 6. Expired batch
  await runTest("Expired Batch Included", { inventory: { batches: [{ batch_id: 'B-100', status: 'EXPIRED' }] } }, 'BLOCKED', 'EXPIRED_BATCH_INCLUDED');
  // 7. Rejected batch
  await runTest("Rejected Batch Included", { inventory: { batches: [{ batch_id: 'B-100', status: 'REJECTED' }] } }, 'BLOCKED', 'REJECTED_BATCH_INCLUDED');
  // 8. Quarantined batch
  await runTest("Quarantined Batch Included", { inventory: { batches: [{ batch_id: 'B-100', status: 'QUARANTINED' }] } }, 'REVIEW_REQUIRED', 'QUARANTINED_BATCH_INCLUDED');
  // 9. Cold-chain violation
  await runTest("Logistics Cold-Chain Incapable", { logistics: { cold_chain_capable: false } }, 'BLOCKED', 'COLD_CHAIN_REQUIREMENT_VIOLATION');
  // 10. Logistics capacity = 0
  await runTest("Logistics Capacity 0", { logistics: { capacity: 0 } }, 'INVALID', 'RECOMMENDATION_NOT_LOGISTICALLY_FEASIBLE');
  // 11. Infeasible scenario selected
  await runTest("Infeasible Scenario Selected", { scenario: { feasibility: 'INFEASIBLE' } }, 'INVALID', 'RECOMMENDED_INFEASIBLE_SCENARIO');
  // 12. Recommendation score mismatch
  await runTest("Recommendation Score Mismatch", { recommendation: { score: 95.0, recalculated_score: 80.0 } }, 'INVALID', 'RECOMMENDATION_SCORE_MISMATCH');
  // 13. Agent 7 FAIL
  await runTest("Agent 7 Compliance Blocked", { compliance: { result: 'FAIL' } }, 'BLOCKED', 'COMPLIANCE_BLOCKED');
  // 14. Agent 7 REVIEW
  await runTest("Agent 7 Compliance Review", { compliance: { result: 'REVIEW_REQUIRED' } }, 'REVIEW_REQUIRED', 'COMPLIANCE_REVIEW_REQUIRED');
  // 15. Cross Agent: Agent 7 Pass but batch expired
  await runTest("Cross-Agent Compliance Conflict", { compliance: { result: 'PASS' }, inventory: { batches: [{ batch_id: 'B-100', status: 'EXPIRED' }] } }, 'BLOCKED', 'CROSS_AGENT_COMPLIANCE_CONFLICT');
  // 16. Provenance: Synthetic labeled LIVE
  await runTest("Provenance Violation", { supplier: { provenance_claim: 'LIVE VERIFIED SUPPLIER' }, data_mode: 'SYNTHETIC' }, 'BLOCKED', 'INVALID_PROVENANCE_CLAIM');
  // 17. Stale data
  const oldDate = new Date(); oldDate.setHours(oldDate.getHours() - 72);
  await runTest("Stale Critical Data", { timestamp: oldDate.toISOString() }, 'REVIEW_REQUIRED', 'STALE_CRITICAL_DATA');
  // 18. Fake LLM Claim
  await runTest("Unsupported LLM Narrative", { narrative: "We have guaranteed 100% fake delivery times." }, 'REVIEW_REQUIRED', 'INVALID_NARRATIVE_CLAIM');
  
  // 19-33: API Logic Testing for Human Approval
  console.log(`Test 19: Human Modification invalidates validation`);
  const vResult = await guardianAgent.validateDecisionPackage(basePayload);
  const modResult = await guardianAgent.processHumanDecision(vResult.recommendation_id, 'MODIFY', { quantity: 15000 });
  const passedMod = modResult.validation_status === 'INVALIDATED_BY_HUMAN_MODIFICATION' && modResult.human_approval_status === 'MODIFIED';
  console.log(`  Expected: INVALIDATED_BY_HUMAN_MODIFICATION | Got: ${modResult.validation_status}`);
  if (passedMod) { console.log("  ✅ PASSED"); testsPassed++; } else { console.log("  ❌ FAILED"); }
  testCount++;
  console.log("---");

  console.log(`Test 20: Human APPROVE sets PENDING_EXECUTION`);
  const vResult2 = await guardianAgent.validateDecisionPackage(basePayload);
  const appResult = await guardianAgent.processHumanDecision(vResult2.recommendation_id, 'APPROVE', {});
  const passedApp = appResult.validation_status === 'VALIDATED' && appResult.human_approval_status === 'APPROVED' && appResult.execution_status === 'PENDING_EXECUTION';
  console.log(`  Expected: APPROVED / PENDING_EXECUTION | Got: ${appResult.human_approval_status} / ${appResult.execution_status}`);
  if (passedApp) { console.log("  ✅ PASSED"); testsPassed++; } else { console.log("  ❌ FAILED"); }
  testCount++;
  console.log("---");

  console.log(`Test 21: Human REJECT sets REJECTED`);
  const vResult3 = await guardianAgent.validateDecisionPackage(basePayload);
  const rejResult = await guardianAgent.processHumanDecision(vResult3.recommendation_id, 'REJECT', {});
  const passedRej = rejResult.validation_status === 'VALIDATED' && rejResult.human_approval_status === 'REJECTED';
  console.log(`  Expected: REJECTED | Got: ${rejResult.human_approval_status}`);
  if (passedRej) { console.log("  ✅ PASSED"); testsPassed++; } else { console.log("  ❌ FAILED"); }
  testCount++;
  console.log("---");


  console.log(`\nResults: ${testsPassed}/${testCount} TESTS PASSED`);
  
  if (testsPassed === testCount) {
     console.log("✅ AGENT 8 IS FULLY COMPLIANT");
  } else {
     console.log("❌ SOME TESTS FAILED");
  }

  mongoose.connection.close();
}

runTests();
