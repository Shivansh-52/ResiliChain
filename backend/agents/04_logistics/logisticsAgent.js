const LogisticsAnalysis = require('../../models/LogisticsAnalysis');
const LogisticsRoute = require('../../models/LogisticsRoute');
const TransportOption = require('../../models/TransportOption');
const Shipment = require('../../models/Shipment');
const ImpactAnalysis = require('../../models/ImpactAnalysis');
const ScenarioPlanningResult = require('../../models/ScenarioPlanningResult');
const SmartRecommendation = require('../../models/SmartRecommendation');
const Product = require('../../models/Product');
const rules = require('../../config/logisticsRules');
const priorityService = require('../../services/agent04_logistics/logisticsPriorityService');
const riskService = require('../../services/agent04_logistics/logisticsRiskService');

class LogisticsAgent {
  async generateLogisticsAnalysis(scenarioAnalysisId) {
    try {
      // 1. Load context
      const scenarioResult = await ScenarioPlanningResult.findOne({ scenario_analysis_id: scenarioAnalysisId });
      if (!scenarioResult) throw new Error("Scenario analysis not found");

      const recommendation = await SmartRecommendation.findOne({ scenario_analysis_id: scenarioAnalysisId }).sort({ created_at: -1 });
      if (!recommendation) throw new Error("Smart Recommendation not found");

      const impact = await ImpactAnalysis.findOne({ impact_id: scenarioResult.impact_analysis_id });
      if (!impact) throw new Error("Impact analysis not found");

      // Usually Agent 2 sets affected_shipments in shipment_impacts.
      let shipmentId = null;
      if (impact.shipment_impacts && impact.shipment_impacts.length > 0) {
        shipmentId = impact.shipment_impacts[0].shipment_id || impact.shipment_impacts[0];
      } else if (impact.product_impacts && impact.product_impacts.length > 0) {
        shipmentId = impact.product_impacts[0].shipment_id || null;
      }

      let shipment = null;
      let product = null;
      if (shipmentId) {
        shipment = await Shipment.findOne({ shipment_id: shipmentId });
        if (shipment) {
          product = await Product.findOne({ product_id: shipment.product_id });
        }
      }

      // 2. Identify Priority
      const priority = priorityService.calculatePriority(impact, product);
      const isCriticalProduct = priority === 'CRITICAL';
      const coldChainRequired = shipment ? (shipment.cold_chain_required || shipment.temperature_sensitive) : false;

      // 3. Find configured Transport Options for the shipment's origin -> dest
      let options = [];
      if (shipment) {
        const transportOptions = await TransportOption.find({
          origin_facility_id: shipment.origin_facility_id,
          destination_facility_id: shipment.destination_facility_id
        });

        // 4. Evaluate each option
        for (const opt of transportOptions) {
          let feasibility = 'FEASIBLE';
          let reasons = [];
          
          // Capacity Check
          let capacity_status = 'AVAILABLE';
          if (opt.available_capacity_units < shipment.quantity) {
            capacity_status = 'INSUFFICIENT';
            feasibility = 'INFEASIBLE';
            reasons.push('INSUFFICIENT_TRANSPORT_CAPACITY');
          }

          // Cold Chain Check
          let cold_chain_status = 'UNKNOWN';
          if (coldChainRequired) {
            if (opt.cold_chain_supported) {
              cold_chain_status = 'SUPPORTED';
            } else {
              cold_chain_status = 'INCOMPATIBLE';
              feasibility = 'INFEASIBLE';
              reasons.push('COLD_CHAIN_INCOMPATIBLE');
            }
          } else {
             cold_chain_status = 'SUPPORTED'; // trivial pass
          }

          // Recovery Time & Deadline
          const recovery_time = opt.transit_time_hours + (opt.handling_time_hours || 0);
          
          // Let's assume a strict deadline of 48 hrs for critical, 168 for others
          const deadlineHours = isCriticalProduct ? 48 : 168;
          let deadline_status = 'ON_TIME';
          if (recovery_time > deadlineHours) {
            deadline_status = 'LATE';
            if (rules.hard_deadline || isCriticalProduct) {
               feasibility = 'INFEASIBLE';
               reasons.push('DEADLINE_MISSED');
            } else {
               deadline_status = 'AT_RISK';
               reasons.push('HIGH_DELAY_RISK');
               if (feasibility === 'FEASIBLE') feasibility = 'REQUIRES_REVIEW';
            }
          }

          // Risk Eval
          const riskCalc = riskService.calculateRisk({}, opt, null);

          options.push({
            option_id: opt.transport_option_id,
            mode: opt.mode,
            transit_time_hours: recovery_time,
            deadline_status,
            capacity_status,
            cold_chain_status,
            logistics_risk: riskCalc.overall_logistics_risk,
            cost: { value: opt.indicative_cost, currency: opt.currency, type: opt.cost_type },
            feasibility,
            reasons
          });
        }
      }

      // 5. Agent 4 Alignment
      let agent4Alignment = 'NOT_APPLICABLE';
      const agent4Primary = recommendation.primary_recommendation ? recommendation.primary_recommendation.scenario_type : null;
      
      if (agent4Primary === 'EXPEDITED_SHIPMENT' && options.length > 0) {
        // Did we find any FEASIBLE options?
        const feasibleOptions = options.filter(o => o.feasibility === 'FEASIBLE');
        if (feasibleOptions.length > 0) {
          agent4Alignment = 'SUPPORTS_RECOMMENDATION';
        } else {
          agent4Alignment = 'CONFLICTS_WITH_RECOMMENDATION';
        }
      } else if (agent4Primary === 'ALTERNATIVE_APPROVED_SUPPLIER') {
        agent4Alignment = 'NOT_APPLICABLE';
      } else if (options.length === 0 && shipment) {
        agent4Alignment = 'INSUFFICIENT_DATA';
      }

      // 6. Save Analysis
      const analysis = new LogisticsAnalysis({
        logistics_analysis_id: `LOG-ANALYSIS-${Date.now()}`,
        disruption_event_id: impact.disruption_event_id,
        impact_analysis_id: impact.impact_id,
        scenario_analysis_id: scenarioAnalysisId,
        recommendation_id: recommendation.recommendation_id,
        shipment_id: shipmentId,
        current_logistics: shipment ? {
           mode: shipment.transport_mode,
           status: shipment.status,
           expected_arrival: shipment.expected_arrival
        } : null,
        transport_options: options,
        agent4_alignment: agent4Alignment,
        configuration_version: rules.version
      });

      await analysis.save();
      return analysis;

    } catch (error) {
      console.error("Logistics Agent Error:", error);
      throw error;
    }
  }
}

module.exports = new LogisticsAgent();
