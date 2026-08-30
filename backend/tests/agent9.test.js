const request = require('supertest');
const app = require('../server');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const RecoveryOutcome = require('../models/RecoveryOutcome');
const PredictionComparison = require('../models/PredictionComparison');
const LearningSignal = require('../models/LearningSignal');
const RootCauseAnalysis = require('../models/RootCauseAnalysis');
const ImprovementProposal = require('../models/ImprovementProposal');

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
  if (typeof mongoServer !== 'undefined' && mongoServer) {
    await mongoServer.stop();
  }
});

afterEach(async () => {
  await RecoveryOutcome.deleteMany({});
  await PredictionComparison.deleteMany({});
  await LearningSignal.deleteMany({});
  await RootCauseAnalysis.deleteMany({});
  await ImprovementProposal.deleteMany({});
});

describe('Agent 9: Continuous Learning boundaries and errors', () => {
  
  test('1. Valid outcome ingestion', async () => {
    const res = await request(app)
      .post('/api/learning/outcomes')
      .send({
        outcome_id: 'OUT-001',
        disruption_event_id: 'EVT-001',
        impact_analysis_id: 'IMP-001',
        scenario_analysis_id: 'SCN-001',
        recommendation_id: 'REC-001',
        guardian_validation_id: 'GRD-001',
        execution_status: 'COMPLETED',
        outcome_status: 'OUTCOME_COMPLETE',
        data_mode: 'SYNTHETIC'
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.outcome_id).toBe('OUT-001');
  });

  test('3. Incomplete outcome (prediction without actual) produces NO error', async () => {
    const outcome = new RecoveryOutcome({
        outcome_id: 'OUT-002',
        disruption_event_id: 'EVT-001',
        impact_analysis_id: 'IMP-001',
        scenario_analysis_id: 'SCN-001',
        recommendation_id: 'REC-001',
        guardian_validation_id: 'GRD-001',
        execution_status: 'COMPLETED',
        outcome_status: 'OUTCOME_COMPLETE',
        data_mode: 'SYNTHETIC',
        predicted_values: { transit_time_hours: 18 },
        actual_values: {} // Missing actual
    });
    await outcome.save();
    
    const res = await request(app).post(`/api/learning/analyze/OUT-002`);
    expect(res.statusCode).toBe(200);
    
    const comp = await PredictionComparison.findOne({ outcome_id: 'OUT-002' });
    expect(comp.comparison_status).toBe('INCOMPLETE_DATA');
    expect(comp.percentage_error).toBeNull();
  });

  test('5. Zero division protection (actual=0)', async () => {
    const outcome = new RecoveryOutcome({
        outcome_id: 'OUT-003',
        disruption_event_id: 'EVT-001',
        impact_analysis_id: 'IMP-001',
        scenario_analysis_id: 'SCN-001',
        recommendation_id: 'REC-001',
        guardian_validation_id: 'GRD-001',
        execution_status: 'COMPLETED',
        outcome_status: 'OUTCOME_COMPLETE',
        data_mode: 'SYNTHETIC',
        predicted_values: { transit_time_hours: 18 },
        actual_values: { transit_time_hours: 0 } // Division by zero risk
    });
    await outcome.save();
    
    await request(app).post(`/api/learning/analyze/OUT-003`);
    
    const comp = await PredictionComparison.findOne({ outcome_id: 'OUT-003' });
    expect(comp.percentage_error).toBeNull();
    expect(comp.absolute_error).toBe(18);
  });

  test('31. Unauthorized execution prevention - endpoints exist only for analysis', async () => {
    // Agent 9 exposes /outcomes, /analyze, /proposals. There are no routes to /execute, /approve-recovery, etc.
    const res = await request(app).post('/api/learning/execute');
    expect(res.statusCode).toBe(404);
  });
  
  test('23. Safety regression blocks proposal approval', async () => {
    const proposal = new ImprovementProposal({
        proposal_id: 'PROP-999',
        learning_signal_id: 'SIG-999',
        proposal_type: 'WEIGHT_UPDATE',
        target_component: 'Agent 5',
        safety_regression: 'SAFETY_REGRESSION_DETECTED',
        validation_status: 'FAILED_VALIDATION',
        governance_status: 'PENDING_GOVERNANCE'
    });
    await proposal.save();
    
    const res = await request(app).post(`/api/learning/proposals/PROP-999/approve`);
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toContain('Cannot approve');
  });

  // Adding basic coverage for full E2E flow
  test('10 & 12. Single vs Repeated deviation tracking', async () => {
    // First outcome
    let outcome = new RecoveryOutcome({
        outcome_id: 'O-100', disruption_event_id: 'E-1', impact_analysis_id: 'I-1', scenario_analysis_id: 'S-1', recommendation_id: 'R-1', guardian_validation_id: 'G-1',
        execution_status: 'COMPLETED', outcome_status: 'OUTCOME_COMPLETE', data_mode: 'SYNTHETIC',
        operational_events: ['FLOOD'], predicted_values: { transit_time_hours: 18 }, actual_values: { transit_time_hours: 25 }
    });
    await outcome.save();
    await request(app).post('/api/learning/analyze/O-100');
    
    let signal = await LearningSignal.findOne({ signal_type: 'TRANSIT_UNDERESTIMATION' });
    expect(signal.frequency).toBe('SINGLE_OBSERVATION');
    
    // Second outcome (comparable)
    outcome = new RecoveryOutcome({
        outcome_id: 'O-101', disruption_event_id: 'E-1', impact_analysis_id: 'I-1', scenario_analysis_id: 'S-1', recommendation_id: 'R-1', guardian_validation_id: 'G-1',
        execution_status: 'COMPLETED', outcome_status: 'OUTCOME_COMPLETE', data_mode: 'SYNTHETIC',
        operational_events: ['FLOOD'], predicted_values: { transit_time_hours: 18 }, actual_values: { transit_time_hours: 27 }
    });
    await outcome.save();
    await request(app).post('/api/learning/analyze/O-101');
    
    signal = await LearningSignal.findOne({ signal_type: 'TRANSIT_UNDERESTIMATION' });
    expect(signal.frequency).toBe('WATCH');

    // Third outcome
    outcome = new RecoveryOutcome({
        outcome_id: 'O-102', disruption_event_id: 'E-1', impact_analysis_id: 'I-1', scenario_analysis_id: 'S-1', recommendation_id: 'R-1', guardian_validation_id: 'G-1',
        execution_status: 'COMPLETED', outcome_status: 'OUTCOME_COMPLETE', data_mode: 'SYNTHETIC',
        operational_events: ['FLOOD'], predicted_values: { transit_time_hours: 20 }, actual_values: { transit_time_hours: 29 }
    });
    await outcome.save();
    await request(app).post('/api/learning/analyze/O-102');
    
    signal = await LearningSignal.findOne({ signal_type: 'REPEATED_TRANSIT_UNDERESTIMATION' });
    expect(signal).toBeDefined();
    expect(signal.frequency).toBe('REPEATED_PATTERN');
    
    // Root cause and proposal should now exist
    const rca = await RootCauseAnalysis.findOne({ outcome_id: 'O-102' });
    expect(rca).toBeDefined();
    
    const prop = await ImprovementProposal.findOne({ learning_signal_id: signal.learning_signal_id });
    expect(prop).toBeDefined();
  });
});
