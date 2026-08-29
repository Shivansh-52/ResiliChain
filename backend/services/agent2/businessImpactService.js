const Supplier = require('../../models/Supplier');
const Material = require('../../models/Material');
const PurchaseOrder = require('../../models/PurchaseOrder');
const Shipment = require('../../models/Shipment');
const Inventory = require('../../models/Inventory');
const ProductionOrder = require('../../models/ProductionOrder');
const Product = require('../../models/Product');
const Demand = require('../../models/Demand');

const inventoryRiskService = require('./inventoryRiskService');
const coldChainRiskService = require('./coldChainRiskService');
const humanPriorityService = require('./humanPriorityService');
const impactAmplifierService = require('./impactAmplifierService');
const rules = require('../../config/impactRules');

class BusinessImpactService {
  async calculateFullImpact(disruptionEvent) {
    const facilities = disruptionEvent.affected_facilities || [];
    if (facilities.length === 0) {
      return {
        supplier_impacts: [],
        material_impacts: [],
        purchase_order_impacts: [],
        shipment_impacts: [],
        inventory_impacts: [],
        production_impacts: [],
        product_impacts: [],
        demand_impacts: [],
        cold_chain_risks: [],
        impact_amplifiers: [],
        business_impact_level: 'LOW',
        human_priority: 'LOW',
        risk_dimensions: {
          supplier_risk: 'NONE',
          material_risk: 'NONE',
          po_risk: 'NONE',
          shipment_risk: 'NONE',
          inventory_risk: 'NONE',
          production_risk: 'NONE',
          product_risk: 'NONE',
          cold_chain_risk: 'NONE',
          demand_risk: 'NONE'
        }
      };
    }

    const facilityIds = facilities.map(f => f.facility_id);

    // 1. Supplier -> Material
    const suppliers = await Supplier.find({ supplier_id: { $in: facilityIds } });
    const materialIds = suppliers.flatMap(s => s.materials_supplied);
    const materials = await Material.find({ material_id: { $in: materialIds } });

    // 2. Material -> PO
    const pos = await PurchaseOrder.find({ material_id: { $in: materialIds }, status: { $ne: 'FULFILLED' } });
    const poIds = pos.map(p => p.po_id);

    // 3. PO -> Shipment
    const shipments = await Shipment.find({
      $or: [
        { po_id: { $in: poIds } },
        { origin_facility_id: { $in: facilityIds } },
        { material_id: { $in: materialIds } }
      ],
      status: { $in: ['PENDING', 'IN_TRANSIT'] }
    });

    // 4. Material -> Inventory (at destinations)
    const destinationIds = pos.map(p => p.destination_facility_id);
    const inventories = await Inventory.find({ 
      facility_id: { $in: destinationIds },
      material_id: { $in: materialIds }
    });

    // 5. Material -> Production
    const productions = await ProductionOrder.find({ 'material_requirements.material_id': { $in: materialIds } });
    const productIds = materials.flatMap(m => m.required_for_products);
    
    // 6. Production -> Product
    const products = await Product.find({ product_id: { $in: productIds } });
    
    // 7. Product -> Demand
    const demands = await Demand.find({ product_id: { $in: productIds } });

    // Ensure we handle case where multiple products exist. For demo, we evaluate the max risk product.
    const primaryProduct = products.find(p => p.criticality === 'CRITICAL') || products[0];
    const primaryMaterial = materials[0];
    const primaryDemand = demands.find(d => d.product_id === primaryProduct?.product_id);
    const primaryInventory = inventories[0];
    const primaryShipment = shipments[0];

    // --- Deterministic Calculations ---
    
    let inventoryRisk = { status: 'SUFFICIENT' };
    if (primaryInventory) {
      inventoryRisk = inventoryRiskService.calculateRisk(
        primaryInventory.available_quantity, 
        primaryInventory.reserved_quantity, 
        primaryInventory.daily_consumption
      );
    }

    let coldChainRisk = { has_risk: false, status: 'SAFE' };
    if (primaryShipment) {
      coldChainRisk = coldChainRiskService.calculateRisk(primaryShipment);
    }

    // Business Impact Score
    let bScore = 0;
    if (primaryMaterial) bScore += rules.business_weights.material_criticality[primaryMaterial.criticality] || 0;
    if (primaryMaterial && primaryMaterial.approved_supplier_ids.length === 1) bScore += rules.business_weights.single_source.YES;
    if (inventoryRisk.status) bScore += rules.business_weights.inventory_risk[inventoryRisk.status] || 0;
    if (shipments.length > 0) bScore += rules.business_weights.shipment_exposure[shipments[0].priority] || 0;

    let business_impact_level = 'LOW';
    if (bScore >= rules.business_impact_thresholds.CRITICAL) business_impact_level = 'CRITICAL';
    else if (bScore >= rules.business_impact_thresholds.HIGH) business_impact_level = 'HIGH';
    else if (bScore >= rules.business_impact_thresholds.MEDIUM) business_impact_level = 'MEDIUM';

    // Human Priority Score
    const human_priority = humanPriorityService.calculatePriority(
      primaryProduct || {}, 
      primaryDemand || {}, 
      inventoryRisk.status, 
      coldChainRisk
    );

    // Amplifiers
    const amplifiers = impactAmplifierService.generateAmplifiers({
      product: primaryProduct,
      material: primaryMaterial,
      inventoryRisk,
      shipments,
      coldChainRisk,
      demand: primaryDemand
    });

    return {
      supplier_impacts: suppliers,
      material_impacts: materials,
      purchase_order_impacts: pos,
      shipment_impacts: shipments,
      inventory_impacts: inventories,
      production_impacts: productions,
      product_impacts: products,
      demand_impacts: demands,
      cold_chain_risks: coldChainRisk.has_risk ? [coldChainRisk] : [],
      impact_amplifiers: amplifiers,
      business_impact_level,
      human_priority,
      risk_dimensions: {
        supplier_risk: suppliers.length > 0 ? 'EXPOSED' : 'NONE',
        material_risk: materials.length > 0 ? primaryMaterial.criticality : 'NONE',
        po_risk: pos.length > 0 ? 'POTENTIAL_PO_EXPOSURE' : 'NONE',
        shipment_risk: shipments.length > 0 ? 'POTENTIAL_SHIPMENT_EXPOSURE' : 'NONE',
        inventory_risk: inventoryRisk.status,
        production_risk: productions.length > 0 ? 'POTENTIAL_SHORTAGE' : 'NONE',
        product_risk: products.length > 0 ? (primaryProduct?.criticality || 'NONE') : 'NONE',
        cold_chain_risk: coldChainRisk.status,
        demand_risk: demands.length > 0 ? 'POTENTIAL_DEMAND_EXPOSURE' : 'NONE'
      }
    };
  }
}

module.exports = new BusinessImpactService();
