const ProductionAnalysis = require('../../models/ProductionAnalysis');
const ProductionOrder = require('../../models/ProductionOrder');
const Facility = require('../../models/Facility');

class ProductionService {
  async analyzeSchedule(pipelineId, disruptionEventId, businessImpactData) {
    const analysis_id = `PA-${Date.now()}`;

    // Extract impacted production orders from businessImpactData
    const impactedProductions = businessImpactData?.production_impacts || [];
    
    let impacted_production_orders = [];
    let rescheduling_options = [];

    for (const po of impactedProductions) {
      impacted_production_orders.push({
        production_order_id: po.production_order_id,
        facility_id: po.facility_id,
        product_id: po.product_id,
        original_start_date: po.scheduled_start_date,
        original_end_date: po.scheduled_end_date,
        shortfall_reason: 'Material shortage due to supplier disruption'
      });

      // Find alternative facilities capable of producing this product
      // Mock logic: Just pick another manufacturing facility if available
      const altFacilities = await Facility.find({
        facility_type: 'MANUFACTURING',
        facility_id: { $ne: po.facility_id }
      });

      if (altFacilities.length > 0) {
        const altFacility = altFacilities[0];
        
        // Push a rescheduling option
        rescheduling_options.push({
          production_order_id: po.production_order_id,
          proposed_facility_id: altFacility.facility_id,
          proposed_start_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // Shift by 2 days
          proposed_end_date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
          estimated_cost_impact: Math.random() * 50000 + 10000,
          feasibility_score: 0.78
        });
      }
    }

    const analysis = new ProductionAnalysis({
      analysis_id,
      pipeline_id: pipelineId,
      disruption_event_id: disruptionEventId,
      impacted_production_orders,
      rescheduling_options
    });

    await analysis.save();
    return analysis;
  }
}

module.exports = new ProductionService();
