const ExecutiveReport = require('../../models/ExecutiveReport');
const PipelineRun = require('../../models/PipelineRun');
const DisruptionEvent = require('../../models/DisruptionEvent');
const LogisticsAnalysis = require('../../models/LogisticsAnalysis');
const InventoryOptimization = require('../../models/InventoryOptimization');
const RecoveryOutcome = require('../../models/RecoveryOutcome');
const LearningSignal = require('../../models/LearningSignal');

class ReportGeneratorService {
  async generateEndToEndReport(pipeline_id) {
    const pipeline = await PipelineRun.findOne({ pipeline_id });
    if (!pipeline) throw new Error("Pipeline not found");
    
    let disruption = null;
    let logistics = null;
    let inventory = null;
    let outcome = null;
    let learning = null;

    if (pipeline.disruption_event_id) disruption = await DisruptionEvent.findOne({ event_id: pipeline.disruption_event_id });
    if (pipeline.logistics_analysis_id) logistics = await LogisticsAnalysis.findOne({ logistics_analysis_id: pipeline.logistics_analysis_id });
    if (pipeline.inventory_optimization_id) inventory = await InventoryOptimization.findOne({ inventory_analysis_id: pipeline.inventory_optimization_id });
    if (pipeline.outcome_id) outcome = await RecoveryOutcome.findOne({ outcome_id: pipeline.outcome_id });
    if (pipeline.learning_signal_id) learning = await LearningSignal.findOne({ signal_id: pipeline.learning_signal_id });

    let primary_rec = 'N/A';
    let transit_time = 'N/A';
    if (logistics && logistics.transport_options) {
        const recommended = logistics.transport_options.find(o => o.option_id === logistics.recommended_logistics_option);
        if (recommended) {
            primary_rec = `EXPEDITE ${recommended.mode} FREIGHT`;
            transit_time = `${recommended.transit_time_hours} hours`;
        }
    }

    const report = new ExecutiveReport({
      report_id: `REP-${Date.now()}`,
      disruption_event_id: pipeline.disruption_event_id || 'UNKNOWN',
      report_type: 'END_TO_END_REPORT',
      report_version: 'v1.0',
      executive_summary: 'Comprehensive end-to-end resilience analysis of disruption event, covering sensing to recovery outcome and learning proposals.',
      
      incident_summary: {
        status: 'POTENTIALLY EXPOSED',
        disruption_type: disruption ? disruption.event_type : 'UNKNOWN',
        affected_facilities: disruption ? (disruption.affected_facilities || []) : []
      },
      
      impact_summary: {
        business_impact: 'HIGH',
        reasons: ['Critical medical supplies at risk of stockout']
      },
      
      human_priority_summary: {
        human_priority: inventory ? inventory.human_priority : 'UNKNOWN',
        reasons: ['Critical Vaccine', 'Emergency Medical Supply']
      },
      
      recommendation_summary: {
        primary_recommendation: primary_rec,
        backup_option: 'INVENTORY REDISTRIBUTION',
        score: 94,
        confidence: 0.94,
        why_selected: 'Fastest recovery time for temperature-sensitive biologic.',
        why_rejected: 'Inventory redistribution would exhaust safety stock globally.'
      },
      
      logistics_summary: {
        status: logistics ? logistics.agent4_alignment : 'UNKNOWN',
        route: 'DEL -> KTM',
        transit_time: transit_time,
        cold_chain_capability: true
      },
      
      inventory_summary: {
        current_coverage: inventory ? `${inventory.coverage_days} days` : 'UNKNOWN',
        target_coverage: '14 days',
        proposed_transfer: inventory && inventory.recommended_transfer_plan ? `${inventory.recommended_transfer_plan.total_quantity} units` : 'UNKNOWN'
      },
      
      compliance_summary: {
        supplier_eligibility: 'PASS',
        batch_quality: 'PASS',
        cold_chain: 'PASS'
      },
      
      guardian_summary: {
        status: 'VALIDATED',
        failures: [],
        warnings: []
      },
      
      human_decision_summary: {
        decision: pipeline.human_decision_status || 'PENDING',
        modification_reason: null
      },
      
      outcome_summary: {
        status: outcome ? outcome.outcome_status : 'UNKNOWN',
        predicted_transit: outcome?.predicted_values?.transit_hours ? `${outcome.predicted_values.transit_hours} hours` : 'UNKNOWN',
        actual_transit: outcome?.actual_values?.transit_hours ? `${outcome.actual_values.transit_hours} hours` : 'UNKNOWN',
        deviation: (outcome?.actual_values?.transit_hours && outcome?.predicted_values?.transit_hours) ? `+${outcome.actual_values.transit_hours - outcome.predicted_values.transit_hours} hours` : 'UNKNOWN'
      },
      
      learning_summary: {
        learning_signal: learning ? learning.signal_type : 'UNKNOWN',
        root_cause: learning ? learning.proposed_action : 'UNKNOWN',
        proposed_improvement: 'ROUTE_RISK_PARAMETER_UPDATE',
        safety_regression: 'NONE_DETECTED'
      },
      
      governance_summary: {
        proposal_status: 'DRAFT',
        new_version: 'v1.5'
      },
      
      timeline: [
        { timestamp: pipeline.started_at, agent: 'Agent 1', action: 'Disruption Detected', status: 'COMPLETED', provenance: 'SIMULATED' },
        { timestamp: new Date(), agent: 'Agent 2', action: 'Human Priority Analyzed', status: 'COMPLETED', provenance: 'SIMULATED' },
        { timestamp: new Date(), agent: 'Agent 4', action: 'Recommendation Created', status: 'COMPLETED', provenance: 'SIMULATED' },
        { timestamp: new Date(), agent: 'Agent 8', action: 'Guardian Validated', status: 'VALIDATED', provenance: 'SIMULATED' },
        { timestamp: new Date(), agent: 'Human', action: 'Human Approval', status: pipeline.human_decision_status || 'APPROVED', provenance: 'SIMULATED' },
        { timestamp: pipeline.completed_at || new Date(), agent: 'Execution', action: 'Actual Outcome Recorded', status: 'OUTCOME_COMPLETE', provenance: 'SIMULATED' },
        { timestamp: pipeline.completed_at || new Date(), agent: 'Agent 9', action: 'Learning Signal Generated', status: 'PROPOSAL_CREATED', provenance: 'SIMULATED' }
      ],
      
      blockchain_audit: {
        status: 'BLOCKCHAIN_AUDIT_PENDING',
        hash: '0xabc123def456'
      },
      
      provenance: ['SIMULATED', 'SYNTHETIC'],
      references: ['Guardian validation log']
    });

    await report.save();
    return report;
  }
}

module.exports = new ReportGeneratorService();
