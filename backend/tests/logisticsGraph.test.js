const assert = require('assert');
const path = require('path');

console.log("Running Logistics Graph Part F Validation...");

const SyntheticGraph = require('../scripts/synthetic/SyntheticGraph');
const DeterministicRNG = require('../scripts/synthetic/DeterministicRNG');
const FacilitySupplierGenerator = require('../scripts/synthetic/facilitySupplierGenerator');
const ProductMaterialGenerator = require('../scripts/synthetic/productMaterialGenerator');
const InventoryBatchGenerator = require('../scripts/synthetic/inventoryBatchGenerator');
const NepalScenarioGenerator = require('../scripts/synthetic/nepalScenarioGenerator');
const POShipmentRouteGenerator = require('../scripts/synthetic/poShipmentRouteGenerator');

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

const poShipmentGen = new POShipmentRouteGenerator(graph, rng);
poShipmentGen.generate();

test('Logistics Graph Generator builds valid POs, Shipments, and Routes', () => {
    // Basic Counts
    assert(graph.purchase_orders.length >= 50, 'Not enough POs');
    assert(graph.shipments.length >= 50, 'Not enough Shipments');
    assert(graph.logistics_routes.length >= 50, 'Not enough Routes');

    // PO Validations
    for (const po of graph.purchase_orders) {
        // F20. No orphans
        const supplier = graph.suppliers.find(s => s.supplier_id === po.supplier_id);
        assert(supplier, `Orphan PO supplier ${po.po_id}`);
        
        // Material or Product existence
        const mat = graph.materials.find(m => m.material_id === po.material_id);
        const prod = graph.products.find(p => p.product_id === po.material_id);
        assert(mat || prod, `Orphan PO material/product ${po.po_id}`);
        
        // Provenance
        assert(po.data_mode === 'SYNTHETIC' && po.dataset_id === 'RESILICHAIN_SYNTHETIC_PHARMA_V1', `Bad PO provenance`);

        // F2. PO Quantity
        const shipments = graph.shipments.filter(s => s.po_id === po.po_id);
        const shippedQty = shipments.reduce((sum, s) => sum + s.quantity, 0);
        assert(shippedQty <= po.quantity, `Shipment quantity exceeds PO quantity for ${po.po_id}`);
    }

    // Shipment Validations
    for (const shp of graph.shipments) {
        assert(shp.origin_facility_id, `Shipment missing origin`);
        assert(shp.destination_facility_id, `Shipment missing destination`);
        
        const origin = graph.facilities.find(f => f.facility_id === shp.origin_facility_id);
        assert(origin, `Orphan shipment origin`);
        
        const destination = graph.facilities.find(f => f.facility_id === shp.destination_facility_id);
        assert(destination, `Orphan shipment destination`);
        
        assert(shp.quantity > 0, `Shipment quantity must be > 0`);
        assert(shp.data_mode === 'SYNTHETIC' && shp.dataset_id === 'RESILICHAIN_SYNTHETIC_PHARMA_V1', `Bad Shipment provenance`);
    }

    // Route Validations
    for (const rt of graph.logistics_routes) {
        const origin = graph.facilities.find(f => f.facility_id === rt.origin_facility_id);
        assert(origin, `Orphan route origin`);
        
        const destination = graph.facilities.find(f => f.facility_id === rt.destination_facility_id);
        assert(destination, `Orphan route destination`);
        
        assert(rt.route_capacity > 0, `Route capacity must be > 0`);
    }

    // Nepal Specific Route existence
    const airRoute = graph.logistics_routes.find(r => r.route_id === 'RT-IN-NP-AIR-01');
    assert(airRoute && airRoute.legs[0].mode === 'AIR', 'Nepal AIR route missing');

    const roadRoute = graph.logistics_routes.find(r => r.route_id === 'RT-IN-NP-ROAD-01');
    assert(roadRoute && roadRoute.legs[0].mode === 'ROAD', 'Nepal ROAD route missing');
    assert(roadRoute.risk_level === 'HIGH' && roadRoute.exposure_zones.length > 0, 'Road route exposure missing');

});
