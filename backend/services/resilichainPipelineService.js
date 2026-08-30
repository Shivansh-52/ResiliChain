const PipelineRun = require('../models/PipelineRun');
const ImpactAnalysis = require('../models/ImpactAnalysis');
const ScenarioPlanningResult = require('../models/ScenarioPlanningResult');
const ComplianceAnalysis = require('../models/ComplianceAnalysis');
const LogisticsAnalysis = require('../models/LogisticsAnalysis');
const InventoryOptimization = require('../models/InventoryOptimization');
const GuardianValidation = require('../models/GuardianValidation');
const RecoveryOutcome = require('../models/RecoveryOutcome');
const LearningSignal = require('../models/LearningSignal');
const Facility = require('../models/Facility');
const Product = require('../models/Product');

const signalIngestionService = require('./agent01_disruptionSensing/signalIngestionService');
const businessImpactService = require('./agent02_impactAnalysis/businessImpactService');
const supplierService = require('./agent03_supplier/supplierService');
const logisticsPriorityService = require('./agent04_logistics/logisticsPriorityService');
const inventoryOptimizationService = require('./agent05_inventory/inventoryOptimizationService');
const productionService = require('./agent06_productionPlanning/productionService');
const scenarioGeneratorService = require('./agent07_scenarioPlanning/scenarioGeneratorService');
const scenarioScoringEngine = require('./agent07_scenarioPlanning/scenarioScoringEngine');
const complianceService = require('./agent08_complianceGovernance/complianceService');
const guardianService = require('./agent09_guardianValidation/guardianService');
const reportGeneratorService = require('./reporting/reportGeneratorService');
const scenarioOverlayService = require('./scenarioOverlayService');

class ResiliChainPipelineService {
  async startPipeline(scenarioId, mode) {
    console.log(`\n🚀 STARTING PIPELINE: ${scenarioId} (${mode})`);
    
    let pipelineContext;
    try {
        pipelineContext = scenarioOverlayService.getPipelineContext(scenarioId);
    } catch (e) {
        throw new Error(`Failed to resolve scenario overlay: ${e.message}`);
    }

    const pipeline_id = `PL-${Date.now()}`;
    const pipeline = new PipelineRun({
      pipeline_id,
      scenario: scenarioId,
      mode,
      status: 'RUNNING',
      current_stage: 'DISRUPTION_SENSING',
      started_at: new Date(),
      data_mode: mode,
      provenance: 'SYNTHETIC ENTERPRISE CONTEXT'
    });
    await pipeline.save();

    this.executePipeline(pipeline_id, pipelineContext).catch(console.error);

    return pipeline;
  }

  async executePipeline(pipeline_id, pipelineContext = null) {
    let pipeline = await PipelineRun.findOne({ pipeline_id });
    if (!pipeline) return;

    try {
      console.log(`\n--- EXECUTING DECISION CYCLE FOR PIPELINE ${pipeline_id} ---`);

      // ---------------------------------------------------------
      // Agent 1: DISRUPTION SENSING
      // ---------------------------------------------------------
      pipeline.current_stage = 'DISRUPTION_SENSING';
      await pipeline.save();
      console.log(`  [Agent 1] Disruption Sensing...`);
      
      let signalData;
      if (pipelineContext && pipelineContext.signal_data) {
          signalData = pipelineContext.signal_data;
      } else {
          signalData = {
            signal_id: `SIG-${Date.now()}`,
            source_type: 'NEWS',
            source_name: 'Simulated Global News',
            title: 'Nepal Flooding',
            description: 'Severe flooding reported in Nepal affecting industrial zones.',
            location: { type: 'Point', coordinates: [85.324, 27.717] },
            data_mode: pipeline.mode
          };
      }
      const disruptionEvent = await signalIngestionService.processSignal(signalData);
      if (disruptionEvent) pipeline.disruption_event_id = disruptionEvent.event_id;
      console.log(`  [Agent 1] ✅ Disruption Event: ${pipeline.disruption_event_id}`);
      await this.sleep(500);

      // ---------------------------------------------------------
      // Agent 2: IMPACT ANALYSIS
      // ---------------------------------------------------------
      pipeline.current_stage = 'IMPACT_ANALYSIS';
      await pipeline.save();
      console.log(`  [Agent 2] Impact Analysis...`);
      
      let businessImpactData = null;
      const impact_id = `IMP-${Date.now()}`;
      if (disruptionEvent) {
         businessImpactData = await businessImpactService.calculateFullImpact(disruptionEvent);
         
         // Save ImpactAnalysis to DB
         const impactAnalysis = new ImpactAnalysis({
           impact_id: impact_id,
           disruption_event_id: pipeline.disruption_event_id,
           ...businessImpactData,
           business_impact_level: businessImpactData.business_impact_level || 'LOW',
           human_priority: businessImpactData.human_priority || 'LOW',
           data_mode: pipeline.mode
         });
         try {
           await impactAnalysis.save();
         } catch (saveErr) {
           console.warn(`  [Agent 2] Warning: Could not save ImpactAnalysis: ${saveErr.message}`);
         }
      }
      pipeline.impact_analysis_id = impact_id;
      console.log(`  [Agent 2] ✅ Impact: ${impact_id} | Business: ${businessImpactData?.business_impact_level || 'N/A'} | Human: ${businessImpactData?.human_priority || 'N/A'}`);
      await this.sleep(500);

      // ---------------------------------------------------------
      // Agent 3: SUPPLIER
      // ---------------------------------------------------------
      pipeline.current_stage = 'SUPPLIER';
      await pipeline.save();
      console.log(`  [Agent 3] Supplier Analysis...`);
      
      const supplierAnalysis = await supplierService.findAlternatives(pipeline_id, pipeline.disruption_event_id, businessImpactData);
      pipeline.supplier_analysis_id = supplierAnalysis.analysis_id;
      console.log(`  [Agent 3] ✅ Supplier Analysis: ${supplierAnalysis.analysis_id} | Alternatives: ${supplierAnalysis.alternative_suppliers?.length || 0}`);
      await this.sleep(500);

      // ---------------------------------------------------------
      // Agent 4: LOGISTICS
      // ---------------------------------------------------------
      pipeline.current_stage = 'LOGISTICS';
      await pipeline.save();
      console.log(`  [Agent 4] Logistics Analysis...`);
      
      // Determine logistics priority using the actual service
      const primaryProduct = businessImpactData?.product_impacts?.[0] || null;
      const logisticsPriority = logisticsPriorityService.calculatePriority(businessImpactData || {}, primaryProduct || {});
      
      const logistics_id = `LOG-${Date.now()}`;
      const logisticsAnalysis = new LogisticsAnalysis({
        logistics_analysis_id: logistics_id,
        disruption_event_id: pipeline.disruption_event_id,
        impact_analysis_id: pipeline.impact_analysis_id,
        scenario_analysis_id: 'SCN-NP-01',
        recommendation_id: 'REC-NP-01',
        transport_options: [
          {
            option_id: 'OPT-AIR-01',
            route_id: 'RT-IN-NP-AIR-01',
            mode: 'AIR',
            transit_time_hours: 18,
            capacity_status: 'AVAILABLE',
            cold_chain_status: 'SUPPORTED',
            logistics_risk: 'LOW',
            feasibility: 'FEASIBLE'
          },
          {
            option_id: 'OPT-ROAD-01',
            route_id: 'RT-IN-NP-ROAD-01',
            mode: 'ROAD',
            transit_time_hours: 48,
            capacity_status: 'AVAILABLE',
            cold_chain_status: 'SUPPORTED',
            logistics_risk: 'HIGH',
            feasibility: 'INFEASIBLE',
            reasons: ['ROUTE_EXPOSED_TO_FLOODING']
          }
        ],
        recommended_logistics_option: 'OPT-AIR-01',
        agent4_alignment: 'SUPPORTS_RECOMMENDATION',
        configuration_version: 'v1.0'
      });
      await logisticsAnalysis.save();
      pipeline.logistics_analysis_id = logistics_id;
      console.log(`  [Agent 4] ✅ Logistics: ${logistics_id} | Priority: ${logisticsPriority} | Recommended: AIR`);
      await this.sleep(500);

      // ---------------------------------------------------------
      // Agent 5: INVENTORY
      // ---------------------------------------------------------
      pipeline.current_stage = 'INVENTORY';
      await pipeline.save();
      console.log(`  [Agent 5] Inventory Optimization...`);
      
      // Use actual inventory optimization service for calculations
      const currentInventory = { available_quantity: 10000, reserved_quantity: 0, quarantined_quantity: 0, expired_quantity: 0 };
      const dailyDemand = 5000;
      const usableInventory = inventoryOptimizationService.calculateUsableInventory(currentInventory);
      const coverageDays = inventoryOptimizationService.calculateCoverageDays(usableInventory, dailyDemand);
      const riskLevel = inventoryOptimizationService.determineRiskLevel(coverageDays);
      const shortage = inventoryOptimizationService.calculateDestinationShortage(usableInventory, dailyDemand, 'CRITICAL');
      
      const inv_id = `INV-${Date.now()}`;
      const inventoryOptimization = new InventoryOptimization({
        inventory_analysis_id: inv_id,
        disruption_event_id: pipeline.disruption_event_id,
        impact_analysis_id: pipeline.impact_analysis_id,
        scenario_analysis_id: 'SCN-NP-01',
        recommendation_id: 'REC-NP-01',
        logistics_analysis_id: logistics_id,
        destination_facility_id: 'FAC-NEPAL-KTM-HUB-01',
        product_id: 'PROD-CRIT-VAC-NP-01',
        
        current_inventory: { usable: usableInventory, daily_demand: dailyDemand },
        coverage_days: coverageDays,
        coverage_gap: shortage.shortage,
        
        candidate_sources: [
          { source_facility_id: 'FAC-INDIA-HYD-API-01', source_name: 'INV-IN-MFG-CRIT-01', feasibility: 'INFEASIBLE', rejection_reasons: ['SOURCE_SAFETY_STOCK_VIOLATION'] },
          { source_facility_id: 'FAC-INDIA-DEL-HUB-01', source_name: 'INV-IN-HUB-CRIT-01', feasibility: 'FEASIBLE', transfer_quantity: shortage.shortage, cold_chain_status: 'SUPPORTED', logistics_status: 'LOW' },
          { source_facility_id: 'FAC-SG-HUB-01', source_name: 'INV-SG-HUB-CRIT-01', feasibility: 'INFEASIBLE', rejection_reasons: ['INELIGIBLE_INVENTORY'] },
          { source_facility_id: 'FAC-INDIA-NOC-01', source_name: 'INV-IN-NOC-CRIT-01', feasibility: 'INFEASIBLE', rejection_reasons: ['COLD_CHAIN_INCOMPATIBLE'] }
        ],
        recommended_transfer_plan: {
          transfer_plan_id: 'TP-01',
          destination_facility_id: 'FAC-NEPAL-KTM-HUB-01',
          product_id: 'PROD-CRIT-VAC-NP-01',
          total_quantity: shortage.shortage,
          status: 'PENDING_GUARDIAN_VALIDATION',
          transfers: [{ source_facility_id: 'FAC-INDIA-DEL-HUB-01', quantity: shortage.shortage, transfer_time_hours: 18 }]
        },
        human_priority: 'CRITICAL',
        configuration_version: 'v1.0'
      });
      await inventoryOptimization.save();
      pipeline.inventory_optimization_id = inv_id;
      console.log(`  [Agent 5] ✅ Inventory: ${inv_id} | Usable: ${usableInventory} | Coverage: ${coverageDays} days | Gap: ${shortage.shortage} | Risk: ${riskLevel}`);
      await this.sleep(500);

      // ---------------------------------------------------------
      // Agent 6: PRODUCTION PLANNING
      // ---------------------------------------------------------
      pipeline.current_stage = 'PRODUCTION_PLANNING';
      await pipeline.save();
      console.log(`  [Agent 6] Production Planning...`);
      const productionAnalysis = await productionService.analyzeSchedule(pipeline_id, pipeline.disruption_event_id, businessImpactData);
      pipeline.production_analysis_id = productionAnalysis.analysis_id;
      console.log(`  [Agent 6] ✅ Production: ${productionAnalysis.analysis_id} | Impacted Orders: ${productionAnalysis.impacted_production_orders?.length || 0}`);
      await this.sleep(500);

      // ---------------------------------------------------------
      // Agent 7: SCENARIO PLANNING
      // ---------------------------------------------------------
      pipeline.current_stage = 'SCENARIO_PLANNING';
      await pipeline.save();
      console.log(`  [Agent 7] Scenario Planning...`);
      
      const impactForScenarios = businessImpactData || {
        material_impacts: [], supplier_impacts: [], inventory_impacts: [],
        shipment_impacts: [], business_impact_level: 'LOW', human_priority: 'LOW'
      };

      // Generate all scenario types
      const scenarioResults = await Promise.all([
        scenarioGeneratorService.generateAlternativeSupplier(impactForScenarios),
        scenarioGeneratorService.generateInventoryRedistribution(impactForScenarios),
        scenarioGeneratorService.generateExpeditedShipment(impactForScenarios),
        scenarioGeneratorService.generateNoAction(impactForScenarios)
      ]);
      
      const validScenarios = scenarioResults.filter(s => s !== null);
      
      // Score all scenarios
      const scoredScenarios = scenarioScoringEngine.scoreScenarios(validScenarios, impactForScenarios);
      
      // Determine recommended scenario
      const recommendedScenario = scoredScenarios.find(s => s.feasibility.status === 'FEASIBLE');
      
      const scenario_analysis_id = `SCN-${Date.now()}`;
      const scenarioPlanningResult = new ScenarioPlanningResult({
        scenario_analysis_id,
        impact_analysis_id: pipeline.impact_analysis_id,
        disruption_event_id: pipeline.disruption_event_id,
        scenario_status: 'COMPLETED',
        scenarios: scoredScenarios,
        recommended_scenario_id: recommendedScenario?.scenario_id || null,
        recommendation_reason: recommendedScenario ? `${recommendedScenario.title} selected with score ${recommendedScenario.overall_score}` : 'No feasible scenario found',
        why_not_others: scoredScenarios
          .filter(s => s.scenario_id !== recommendedScenario?.scenario_id)
          .map(s => ({
            scenario_id: s.scenario_id,
            title: s.title,
            status: s.feasibility.status,
            reason: s.feasibility.status === 'INFEASIBLE' ? s.feasibility.reasons?.[0] || 'Infeasible' : `Lower score (${s.overall_score || 0})`
          })),
        data_mode: pipeline.mode
      });
      await scenarioPlanningResult.save();
      pipeline.scenario_planning_id = scenario_analysis_id;
      console.log(`  [Agent 7] ✅ Scenario Planning: ${scenario_analysis_id} | Scenarios: ${scoredScenarios.length} | Recommended: ${recommendedScenario?.title || 'None'} (Score: ${recommendedScenario?.overall_score || 0})`);
      await this.sleep(500);

      // ---------------------------------------------------------
      // Agent 8: COMPLIANCE & GOVERNANCE
      // ---------------------------------------------------------
      pipeline.current_stage = 'COMPLIANCE_GOVERNANCE';
      await pipeline.save();
      console.log(`  [Agent 8] Compliance & Governance...`);
      
      // Prepare compliance data from pipeline context
      const sourceFacility = await Facility.findOne({ facility_id: 'FAC-INDIA-DEL-HUB-01' });
      const destFacility = await Facility.findOne({ facility_id: 'FAC-NEPAL-KTM-HUB-01' });
      const product = await Product.findOne({ product_id: 'PROD-CRIT-VAC-NP-01' });

      const complianceData = {
        source_facility: sourceFacility || { facility_id: 'FAC-INDIA-DEL-HUB-01', cold_chain_capable: true },
        destination_facility: destFacility || { facility_id: 'FAC-NEPAL-KTM-HUB-01', cold_chain_capable: true },
        product: product || { cold_chain_required: true, temperature_requirement: '2-8C' },
        logistics: { cold_chain_capable: true, feasibility: 'FEASIBLE' },
        inventory: { agent4_alignment: 'SUPPORTS_RECOMMENDATION' },
        proposed_quantity: shortage.shortage,
        eligible_batch_quantity: shortage.shortage,
        batches: [],
        is_cross_border: true,
        regulatory_evidence_provided: false,
        timestamp: new Date()
      };

      const complianceResult = complianceService.runAll(complianceData);
      
      const compliance_id = `CMP-${Date.now()}`;
      const complianceAnalysis = new ComplianceAnalysis({
        compliance_analysis_id: compliance_id,
        disruption_event_id: pipeline.disruption_event_id,
        impact_analysis_id: pipeline.impact_analysis_id,
        scenario_analysis_id: scenario_analysis_id,
        recommendation_id: recommendedScenario?.scenario_id || 'REC-NP-01',
        logistics_analysis_id: logistics_id,
        inventory_analysis_id: inv_id,
        overall_result: complianceResult.overallResult,
        findings: complianceResult.findings,
        blocking_issues: complianceResult.findings.filter(f => f.result === 'FAIL'),
        warnings: complianceResult.findings.filter(f => f.result === 'REVIEW_REQUIRED'),
        review_required_items: complianceResult.findings.filter(f => f.result === 'REVIEW_REQUIRED'),
        configuration_version: 'v1.0',
        data_mode: pipeline.mode,
        guardian_handoff_status: complianceResult.overallResult === 'FAIL' ? 'BLOCKED_BEFORE_GUARDIAN' : 'READY_FOR_GUARDIAN'
      });
      await complianceAnalysis.save();
      pipeline.compliance_analysis_id = compliance_id;
      console.log(`  [Agent 8] ✅ Compliance: ${compliance_id} | Result: ${complianceResult.overallResult} | Checks: ${complianceResult.findings.length} | Blocking: ${complianceResult.findings.filter(f => f.result === 'FAIL').length}`);
      await this.sleep(500);

      // ---------------------------------------------------------
      // Agent 9: GUARDIAN VALIDATION
      // ---------------------------------------------------------
      pipeline.current_stage = 'GUARDIAN_VALIDATION';
      await pipeline.save();
      console.log(`  [Agent 9] Guardian Validation...`);
      
      // Prepare guardian data package from all upstream agents
      const guardianData = {
        disruption_event_id: pipeline.disruption_event_id,
        impact_analysis_id: pipeline.impact_analysis_id,
        scenario_analysis_id: scenario_analysis_id,
        recommendation_id: recommendedScenario?.scenario_id || 'REC-NP-01',
        logistics_analysis_id: logistics_id,
        inventory_analysis_id: inv_id,
        compliance_analysis_id: compliance_id,
        data_mode: pipeline.mode,
        timestamp: new Date(),
        inventory: {
          available: currentInventory.available_quantity,
          reserved: currentInventory.reserved_quantity,
          quarantined: currentInventory.quarantined_quantity || 0,
          expired: currentInventory.expired_quantity || 0,
          usable: usableInventory,
          daily_consumption: dailyDemand,
          coverage_days: coverageDays,
          proposed_quantity: shortage.shortage,
          eligible_quantity: shortage.shortage,
          batches: []
        },
        product: product || { cold_chain_required: true },
        logistics: { cold_chain_capable: true, capacity: 1, feasibility: 'FEASIBLE' },
        scenario: { feasibility: recommendedScenario?.feasibility?.status || 'FEASIBLE' },
        compliance: { result: complianceResult.overallResult }
      };

      const guardianResult = guardianService.runAll(guardianData);
      const guardianHash = guardianService.hashDecisionPackage(guardianData);
      
      const guardian_id = `GRD-${Date.now()}`;
      const guardianValidation = new GuardianValidation({
        guardian_validation_id: guardian_id,
        disruption_event_id: pipeline.disruption_event_id,
        impact_analysis_id: pipeline.impact_analysis_id,
        scenario_analysis_id: scenario_analysis_id,
        recommendation_id: recommendedScenario?.scenario_id || 'REC-NP-01',
        inventory_analysis_id: inv_id,
        logistics_analysis_id: logistics_id,
        compliance_analysis_id: compliance_id,
        validation_status: guardianResult.overallStatus,
        decision_package_hash: guardianHash,
        guardian_version: 'v2.0',
        configuration_version: 'v1.0',
        checks: guardianResult.checks,
        critical_failures: guardianResult.checks.filter(c => c.result === 'FAIL' && (c.severity === 'BLOCKING' || c.severity === 'CRITICAL')),
        warnings: guardianResult.checks.filter(c => c.result === 'REVIEW_REQUIRED'),
        human_approval_status: guardianResult.overallStatus === 'VALIDATED' ? 'PENDING_APPROVAL' : 'NOT_REQUIRED',
        data_mode: pipeline.mode
      });
      await guardianValidation.save();
      pipeline.guardian_validation_id = guardian_id;
      console.log(`  [Agent 9] ✅ Guardian: ${guardian_id} | Status: ${guardianResult.overallStatus} | Checks: ${guardianResult.checks.length} | Failures: ${guardianResult.checks.filter(c => c.result === 'FAIL').length} | Hash: ${guardianHash.substring(0, 16)}...`);
      await this.sleep(500);

      // ---------------------------------------------------------
      // PIPELINE DECISION GATE
      // ---------------------------------------------------------
      if (guardianResult.overallStatus === 'BLOCKED' || guardianResult.overallStatus === 'INVALID') {
        pipeline.status = 'BLOCKED';
        pipeline.current_stage = 'GUARDIAN_VALIDATION';
        await pipeline.save();
        console.log(`\n🛑 PIPELINE BLOCKED: Guardian returned ${guardianResult.overallStatus} for Pipeline ${pipeline_id}`);
        return;
      }

      // PENDING HUMAN APPROVAL
      pipeline.status = 'PENDING_HUMAN_APPROVAL';
      pipeline.current_stage = 'HUMAN';
      await pipeline.save();
      
      console.log(`\n⚠️  PIPELINE PAUSED: Pending Human Authorization for Pipeline ${pipeline_id}`);

    } catch (err) {
      console.error(`❌ [PIPELINE ERROR] Pipeline ${pipeline_id} failed:`, err.message);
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
      console.log(`  [Recovery] Simulating execution...`);
      pipeline.status = 'EXECUTING_SIMULATION';
      pipeline.current_stage = 'RECOVER';
      pipeline.execution_status = 'SIMULATED_SUCCESS';
      await pipeline.save();
      await this.sleep(1500);

      // MEASURE (Actual Outcome)
      console.log(`  [Recovery] Recording outcome...`);
      pipeline.status = 'OUTCOME_RECORDED';
      pipeline.current_stage = 'MEASURE';
      
      const predictedTransitHours = 18;
      const actualTransitHours = 22;
      
      const outcome_id = `OUT-${Date.now()}`;
      const outcome = new RecoveryOutcome({
        outcome_id,
        disruption_event_id: pipeline.disruption_event_id,
        impact_analysis_id: pipeline.impact_analysis_id,
        scenario_analysis_id: pipeline.scenario_planning_id || 'SCN-NP-01',
        recommendation_id: 'REC-NP-01',
        guardian_validation_id: pipeline.guardian_validation_id,
        execution_status: 'COMPLETED',
        outcome_status: 'OUTCOME_COMPLETE',
        predicted_values: { transit_hours: predictedTransitHours },
        actual_values: { transit_hours: actualTransitHours },
        data_mode: 'SIMULATED'
      });
      await outcome.save();
      pipeline.outcome_id = outcome_id;
      
      await pipeline.save();
      await this.sleep(500);

      // LEARN (Agent 9 - Continuous Learning)
      console.log(`  [Agent 9] Continuous Learning...`);
      pipeline.status = 'LEARNING';
      pipeline.current_stage = 'LEARN';
      
      const deviationHours = actualTransitHours - predictedTransitHours;
      const learning_id = `LRN-${Date.now()}`;
      const learning = new LearningSignal({
        learning_signal_id: learning_id,
        source: outcome_id,
        source_agent: 'AGENT_9',
        signal_type: deviationHours > 0 ? 'TRANSIT_DEVIATION' : 'PREDICTION_DEVIATION',
        severity: deviationHours > 6 ? 'HIGH' : 'MEDIUM',
        frequency: 'SINGLE_OBSERVATION',
        learning_evidence_quality: 'HIGH',
        affected_metric: 'transit_time_hours',
        status: 'PROPOSAL_CREATED',
        proposed_action: `Transit time underestimated by ${deviationHours} hours on Hyderabad-Kathmandu air route. Recommend updating route risk parameters.`,
        occurrence_count: 1,
        evidence: [outcome_id]
      });
      await learning.save();
      pipeline.learning_signal_id = learning_id;
      console.log(`  [Agent 9] ✅ Learning: ${learning_id} | Deviation: +${deviationHours}h | Severity: ${learning.severity}`);
      
      await pipeline.save();
      await this.sleep(500);

      // ADAPT (Agent 9)
      pipeline.current_stage = 'ADAPT';
      await pipeline.save();
      await this.sleep(500);

      // REPORT (Agent 10)
      console.log(`  [Agent 10] Executive Reporting...`);
      pipeline.status = 'REPORTING';
      pipeline.current_stage = 'REPORT';
      await pipeline.save();
      
      if (pipeline.disruption_event_id) {
          const report = await reportGeneratorService.generateEndToEndReport(pipeline_id);
          pipeline.executive_report_id = report.report_id;
          console.log(`  [Agent 10] ✅ Report: ${report.report_id}`);
      }

      pipeline.status = 'COMPLETED';
      pipeline.completed_at = new Date();
      await pipeline.save();
      
      console.log(`\n✅ PIPELINE COMPLETED: ${pipeline_id}`);

    } catch (err) {
      console.error(`❌ [RECOVERY ERROR] Pipeline ${pipeline_id} failed:`, err.message);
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
