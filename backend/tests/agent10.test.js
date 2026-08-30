const request = require('supertest');
const app = require('../server');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const ExecutiveReport = require('../models/ExecutiveReport');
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
  await ExecutiveReport.deleteMany({});
});

describe('Agent 10: Executive Intelligence & Reporting', () => {

  test('1. Executive report generation', async () => {
    const res = await request(app).post('/api/reporting/EVT-001/generate');
    expect(res.statusCode).toBe(201);
    expect(res.body.disruption_event_id).toBe('EVT-001');
    expect(res.body.executive_summary).toBeDefined();
  });

  test('4 & 5. Provenance preservation and LIVE/SYNTHETIC separation', async () => {
    const res = await request(app).post('/api/reporting/EVT-001/generate');
    const report = res.body;
    expect(report.provenance).toContain('LIVE');
    expect(report.provenance).toContain('SYNTHETIC');
    
    // Timeline must preserve provenance distinctly
    const timeline = report.timeline;
    expect(timeline.some(t => t.provenance === 'LIVE')).toBeTruthy();
    expect(timeline.some(t => t.provenance === 'SYNTHETIC')).toBeTruthy();
  });

  test('8. Incomplete outcome is NOT failed', async () => {
    const report = new ExecutiveReport({
        report_id: 'REP-INC',
        disruption_event_id: 'EVT-INC',
        report_type: 'END_TO_END_REPORT',
        outcome_summary: { status: 'OUTCOME_UNAVAILABLE', deviation: null }
    });
    await report.save();
    
    const res = await request(app).get('/api/reporting/EVT-INC');
    expect(res.body.outcome_summary.status).toBe('OUTCOME_UNAVAILABLE');
    expect(res.body.outcome_summary.status).not.toBe('FAILED');
  });

  test('11. Business vs Human Impact separation', async () => {
    const res = await request(app).post('/api/reporting/EVT-001/generate');
    const report = res.body;
    expect(report.impact_summary.business_impact).toBe('MEDIUM');
    expect(report.human_priority_summary.human_priority).toBe('CRITICAL');
  });

  test('17. Blockchain audit pending state', async () => {
    const res = await request(app).post('/api/reporting/EVT-001/generate');
    const report = res.body;
    expect(report.blockchain_audit.status).toBe('BLOCKCHAIN_AUDIT_PENDING');
  });

  test('21. LLM cannot modify structured data (Agent 10 boundaries)', async () => {
    // Agent 10 routes only provide GET access and explicit /generate which creates report models.
    // There is no endpoint in /reporting to PATCH recommendations, inventory, etc.
    const res = await request(app).post('/api/reporting/EVT-001/update-recommendation');
    expect(res.statusCode).toBe(404); // Endpoint doesn't exist.
  });

  test('22. Report versioning preservation', async () => {
    const report = new ExecutiveReport({
        report_id: 'REP-V1',
        disruption_event_id: 'EVT-VERSION',
        report_type: 'INCIDENT_REPORT',
        report_version: 'v1.0'
    });
    await report.save();
    
    const res = await request(app).get('/api/reporting/EVT-VERSION');
    expect(res.body.report_version).toBe('v1.0');
  });
  
  test('23 & 24. PDF and JSON exports exist', async () => {
    const resPdf = await request(app).get('/api/reporting/EVT-001/pdf');
    expect(resPdf.statusCode).toBe(200);
    expect(resPdf.body.download_url).toBeDefined();

    const report = new ExecutiveReport({
        report_id: 'REP-JSON',
        disruption_event_id: 'EVT-001',
        report_type: 'INCIDENT_REPORT',
        report_version: 'v1.0'
    });
    await report.save();
    
    const resJson = await request(app).get('/api/reporting/EVT-001/json');
    expect(resJson.statusCode).toBe(200);
    expect(resJson.headers['content-type']).toContain('application/json');
  });

});
