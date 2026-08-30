const Supplier = require('../../models/Supplier');
const Inventory = require('../../models/Inventory');

class ScenarioGeneratorService {
  
  // 1. Alternative Supplier
  async generateAlternativeSupplier(impactData) {
    if (!impactData.material_impacts || impactData.material_impacts.length === 0) return null;
    const material = impactData.material_impacts[0];
    
    // Check all suppliers for this material excluding the exposed one
    const exposedSupplierIds = impactData.supplier_impacts.map(s => s.supplier_id);
    
    // Find alternatives (In real life we query DB, but we will mock based on the material's approved_supplier_ids)
    const validSupplierIds = material.approved_supplier_ids.filter(id => !exposedSupplierIds.includes(id));
    
    if (validSupplierIds.length === 0) {
      return {
        scenario_id: `SCEN-ALT-SUPP-${Date.now()}`,
        scenario_type: 'ALTERNATIVE_APPROVED_SUPPLIER',
        title: 'Alternative Approved Supplier',
        description: 'Source material from an alternative approved supplier.',
        feasibility: { status: 'INFEASIBLE', reasons: ['No other approved supplier exists for this material.'], constraints: [] }
      };
    }
    
    // Fetch the first valid supplier from DB
    const altSupplier = await Supplier.findOne({ supplier_id: validSupplierIds[0] });
    
    if (!altSupplier || altSupplier.capacity < 100) {
      return {
        scenario_id: `SCEN-ALT-SUPP-${Date.now()}`,
        scenario_type: 'ALTERNATIVE_APPROVED_SUPPLIER',
        title: 'Alternative Approved Supplier',
        description: 'Source material from an alternative approved supplier.',
        feasibility: { status: 'INFEASIBLE', reasons: ['Approved supplier exists but lacks required capacity.'], constraints: [] }
      };
    }
    
    return {
      scenario_id: `SCEN-ALT-SUPP-${Date.now()}`,
      scenario_type: 'ALTERNATIVE_APPROVED_SUPPLIER',
      title: 'Alternative Approved Supplier',
      description: `Shift material procurement to ${altSupplier.name}.`,
      feasibility: { status: 'FEASIBLE', reasons: ['Supplier is approved and has capacity.'], constraints: [] },
      estimated_recovery_time_days: altSupplier.lead_time_days || 5,
      cost: { value: 15000, currency: 'USD', type: 'SYNTHETIC' }, // Synthetic assumption
      compliance_status: 'PASS',
      advantages: ['Maintains compliance with approved network', 'Fully replaces exposed volume'],
      disadvantages: ['Incurs emergency onboarding costs', 'Requires logistical rerouting'],
      assumptions: ['Synthetic indicative cost', 'Assumes supplier can immediately allocate capacity'],
      evidence: [`Supplier ID: ${altSupplier.supplier_id}`],
      data_mode: 'SYNTHETIC'
    };
  }

  // 2. Inventory Redistribution
  async generateInventoryRedistribution(impactData) {
    if (!impactData.material_impacts || impactData.material_impacts.length === 0) return null;
    const material = impactData.material_impacts[0];
    
    // Look for other facilities with high inventory coverage
    const allInventories = await Inventory.find({ material_id: material.material_id });
    
    // Exclude the destination that is currently starving (which is in impactData.inventory_impacts)
    const starvedFacilityIds = impactData.inventory_impacts.map(i => i.facility_id);
    const sourceCandidates = allInventories.filter(i => !starvedFacilityIds.includes(i.facility_id));
    
    if (sourceCandidates.length === 0) {
      return {
        scenario_id: `SCEN-INV-REDIST-${Date.now()}`,
        scenario_type: 'INVENTORY_REDISTRIBUTION',
        title: 'Inventory Redistribution',
        description: 'Transfer material from another facility.',
        feasibility: { status: 'INFEASIBLE', reasons: ['No other facility in the network holds this material.'], constraints: [] }
      };
    }
    
    const candidate = sourceCandidates[0];
    const usable = candidate.available_quantity - candidate.reserved_quantity;
    const required = candidate.safety_stock;
    
    if (usable <= required) {
      return {
        scenario_id: `SCEN-INV-REDIST-${Date.now()}`,
        scenario_type: 'INVENTORY_REDISTRIBUTION',
        title: 'Inventory Redistribution',
        description: 'Transfer material from another facility.',
        feasibility: { status: 'INFEASIBLE', reasons: ['Required transfer would reduce source facility inventory below configured safety-stock coverage.'], constraints: ['SAFETY_STOCK_PROTECTION'] }
      };
    }
    
    return {
      scenario_id: `SCEN-INV-REDIST-${Date.now()}`,
      scenario_type: 'INVENTORY_REDISTRIBUTION',
      title: 'Inventory Redistribution',
      description: `Transfer excess inventory from Facility ${candidate.facility_id}.`,
      feasibility: { status: 'FEASIBLE', reasons: ['Source facility has sufficient excess inventory above safety stock.'], constraints: [] },
      estimated_recovery_time_days: 2, // Faster than external supplier
      cost: { value: 5000, currency: 'USD', type: 'SYNTHETIC' },
      compliance_status: 'PASS',
      advantages: ['Fastest physical recovery time', 'Utilizes already owned inventory'],
      disadvantages: ['Temporarily lowers buffer stock at source facility'],
      assumptions: ['Synthetic indicative cost', 'Assumes direct transport is available'],
      evidence: [`Source Facility: ${candidate.facility_id}`, `Excess Inventory: ${usable - required} units`],
      data_mode: 'SYNTHETIC'
    };
  }

  // 3. Expedited Shipment
  async generateExpeditedShipment(impactData) {
    if (!impactData.shipment_impacts || impactData.shipment_impacts.length === 0) return null;
    const shipment = impactData.shipment_impacts[0];
    
    if (shipment.transport_mode === 'AIR') {
      return {
        scenario_id: `SCEN-EXP-SHIP-${Date.now()}`,
        scenario_type: 'EXPEDITED_SHIPMENT',
        title: 'Expedited Shipment',
        description: 'Upgrade transport mode to Air.',
        feasibility: { status: 'INFEASIBLE', reasons: ['Shipment is already using the fastest available transport mode (AIR).'], constraints: [] }
      };
    }
    
    // Check cold chain constraint
    if (shipment.cold_chain_required) {
      return {
        scenario_id: `SCEN-EXP-SHIP-${Date.now()}`,
        scenario_type: 'EXPEDITED_SHIPMENT',
        title: 'Expedited Cold-Chain Shipment',
        description: 'Upgrade to Expedited Air Freight with Cold-Chain compliance.',
        feasibility: { status: 'FEASIBLE', reasons: ['Cold-chain compatible air freight is available.'], constraints: ['COLD_CHAIN_REQUIRED'] },
        estimated_recovery_time_days: 1, // Super fast
        cost: { value: 25000, currency: 'USD', type: 'SYNTHETIC' },
        compliance_status: 'PASS',
        advantages: ['Shortest feasible recovery time', 'Maintains cold-chain compliance'],
        disadvantages: ['Highest execution cost', 'Limited volume capacity per flight'],
        assumptions: ['Synthetic indicative cost', 'Carrier capacity available within 12 hours'],
        evidence: [`Shipment ID: ${shipment.shipment_id}`],
        data_mode: 'SYNTHETIC'
      };
    }
    
    return {
      scenario_id: `SCEN-EXP-SHIP-${Date.now()}`,
      scenario_type: 'EXPEDITED_SHIPMENT',
      title: 'Expedited Shipment',
      description: 'Upgrade transport mode to Air.',
      feasibility: { status: 'FEASIBLE', reasons: ['Air freight is available and compatible.'], constraints: [] },
      estimated_recovery_time_days: 1,
      cost: { value: 10000, currency: 'USD', type: 'SYNTHETIC' },
      compliance_status: 'PASS',
      advantages: ['Massively reduces transit time'],
      disadvantages: ['Higher transportation cost'],
      assumptions: ['Synthetic indicative cost'],
      evidence: [`Shipment ID: ${shipment.shipment_id}`],
      data_mode: 'SYNTHETIC'
    };
  }

  // 4. No Action
  async generateNoAction(impactData) {
    return {
      scenario_id: `SCEN-NO-ACTION-${Date.now()}`,
      scenario_type: 'NO_ACTION',
      title: 'Monitor (No Action)',
      description: 'Do not execute any immediate recovery actions. Continue to monitor.',
      feasibility: { status: 'FEASIBLE', reasons: ['Always feasible to take no action.'], constraints: [] },
      estimated_recovery_time_days: 0,
      cost: { value: 0, currency: 'USD', type: 'SYNTHETIC' },
      compliance_status: 'PASS',
      advantages: ['Zero intervention cost', 'No supply chain disruption ripple effects'],
      disadvantages: ['Accepts all calculated business and human priority risks'],
      assumptions: [],
      evidence: [],
      data_mode: 'SYNTHETIC'
    };
  }
}

module.exports = new ScenarioGeneratorService();
