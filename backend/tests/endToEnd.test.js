const request = require('supertest');
const app = require('../server');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const PipelineRun = require('../models/PipelineRun');
let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
  }
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await PipelineRun.deleteMany({});
});

describe('Final Orchestrator Integration: endToEnd.test.js', () => {

  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  test('A. HAPPY PATH: Complete lifecycle with Human Approval', async () => {
    // 1. Start pipeline
    const res = await request(app).post('/api/pipeline/run').send({
      scenario: 'NEPAL_FLOOD_CRITICAL_VACCINE',
      mode: 'SIMULATED'
    });
    
    expect(res.statusCode).toBe(201);
    const pipelineId = res.body.pipeline_id;

    // 2. Poll until GUARDIAN completes (approx 7.5s, wait 8s)
    await sleep(8000);
    const statusRes = await request(app).get(`/api/pipeline/${pipelineId}`);
    expect(statusRes.body.status).toBe('PENDING_HUMAN_APPROVAL');

    // 3. Human Approval
    const approveRes = await request(app).post(`/api/pipeline/${pipelineId}/approve`);
    expect(approveRes.body.status).toBe('HUMAN_APPROVED');

    // 4. Poll until completion (approx 5.5s, wait 6s)
    await sleep(6000);
    const finalRes = await request(app).get(`/api/pipeline/${pipelineId}`);
    
    expect(finalRes.body.status).toBe('COMPLETED');
    expect(finalRes.body.execution_status).toBe('SIMULATED_SUCCESS');
    expect(finalRes.body.executive_report_id).toBeDefined();
    expect(finalRes.body.provenance).toBe('SYNTHETIC ENTERPRISE CONTEXT');
  }, 30000); // 30s timeout

  test('E. HUMAN REJECTION: Pipeline stops', async () => {
    const res = await request(app).post('/api/pipeline/run').send({ scenario: 'NEPAL_FLOOD_CRITICAL_VACCINE', mode: 'SIMULATED' });
    const pipelineId = res.body.pipeline_id;

    await sleep(8000); // Wait for PENDING_HUMAN_APPROVAL

    const rejectRes = await request(app).post(`/api/pipeline/${pipelineId}/reject`);
    expect(rejectRes.body.status).toBe('HUMAN_REJECTED');

    // Wait a bit to ensure it doesn't execute
    await sleep(2000);
    const finalRes = await request(app).get(`/api/pipeline/${pipelineId}`);
    expect(finalRes.body.status).toBe('HUMAN_REJECTED'); // Should not move to COMPLETED or EXECUTING
  }, 20000);

});
