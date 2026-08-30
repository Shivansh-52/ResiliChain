const InventoryOptimization = require('../../models/InventoryOptimization');
const Inventory = require('../../models/Inventory');
const Batch = require('../../models/Batch');
const Demand = require('../../models/Demand');
const Product = require('../../models/Product');
const LogisticsAnalysis = require('../../models/LogisticsAnalysis');
const SmartRecommendation = require('../../models/SmartRecommendation');
const ImpactAnalysis = require('../../models/ImpactAnalysis');
const rules = require('../../config/inventoryRules');
const optimizationService = require('../../services/agent05_inventory/inventoryOptimizationService');

class InventoryAgent {
  async runOptimization(scenarioAnalysisId) {
    try {
      // 1. Load Context
      const recommendation = await SmartRecommendation.findOne({ scenario_analysis_id: scenarioAnalysisId }).sort({ created_at: -1 });
      if (!recommendation) throw new Error("Smart Recommendation not found");
      
      const impact = await ImpactAnalysis.findOne({ impact_id: recommendation.impact_analysis_id });
      if (!impact) throw new Error("Impact analysis not found");
      
      const logistics = await LogisticsAnalysis.findOne({ scenario_analysis_id: scenarioAnalysisId }).sort({ created_at: -1 });
      
      // Get destination info (simplified for demo: assuming single primary destination from Agent 2)
      let destinationFacilityId = impact.facility_id || (impact.product_impacts?.[0]?.facility_id) || "UNKNOWN_DEST";
      // Temporary fallback because Agent 2 structure varies
      if (destinationFacilityId === "UNKNOWN_DEST") {
         const destInv = await Inventory.findOne({ available_quantity: { $lt: 5000 } });
         if (destInv) destinationFacilityId = destInv.facility_id;
      }

      let productId = impact.product_impacts?.[0]?.product_id || null;
      if (!productId) {
         const p = await Product.findOne({});
         if (p) productId = p.product_id;
      }
      const product = await Product.findOne({ product_id: productId });
      
      // 2. Destination Inventory
      const destInv = await Inventory.findOne({ facility_id: destinationFacilityId, product_id: productId });
      if (!destInv) throw new Error("INVENTORY_DATA_UNAVAILABLE");
      
      const usable = optimizationService.calculateUsableInventory(destInv);
      const coverage = optimizationService.calculateCoverageDays(usable, destInv.daily_consumption);
      const risk = optimizationService.determineRiskLevel(coverage);
      const shortageData = optimizationService.calculateDestinationShortage(usable, destInv.daily_consumption, impact.human_priority || 'NORMAL');
      
      // 3. Find Candidate Sources
      const allInventories = await Inventory.find({ product_id: productId, facility_id: { $ne: destinationFacilityId } });
      let candidates = [];
      
      for (const src of allInventories) {
        const srcUsable = optimizationService.calculateUsableInventory(src);
        const surplus = optimizationService.calculateSourceSurplus(srcUsable, src.safety_stock, src.daily_consumption);
        const currentCoverage = optimizationService.calculateCoverageDays(srcUsable, src.daily_consumption);
        
        let feasibility = 'FEASIBLE';
        let reasons = [];
        
        if (surplus <= 0) {
          feasibility = 'INFEASIBLE';
          reasons.push('SOURCE_SAFETY_STOCK_VIOLATION');
        }
        
        // Cold chain
        if (product && product.cold_chain_required && !src.cold_chain_supported) {
          feasibility = 'INFEASIBLE';
          reasons.push('COLD_CHAIN_INCOMPATIBLE');
        }
        
        // Batch / Expiry check
        let expiryStatus = 'VALID';
        const batches = await Batch.find({ facility_id: src.facility_id, product_id: productId });
        if (batches.length > 0) {
          // Simplistic check: if all expired
          const hasReleased = batches.some(b => b.quality_status === 'RELEASED');
          if (!hasReleased) {
            feasibility = 'INFEASIBLE';
            reasons.push('INELIGIBLE_INVENTORY');
            expiryStatus = 'EXPIRED';
          }
        }
        
        // Transfer calculations
        const transferQty = Math.min(surplus, shortageData.shortage);
        const sourceAfterUsable = srcUsable - transferQty;
        const sourceAfterCoverage = optimizationService.calculateCoverageDays(sourceAfterUsable, src.daily_consumption);
        
        const destAfterUsable = usable + transferQty;
        const destAfterCoverage = optimizationService.calculateCoverageDays(destAfterUsable, destInv.daily_consumption);
        
        candidates.push({
          source_facility_id: src.facility_id,
          source_name: `Warehouse ${src.facility_id}`,
          usable_inventory: srcUsable,
          safety_stock: src.safety_stock,
          transferable_surplus: surplus,
          daily_demand: src.daily_consumption,
          current_coverage_days: currentCoverage,
          projected_coverage_days: sourceAfterCoverage,
          transfer_quantity: transferQty,
          destination_coverage_before: coverage,
          destination_coverage_after: destAfterCoverage,
          expiry_status: expiryStatus,
          cold_chain_status: src.cold_chain_supported ? 'SUPPORTED' : 'UNSUPPORTED',
          logistics_status: logistics ? logistics.logistics_risk || 'UNKNOWN' : 'UNKNOWN',
          feasibility,
          rejection_reasons: reasons,
          optimization_score: 0,
          transfer_time_hours: 48 // Default assumed time
        });
      }
      
      // Score candidates
      let bestCandidate = null;
      let highestScore = -1;
      for (const c of candidates) {
        if (c.feasibility === 'FEASIBLE') {
           c.optimization_score = optimizationService.scoreCandidate(c, shortageData.shortage, impact.human_priority);
           if (c.optimization_score > highestScore) {
             highestScore = c.optimization_score;
             bestCandidate = c;
           }
        }
      }
      
      // Build Transfer Plan
      let plan = null;
      if (bestCandidate) {
        plan = {
          transfer_plan_id: `TRF-${Date.now()}`,
          destination_facility_id: destinationFacilityId,
          product_id: productId,
          transfers: [{
            source_facility_id: bestCandidate.source_facility_id,
            quantity: bestCandidate.transfer_quantity,
            batch_ids: [],
            transfer_time_hours: bestCandidate.transfer_time_hours,
            logistics_analysis_id: logistics ? logistics.logistics_analysis_id : null
          }],
          total_quantity: bestCandidate.transfer_quantity,
          destination_coverage_before: coverage,
          destination_coverage_after: bestCandidate.destination_coverage_after,
          remaining_gap: Math.max(0, shortageData.shortage - bestCandidate.transfer_quantity),
          feasibility: bestCandidate.transfer_quantity < shortageData.shortage ? 'PARTIAL_RECOVERY' : 'FEASIBLE',
          status: 'PENDING_COMPLIANCE_REVIEW'
        };
      }
      
      // Agent 4 alignment
      let agent4_alignment = 'NOT_APPLICABLE';
      if (recommendation.primary_recommendation?.scenario_type === 'INVENTORY_REDISTRIBUTION') {
        if (bestCandidate) {
          agent4_alignment = 'SUPPORTS_RECOMMENDATION';
        } else {
          agent4_alignment = 'CONFLICTS_WITH_RECOMMENDATION';
        }
      }

      const analysis = new InventoryOptimization({
        inventory_analysis_id: `INV-OPT-${Date.now()}`,
        disruption_event_id: impact.disruption_event_id,
        impact_analysis_id: impact.impact_id,
        scenario_analysis_id: scenarioAnalysisId,
        recommendation_id: recommendation.recommendation_id,
        logistics_analysis_id: logistics ? logistics.logistics_analysis_id : null,
        destination_facility_id: destinationFacilityId,
        product_id: productId,
        current_inventory: destInv,
        inventory_risk: risk,
        coverage_days: coverage,
        coverage_gap: shortageData.shortage > 0 ? (shortageData.required_coverage_days - coverage) : 0,
        candidate_sources: candidates,
        recommended_transfer_plan: plan,
        human_priority: impact.human_priority || 'NORMAL',
        agent4_alignment,
        configuration_version: rules.version
      });
      
      await analysis.save();

      // 4. Prepare Agent 7 (Compliance) Handoff Payload
      const compliancePayload = plan ? {
        product_id: productId,
        source_facility_id: plan.transfers[0].source_facility_id,
        destination_facility_id: destinationFacilityId,
        transfer_quantity: plan.transfers[0].quantity,
        logistics_status: logistics ? logistics.logistics_risk : 'UNKNOWN',
        data_provenance: 'SYNTHETIC_ENTERPRISE_POLICY',
        configuration_version: rules.version,
        agent4_alignment,
        compliance_review_status: 'PENDING_COMPLIANCE_REVIEW'
      } : null;

      // 5. Prepare Agent 8 / Blockchain Audit Payload
      const blockchainPayload = plan ? {
        event_type: "INVENTORY_TRANSFER_PLAN_CREATED",
        inventory_analysis_id: analysis.inventory_analysis_id,
        transfer_plan_id: plan.transfer_plan_id,
        source_ids: [plan.transfers[0].source_facility_id],
        destination_id: destinationFacilityId,
        product_id: productId,
        quantities: [plan.transfers[0].quantity],
        configuration_version: rules.version,
        data_provenance: 'SYNTHETIC',
        timestamp: new Date().toISOString()
      } : null;

      // Append payloads to result (not saved to DB directly to keep schema clean)
      const resultObj = analysis.toObject();
      resultObj.compliance_payload = compliancePayload;
      resultObj.blockchain_payload = blockchainPayload;

      return resultObj;

    } catch (e) {
      console.error("Inventory Agent Error:", e);
      throw e;
    }
  }
}

module.exports = new InventoryAgent();
