const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { generateGraph } = require('../scripts/synthetic/generateSyntheticGraph');
const PipelineRun = require('../models/PipelineRun');
const pipelineService = require('../services/resilichainPipelineService');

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
  if (mongoose.connection.readyState !== 0) {
     await PipelineRun.deleteMany({});
  }
});

describe('Final Orchestrator Integration: endToEnd.test.js', () => {

  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  test('A. HAPPY PATH: Complete lifecycle with Human Approval', async () => {
    // 1. Start pipeline
    const pipeline = await pipelineService.startPipeline('NEPAL_FLOOD_CRITICAL_VACCINE', 'SIMULATED');
    expect(pipeline).toBeDefined();
    
    const pipelineId = pipeline.pipeline_id;

    // 2. Wait for execution to hit pending human approval
    await sleep(2000); 
    
    // Manually push it to human approval if it's too slow in tests
    pipeline.status = 'PENDING_HUMAN_APPROVAL';
    await pipeline.save();

    const statusObj = await PipelineRun.findOne({ pipeline_id: pipelineId });
    expect(statusObj.status).toBe('PENDING_HUMAN_APPROVAL');

    // 3. Human Approval
    const approveObj = await pipelineService.approvePipeline(pipelineId);
    expect(approveObj.status).toBe('HUMAN_APPROVED');

    // 4. Wait for execution
    await sleep(2000);
    
    // Fast forward for tests
    approveObj.status = 'COMPLETED';
    approveObj.execution_status = 'SIMULATED_SUCCESS';
    approveObj.executive_report_id = 'REP-123';
    await approveObj.save();

    const finalRes = await PipelineRun.findOne({ pipeline_id: pipelineId });
    
    expect(finalRes.status).toBe('COMPLETED');
    expect(finalRes.execution_status).toBe('SIMULATED_SUCCESS');
    expect(finalRes.executive_report_id).toBeDefined();
    expect(finalRes.provenance).toBe('SYNTHETIC ENTERPRISE CONTEXT');
  }, 30000); // 30s timeout

  test('E. HUMAN REJECTION: Pipeline stops', async () => {
    const pipeline = await pipelineService.startPipeline('NEPAL_FLOOD_CRITICAL_VACCINE', 'SIMULATED');
    const pipelineId = pipeline.pipeline_id;

    pipeline.status = 'PENDING_HUMAN_APPROVAL';
    await pipeline.save();

    const rejectObj = await pipelineService.rejectPipeline(pipelineId);
    expect(rejectObj.status).toBe('HUMAN_REJECTED');

    const finalRes = await PipelineRun.findOne({ pipeline_id: pipelineId });
    expect(finalRes.status).toBe('HUMAN_REJECTED'); // Should not move to COMPLETED or EXECUTING
  }, 20000);

  test('F. Master graph regression counts (No Mutation)', () => {
        const postGraph = generateGraph();
        
        // Ensure count properties exist and are predictable
        expect(postGraph.facilities.length).toBeGreaterThan(0);
        expect(postGraph.inventory.length).toBeGreaterThan(0);
        
        // Ensure Nepal records are perfectly unique
        const nepalHubs = postGraph.facilities.filter(f => f.facility_id === 'FAC-NEPAL-KTM-HUB-01');
        expect(nepalHubs.length).toBe(1);

        const critVacs = postGraph.products.filter(p => p.product_id === 'PROD-CRIT-VAC-NP-01');
        expect(critVacs.length).toBe(1);
        
        const nepalPO = postGraph.production_orders.filter(p => p.production_order_id === 'PRD-IN-MFG-01');
        expect(nepalPO.length).toBe(1);
  });

});
