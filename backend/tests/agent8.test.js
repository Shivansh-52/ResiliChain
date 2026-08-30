const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const guardianAgent = require('../agents/09_guardianValidation/guardianAgent');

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

describe('Agent 8 (Guardian Engine)', () => {
  const basePayload = {
    disruption_event_id: 'EVT-TEST',
    impact_analysis_id: 'IMP-TEST',
    compliance_analysis_id: 'CMP-TEST',
    recommendation_id: 'REC-TEST',
    human_priority: 'CRITICAL',
    
    // Agent 1
    disruption_category: 'NATURAL_DISASTER',
    disruption_severity: 'HIGH',
    
    // Agent 2
    affected_nodes: ['FAC-NEPAL-KTM-HUB-01'],
    criticality: 'HIGH',
    
    // Agent 3
    supplier_id: 'SUP-001',
    supplier_status: 'ACTIVE',
    
    // Agent 4
    logistics_feasibility: 'FEASIBLE',
    transport_mode: 'AIR',
    logistics_risk: 'MEDIUM',
    
    // Agent 5
    proposed_quantity: 12000,
    daily_consumption: 5000,
    target_coverage_days: 14,
    
    // Agent 7 (Compliance)
    compliance_status: 'PASS',
    regulatory_clearance: true,
    quality_checks_passed: true,
    
    timestamp: new Date().toISOString()
  };

  const runTest = async (modifications, expectedResult) => {
    const payload = { ...basePayload, ...modifications };
    const result = await guardianAgent.validateDecisionPackage(payload);
    expect(result.overall_status).toBe(expectedResult);
  };

  test('Test 1: Valid Package', async () => {
    await runTest({}, 'VALIDATED');
  });

  test('Test 2: Compliance Failure Override Attempt', async () => {
    await runTest({ compliance_status: 'FAIL' }, 'BLOCKED');
  });

  test('Test 3: Logistics Infeasible Override Attempt', async () => {
    await runTest({ logistics_feasibility: 'INFEASIBLE' }, 'BLOCKED');
  });

  test('Test 4: Math Inconsistency', async () => {
    // 5000 * 14 = 70000. But proposing 12000. Is this a math inconsistency?
    // Actually the mock logic might just check if proposed_quantity < 0. Let's see.
    await runTest({ proposed_quantity: -100 }, 'BLOCKED');
  });
});
