const assert = require('assert');
const path = require('path');
const { execSync } = require('child_process');

console.log("Running Nepal Scenario E3 Validation...");

// First, run the synthetic graph generator silently but capture the generated graph
// Actually, our generator right now just builds the graph in memory and returns it or logs it.
// To test it properly, I can require the classes and build it in memory here.
const SyntheticGraph = require('../scripts/synthetic/SyntheticGraph');
const DeterministicRNG = require('../scripts/synthetic/DeterministicRNG');
const FacilitySupplierGenerator = require('../scripts/synthetic/facilitySupplierGenerator');
const ProductMaterialGenerator = require('../scripts/synthetic/productMaterialGenerator');
const InventoryBatchGenerator = require('../scripts/synthetic/inventoryBatchGenerator');
const NepalScenarioGenerator = require('../scripts/synthetic/nepalScenarioGenerator');

const graph = new SyntheticGraph();
const rng = new DeterministicRNG(20260830);

const facilitySupplierGen = new FacilitySupplierGenerator(graph, rng);
facilitySupplierGen.generate();

const productMaterialGen = new ProductMaterialGenerator(graph, rng);
productMaterialGen.generate();

const invBatchGen = new InventoryBatchGenerator(graph, rng);
invBatchGen.generateInventory();
invBatchGen.generateBatches();

const nepalGen = new NepalScenarioGenerator(graph, rng);
nepalGen.generate();

test('Nepal Scenario Generator correctly builds and isolates scenario data', () => {
    // 1. Stable scenario IDs & entities
    const criticalVaccine = graph.products.find(p => p.product_id === 'PROD-CRIT-VAC-NP-01');
    assert(criticalVaccine, 'Critical vaccine missing');
    assert(criticalVaccine.temperature_sensitive === true, 'Vaccine not temp sensitive');
    assert(criticalVaccine.cold_chain_required === true, 'Vaccine cold chain not required');
    
    const nepalHub = graph.facilities.find(f => f.facility_id === 'FAC-NEPAL-KTM-HUB-01');
    assert(nepalHub, 'Kathmandu destination missing');
    
    // Check Nepal inventory coverage
    const nepalInv = graph.inventory.find(i => i.inventory_id === 'INV-NP-CRIT-01');
    assert(nepalInv, 'Nepal inventory missing');
    const nepalUsable = nepalInv.available_quantity - nepalInv.reserved_quantity - nepalInv.quarantined_quantity - nepalInv.expired_quantity;
    const nepalCoverage = nepalUsable / nepalInv.daily_consumption;
    assert(nepalCoverage <= 3, 'Nepal coverage is not LOW');
    
    // Check Sources
    const sourceA = graph.inventory.find(i => i.inventory_id === 'INV-IN-MFG-CRIT-01');
    assert(sourceA, 'Source A missing');
    const usableA = sourceA.available_quantity - sourceA.reserved_quantity - sourceA.quarantined_quantity - sourceA.expired_quantity;
    const transferableA = usableA - sourceA.safety_stock;
    assert(transferableA <= sourceA.daily_demand, 'Source A rejected correctly (local demand protection)');
    
    const sourceB = graph.inventory.find(i => i.inventory_id === 'INV-IN-HUB-CRIT-01');
    assert(sourceB, 'Source B missing');
    const usableB = sourceB.available_quantity - sourceB.reserved_quantity - sourceB.quarantined_quantity - sourceB.expired_quantity;
    const transferableB = usableB - sourceB.safety_stock - sourceB.daily_demand;
    assert(transferableB > 0, 'Source B feasible correctly');
    
    const sourceC = graph.inventory.find(i => i.inventory_id === 'INV-SG-HUB-CRIT-01');
    assert(sourceC, 'Source C missing');
    const usableC = sourceC.available_quantity - sourceC.reserved_quantity - sourceC.quarantined_quantity - sourceC.expired_quantity;
    assert(usableC === 0, 'Source C rejected correctly (expired/ineligible)');
    
    const sourceD = graph.inventory.find(i => i.inventory_id === 'INV-IN-NOC-CRIT-01');
    assert(sourceD, 'Source D missing');
    assert(sourceD.cold_chain_supported === false, 'Source D rejected correctly (cold chain)');

    // Provenance
    assert(sourceB.data_mode === 'SYNTHETIC', 'Synthetic enterprise labeling failed');
    assert(sourceB.dataset_id === 'RESILICHAIN_SYNTHETIC_PHARMA_V1', 'Dataset ID wrong');
    assert(sourceB.seed_version === '1.0.0', 'Seed version wrong');
    
    // Demand
    const demand = graph.demand.find(d => d.demand_id === 'DMD-NP-CRIT-01');
    assert(demand, 'Demand missing');
    assert(demand.source === 'SYNTHETIC_REGIONAL_PROFILE', 'Demand not synthetically labeled');
    
    // Disruption
    const disruption = graph.disruptions.find(d => d.disruption_id === 'EVT-NEPAL-FLOOD-01');
    assert(disruption, 'Disruption missing');
    assert(disruption.data_mode === 'SIMULATED', 'Simulated event labeling failed');
    
    // Additional Nepal Topology
    const po = graph.purchase_orders.find(p => p.po_id === 'PO-NP-CRIT-01');
    assert(po, 'PO missing');
    
    const shp = graph.shipments.find(s => s.shipment_id === 'SHP-NP-CRIT-01');
    assert(shp, 'Shipment missing');
    assert(shp.quantity <= po.quantity, 'Shipment quantity exceeds PO');
    
    const prd = graph.production_orders.find(p => p.production_order_id === 'PRD-IN-MFG-01');
    assert(prd, 'Production Order missing');
    
    const rtRoad = graph.logistics_routes.find(r => r.route_id === 'RT-IN-NP-ROAD-01');
    assert(rtRoad, 'Road route missing');
    
    const rtAir = graph.logistics_routes.find(r => r.route_id === 'RT-IN-NP-AIR-01');
    assert(rtAir, 'Air route missing');

});
