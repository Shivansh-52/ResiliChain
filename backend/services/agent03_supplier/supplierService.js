const SupplierAnalysis = require('../../models/SupplierAnalysis');
const Supplier = require('../../models/Supplier');

class SupplierService {
  async findAlternatives(pipelineId, disruptionEventId, businessImpactData) {
    const analysis_id = `SA-${Date.now()}`;
    
    // Extract impacted materials from businessImpactData
    // We expect businessImpactData.material_impacts to be an array of materials
    const impactedMaterials = businessImpactData?.material_impacts || [];
    
    let impacted_materials_summary = [];
    let alternative_suppliers = [];

    // Synthesize alternatives for each impacted material
    for (const material of impactedMaterials) {
      impacted_materials_summary.push({
        material_id: material.material_id,
        current_supplier_id: businessImpactData.supplier_impacts?.[0]?.supplier_id || 'UNKNOWN',
        shortfall_quantity: 1000 // Mock shortfall
      });

      // Find other suppliers that supply this material but are NOT impacted
      const impactedSupplierIds = (businessImpactData.supplier_impacts || []).map(s => s.supplier_id);
      
      const alternatives = await Supplier.find({
        materials_supplied: material.material_id,
        supplier_id: { $nin: impactedSupplierIds }
      });

      let altIndex = 0;
      for (const alt of alternatives) {
        altIndex++;
        alternative_suppliers.push({
          supplier_id: alt.supplier_id,
          name: alt.name,
          material_id: material.material_id,
          available_capacity: 1000 + (altIndex * 500),
          lead_time_days: 2 + (altIndex * 2),
          geographic_risk: alt.risk_profile?.geographic_risk || 'LOW',
          unit_cost: 10 + (altIndex * 5),
          confidence_score: 0.85
        });
      }
    }

    const analysis = new SupplierAnalysis({
      analysis_id,
      pipeline_id: pipelineId,
      disruption_event_id: disruptionEventId,
      impacted_materials: impacted_materials_summary,
      alternative_suppliers: alternative_suppliers
    });

    await analysis.save();
    return analysis;
  }
}

module.exports = new SupplierService();
