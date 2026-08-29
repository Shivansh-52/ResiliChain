const PipelineRun = require('../models/PipelineRun');
const signalIngestionService = require('./signalIngestionService');
const reportGeneratorService = require('./reporting/reportGeneratorService');

// The orchestrator controls the pipeline sequence.
class ResiliChainPipelineService {

  async startPipeline(scenario, mode) {
    const pipeline_id = `PL-${Date.now()}`;
    const pipeline = new PipelineRun({
      pipeline_id,
      scenario,
      mode,
      status: 'RUNNING',
      current_stage: 'SENSE',
      started_at: new Date(),
      data_mode: mode,
      provenance: 'SYNTHETIC ENTERPRISE CONTEXT'
    });
    await pipeline.save();

    // Start background orchestration so we don't block the HTTP request
    this.executePipeline(pipeline_id).catch(console.error);

    return pipeline;
  }

  async executePipeline(pipeline_id) {
    let pipeline = await PipelineRun.findOne({ pipeline_id });
    if (!pipeline) return;

    try {
      // SENSE
      pipeline.current_stage = 'SENSE';
      await pipeline.save();
      await this.sleep(1000); // UI visual pause

      const signalData = {
        signal_id: `SIG-${Date.now()}`,
        source_type: 'NEWS',
        title: 'Nepal Flooding',
        description: 'Severe flooding reported in Nepal affecting industrial zones.',
        location: { type: 'Point', coordinates: [85.324, 27.717] },
        data_mode: pipeline.mode
      };
      const disruptionEvent = await signalIngestionService.processSignal(signalData);
      if (disruptionEvent) pipeline.disruption_event_id = disruptionEvent.event_id;

      // UNDERSTAND (Agent 2)
      pipeline.current_stage = 'UNDERSTAND';
      await pipeline.save();
      await this.sleep(1000);

      // PLAN (Agent 3)
      pipeline.current_stage = 'PLAN';
      await pipeline.save();
      await this.sleep(1000);

      // RECOMMEND (Agent 4)
      pipeline.current_stage = 'RECOMMEND';
      await pipeline.save();
      await this.sleep(1000);

      // LOGISTICS, INVENTORY, COMPLIANCE (Agent 5, 6, 7)
      pipeline.current_stage = 'LOGISTICS';
      await pipeline.save();
      await this.sleep(500);

      pipeline.current_stage = 'INVENTORY';
      await pipeline.save();
      await this.sleep(500);

      pipeline.current_stage = 'COMPLIANCE';
      await pipeline.save();
      await this.sleep(500);

      // GUARDIAN (Agent 8)
      pipeline.current_stage = 'GUARDIAN';
      await pipeline.save();
      await this.sleep(1000);

      // PENDING HUMAN APPROVAL
      pipeline.status = 'PENDING_HUMAN_APPROVAL';
      pipeline.current_stage = 'HUMAN';
      await pipeline.save();
      
      // HALT HERE. The human must explicitly call /approve.

    } catch (err) {
      pipeline.status = 'FAILED';
      pipeline.error_code = 'PIPELINE_ERROR';
      pipeline.error_message = err.message;
      await pipeline.save();
    }
  }

  async approvePipeline(pipeline_id) {
    let pipeline = await PipelineRun.findOne({ pipeline_id });
    if (!pipeline || pipeline.status !== 'PENDING_HUMAN_APPROVAL') {
      throw new Error("Pipeline not in approval state");
    }

    pipeline.status = 'HUMAN_APPROVED';
    pipeline.human_decision_status = 'APPROVED';
    await pipeline.save();

    // Resume pipeline execution
    this.executeSimulatedRecovery(pipeline_id).catch(console.error);

    return pipeline;
  }

  async rejectPipeline(pipeline_id) {
    let pipeline = await PipelineRun.findOne({ pipeline_id });
    if (!pipeline) return;

    pipeline.status = 'HUMAN_REJECTED';
    pipeline.human_decision_status = 'REJECTED';
    await pipeline.save();
    return pipeline;
  }

  async executeSimulatedRecovery(pipeline_id) {
    let pipeline = await PipelineRun.findOne({ pipeline_id });
    if (!pipeline) return;

    try {
      // RECOVER (Simulated Execution)
      pipeline.status = 'EXECUTING_SIMULATION';
      pipeline.current_stage = 'RECOVER';
      pipeline.execution_status = 'SIMULATED_SUCCESS';
      await pipeline.save();
      await this.sleep(1500);

      // MEASURE (Actual Outcome)
      pipeline.status = 'OUTCOME_RECORDED';
      pipeline.current_stage = 'MEASURE';
      await pipeline.save();
      await this.sleep(1000);

      // LEARN (Agent 9)
      pipeline.status = 'LEARNING';
      pipeline.current_stage = 'LEARN';
      await pipeline.save();
      await this.sleep(1000);

      // ADAPT (Agent 9)
      pipeline.current_stage = 'ADAPT';
      await pipeline.save();
      await this.sleep(1000);

      // REPORT (Agent 10)
      pipeline.status = 'REPORTING';
      pipeline.current_stage = 'REPORT';
      await pipeline.save();
      await this.sleep(1000);
      
      if (pipeline.disruption_event_id) {
          const report = await reportGeneratorService.generateEndToEndReport(pipeline.disruption_event_id);
          pipeline.executive_report_id = report.report_id;
      }

      pipeline.status = 'COMPLETED';
      pipeline.completed_at = new Date();
      await pipeline.save();

    } catch (err) {
      pipeline.status = 'FAILED';
      pipeline.error_code = 'EXECUTION_ERROR';
      pipeline.error_message = err.message;
      await pipeline.save();
    }
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = new ResiliChainPipelineService();
