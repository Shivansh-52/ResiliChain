const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const complianceAgent = require('../agents/08_complianceGovernance/complianceAgent');

let mongoServer;
beforeAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe('Agent 7 (Compliance Engine)', () => {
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

  const runTest = async (modifications, expectedResult) => {
    const payload = { ...basePayload, ...modifications };
    const result = await complianceAgent.runComplianceCheck(payload);
    expect(result.overall_result).toBe(expectedResult);
  };

  test('Flagship Valid Scenario', async () => {
    await runTest({}, 'PASS');
  });

  test('Expired Batch', async () => {
    await runTest({ batches: [{ batch_id: 'B-100', status: 'EXPIRED' }] }, 'FAIL');
  });

  test('Quarantined Batch', async () => {
    await runTest({ batches: [{ batch_id: 'B-100', status: 'QUARANTINED' }] }, 'REVIEW_REQUIRED');
  });

  test('Missing Supplier Evidence', async () => {
    await runTest({ supplier_eligible: false }, 'REVIEW_REQUIRED');
  });
});
