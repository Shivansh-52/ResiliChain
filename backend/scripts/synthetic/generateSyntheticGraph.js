const SyntheticGraph = require('./SyntheticGraph');
const DeterministicRNG = require('./DeterministicRNG');
const FacilitySupplierGenerator = require('./facilitySupplierGenerator');
const ProductMaterialGenerator = require('./productMaterialGenerator');

function generateGraph() {
    console.log("Starting deterministic generation (Seed: 20260830)...");
    const rng = new DeterministicRNG(20260830);
    const graph = new SyntheticGraph();

    const facilitySupplierGen = new FacilitySupplierGenerator(graph, rng);
    facilitySupplierGen.generate();

    const productMaterialGen = new ProductMaterialGenerator(graph, rng);
    productMaterialGen.generate();
    
    const InventoryBatchGenerator = require('./inventoryBatchGenerator');
    const invBatchGen = new InventoryBatchGenerator(graph, rng);
    
    invBatchGen.generateInventory();
    const e1Result = invBatchGen.validateE1();
    
    if (!e1Result.passed) {
        console.error("E1 Validation failed. Aborting further generation.");
        return graph;
    }
    
    invBatchGen.generateBatches();
    const e2Result = invBatchGen.validateE2();
    
    if (!e2Result.passed) {
        console.error("E2 Validation failed. Aborting further generation.");
        return graph;
    }
    
    const NepalScenarioGenerator = require('./nepalScenarioGenerator');
    const nepalGen = new NepalScenarioGenerator(graph, rng);
    nepalGen.generate();
    const e3Result = nepalGen.validateE3();
    
    if (!e3Result.passed) {
        console.error("E3 Validation failed. Aborting further generation.");
        return graph;
    }
    
    // Part F
    const POShipmentRouteGenerator = require('./poShipmentRouteGenerator');
    const poShipmentGen = new POShipmentRouteGenerator(graph, rng);
    poShipmentGen.generate();
    
    // Save state before Part G to verify no regression
    const preGCounts = {
        inventory: graph.inventory.length,
        batches: graph.batches.length,
        purchaseOrders: graph.purchase_orders.length,
        shipments: graph.shipments.length,
        routes: graph.logistics_routes.length
    };

    // Part G
    const ProductionDemandGenerator = require('./productionDemandGenerator');
    const prodDemandGen = new ProductionDemandGenerator(graph, rng);
    prodDemandGen.generate();
    
    const partGResult = prodDemandGen.validatePartG();
    if (!partGResult.passed) {
        console.error("Part G Validation failed. Aborting.");
        return graph;
    }
    
    // Regression check
    if (preGCounts.inventory !== graph.inventory.length ||
        preGCounts.batches !== graph.batches.length ||
        preGCounts.purchaseOrders !== graph.purchase_orders.length ||
        preGCounts.shipments !== graph.shipments.length ||
        preGCounts.routes !== graph.logistics_routes.length) {
        console.error("FAIL: Part G modified Part E/F collections!");
    } else {
        console.log("PASS: Part E/F regression check passed.");
    }

    console.log(`Generated:
    Facilities: ${graph.facilities.length}
    Suppliers: ${graph.suppliers.length}
    Warehouses: ${graph.warehouses.length}
    Products: ${graph.products.length}
    Materials: ${graph.materials.length}
    Inventory: ${graph.inventory.length}
    Batches: ${graph.batches.length}
    Demand: ${(graph.demand || []).length}
    Disruptions: ${(graph.disruptions || []).length}
    Production Orders: ${(graph.production_orders || []).length}
    Purchase Orders: ${(graph.purchase_orders || []).length}
    Shipments: ${(graph.shipments || []).length}
    Routes: ${(graph.logistics_routes || []).length}`);
    
    console.log(`
    --- E2 BATCH METRICS ---
    Released: ${e2Result.counts.released}
    Expired: ${e2Result.counts.expired}
    Quarantined: ${e2Result.counts.quarantined}
    Rejected: ${e2Result.counts.rejected}
    Usable Qty: ${e2Result.counts.usableQty}
    Excluded Qty: ${e2Result.counts.excludedQty}
    `);

    // Verify constraints
    let fails = 0;
    if (graph.facilities.length < 30) { console.error("Failed constraint: Facilities < 30"); fails++; }
    if (graph.suppliers.length < 40) { console.error("Failed constraint: Suppliers < 40"); fails++; }
    if (graph.products.length < 15) { console.error("Failed constraint: Products < 15"); fails++; }
    if (graph.materials.length < 25) { console.error("Failed constraint: Materials < 25"); fails++; }
    
    if (fails === 0) console.log("Part C and D generators pass constraint checks.");

    return graph;
}

if (require.main === module) {
    generateGraph();
}

module.exports = { generateGraph };
