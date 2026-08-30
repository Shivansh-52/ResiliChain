const mongoose = require('mongoose');
const pipelineService = require('../services/resilichainPipelineService');
const PipelineRun = require('../models/PipelineRun');
const InventoryOptimization = require('../models/InventoryOptimization');
const LogisticsAnalysis = require('../models/LogisticsAnalysis');
const GuardianValidation = require('../models/GuardianValidation');

beforeAll(async () => {
    // For testing without standing up a full replica set, use a direct test db or memory db
    // This is a minimal test harness for the final demo assertions
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/resilichain_test_db';
    await mongoose.connect(uri);
});

afterAll(async () => {
    await mongoose.connection.close();
});

describe('Phase 4: Final Demo Integrity & Accuracy Validation', () => {
    let testPipeline;

    it('should successfully execute the Nepal scenario to pending human approval', async () => {
        // Start pipeline
        testPipeline = await pipelineService.startPipeline('NEPAL_FLOOD_CRITICAL_VACCINE', 'SIMULATED');
        expect(testPipeline.status).toBe('RUNNING');
        
        // Wait for it to reach PENDING_HUMAN_APPROVAL
        let currentStatus = testPipeline.status;
        let attempts = 0;
        while(currentStatus !== 'PENDING_HUMAN_APPROVAL' && currentStatus !== 'FAILED' && attempts < 20) {
            await new Promise(r => setTimeout(r, 1000));
            const p = await PipelineRun.findOne({ pipeline_id: testPipeline.pipeline_id });
            currentStatus = p.status;
            attempts++;
        }
        
        expect(currentStatus).toBe('PENDING_HUMAN_APPROVAL');
    }, 30000); // 30s timeout for async execution

    it('should preserve immutable pipeline math for Agent 5 (Inventory Optimization)', async () => {
        const pipeline = await PipelineRun.findOne({ pipeline_id: testPipeline.pipeline_id });
        const inv = await InventoryOptimization.findOne({ inventory_analysis_id: pipeline.inventory_optimization_id });
        
        expect(inv).toBeDefined();
        // Base mathematics given in prompt: 10,000 usable, 5,000 daily demand, 14 target coverage
        expect(inv.current_inventory.usable).toBe(10000);
        expect(inv.current_inventory.daily_demand).toBe(5000);
        expect(inv.coverage_gap).toBe(60000); // (14 * 5000) - 10000 = 60000
    });

    it('should preserve logical routing checks for Agent 4 (Logistics Analysis)', async () => {
        const pipeline = await PipelineRun.findOne({ pipeline_id: testPipeline.pipeline_id });
        const log = await LogisticsAnalysis.findOne({ logistics_analysis_id: pipeline.logistics_analysis_id });
        
        expect(log).toBeDefined();
        // Air is feasible, Road is infeasible
        const air = log.transport_options.find(o => o.mode === 'AIR');
        const road = log.transport_options.find(o => o.mode === 'ROAD');
        
        expect(air.feasibility).toBe('FEASIBLE');
        expect(air.cold_chain_status).toBe('SUPPORTED');
        
        expect(road.feasibility).toBe('INFEASIBLE');
        expect(road.logistics_risk).toBe('HIGH');
    });

    it('should enforce Guardian constraints (Agent 8)', async () => {
        const pipeline = await PipelineRun.findOne({ pipeline_id: testPipeline.pipeline_id });
        const grd = await GuardianValidation.findOne({ guardian_validation_id: pipeline.guardian_validation_id });
        
        expect(grd).toBeDefined();
        expect(grd.checks.find(c => c.check_name === 'Entity Integrity').result).toBe('PASS');
        expect(grd.checks.find(c => c.check_name === 'Inventory Math').result).toBe('PASS');
        expect(grd.checks.find(c => c.check_name === 'Cold Chain').result).toBe('PASS');
        expect(grd.checks.find(c => c.check_name === 'Provenance').result).toBe('PASS');
        expect(grd.validation_status).toBe('VALIDATED');
    });

    it('should track learning signals (Agent 9) after execution', async () => {
        // We approve the pipeline
        await pipelineService.approvePipeline(testPipeline.pipeline_id);
        
        // Wait for completion
        let currentStatus = 'HUMAN_APPROVED';
        let attempts = 0;
        while(currentStatus !== 'COMPLETED' && currentStatus !== 'FAILED' && attempts < 20) {
            await new Promise(r => setTimeout(r, 1000));
            const p = await PipelineRun.findOne({ pipeline_id: testPipeline.pipeline_id });
            currentStatus = p.status;
            attempts++;
        }
        
        expect(currentStatus).toBe('COMPLETED');
        
        // Check outcome
        const pipeline = await PipelineRun.findOne({ pipeline_id: testPipeline.pipeline_id });
        expect(pipeline.outcome_id).toBeDefined();
        expect(pipeline.learning_signal_id).toBeDefined();
        expect(pipeline.executive_report_id).toBeDefined();
    }, 30000);
});
