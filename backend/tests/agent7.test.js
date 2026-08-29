require('dotenv').config({ path: '.env' });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const complianceAgent = require('../agents/compliance/complianceAgent');

async function runTests() {
  await connectDB();
  console.log("Starting Agent 7 Compliance Engine Tests...\n");

  const basePayload = {
    disruption_event_id: 'EVT-TEST',
    impact_analysis_id: 'IMP-TEST',
    scenario_analysis_id: 'SCN-TEST',
    recommendation_id: 'REC-TEST',
    human_priority: 'CRITICAL',
    product: {
      temperature_requirement: '2°C–8°C',
      cold_chain_required: true
    },
    supplier_id: 'SUP-001',
    supplier_eligible: true,
    source_facility: { facility_id: 'FAC-A', cold_chain_capable: true },
    destination_facility: { facility_id: 'FAC-DEST', cold_chain_capable: true },
    logistics: { cold_chain_capable: true, feasibility: 'FEASIBLE' },
    inventory: { agent4_alignment: 'SUPPORTS_RECOMMENDATION' },
    batches: [{ batch_id: 'B-100', status: 'RELEASED' }],
    proposed_quantity: 12000,
    eligible_batch_quantity: 12000,
    timestamp: new Date().toISOString()
  };

  const runTest = async (name, modifications, expectedResult) => {
    console.log(`Test: ${name}`);
    const payload = { ...basePayload, ...modifications };
    const result = await complianceAgent.runComplianceCheck(payload);
    
    const passed = result.overall_result === expectedResult;
    console.log(`  Expected: ${expectedResult} | Got: ${result.overall_result}`);
    if (!passed) {
      console.log(`  ❌ FAILED: ${result.blocking_issues.map(b => b.evidence).join(', ')}`);
    } else {
      console.log(`  ✅ PASSED`);
    }
    console.log("---");
    return passed;
  };

  let allPassed = true;

  // 1. Flagship Pass
  allPassed &= await runTest("Flagship Valid Scenario", {}, 'PASS');

  // 2. Expired Batch
  allPassed &= await runTest("Expired Batch", { batches: [{ batch_id: 'B-100', status: 'EXPIRED' }] }, 'FAIL');

  // 3. Rejected Batch
  allPassed &= await runTest("Rejected Batch", { batches: [{ batch_id: 'B-100', status: 'REJECTED' }] }, 'FAIL');

  // 4. Quarantined Batch (REVIEW)
  allPassed &= await runTest("Quarantined Batch", { batches: [{ batch_id: 'B-100', status: 'QUARANTINED' }] }, 'REVIEW_REQUIRED');

  // 5. Missing Supplier
  allPassed &= await runTest("Missing Supplier Evidence", { supplier_eligible: false }, 'REVIEW_REQUIRED');

  // 6. Cold Chain Violation
  allPassed &= await runTest("Transport Cold-Chain Broken", { logistics: { cold_chain_capable: false, feasibility: 'FEASIBLE' } }, 'FAIL');

  // 7. Quantity Mismatch
  allPassed &= await runTest("Quantity Mismatch (Proposed > Eligible)", { proposed_quantity: 12000, eligible_batch_quantity: 8000 }, 'FAIL');

  // 8. Cross-Agent Conflict
  allPassed &= await runTest("Logistics Agent 5 Conflict", { logistics: { feasibility: 'INFEASIBLE' } }, 'FAIL');

  // 9. Jurisdictional Uncertainty
  allPassed &= await runTest("Cross-Border Missing Reg Evidence", { is_cross_border: true, regulatory_evidence_provided: false }, 'REVIEW_REQUIRED');

  // 10. Stale Data
  const oldDate = new Date();
  oldDate.setHours(oldDate.getHours() - 48);
  allPassed &= await runTest("Stale Critical Data", { timestamp: oldDate.toISOString() }, 'REVIEW_REQUIRED');

  console.log(allPassed ? "\n✅ ALL 10 TESTS PASSED" : "\n❌ SOME TESTS FAILED");

  mongoose.connection.close();
}

runTests();
