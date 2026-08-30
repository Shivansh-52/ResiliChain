const { generateGraph } = require('../scripts/synthetic/generateSyntheticGraph');

describe('Part G: Production and Demand Synthetic Generation', () => {
    let graph;

    beforeAll(() => {
        graph = generateGraph(); // Returns the generated graph in memory
    });

    test('A. Production count is at least 30', () => {
        expect(graph.production_orders.length).toBeGreaterThanOrEqual(30);
    });

    test('B. Demand count is at least 30', () => {
        expect(graph.demand.length).toBeGreaterThanOrEqual(30);
    });

    test('C & F & G. No orphan ProductionOrders', () => {
        for (const po of graph.production_orders) {
            const fac = graph.facilities.find(f => f.facility_id === po.facility_id);
            const prod = graph.products.find(p => p.product_id === po.product_id);
            expect(fac).toBeDefined();
            expect(prod).toBeDefined();
        }
    });

    test('D. No orphan Demand', () => {
        for (const d of graph.demand) {
            const prod = graph.products.find(p => p.product_id === d.product_id);
            expect(prod).toBeDefined();
        }
    });

    test('E. Material linkage', () => {
        for (const po of graph.production_orders) {
            if (po.material_requirements) {
                for (const req of po.material_requirements) {
                    const mat = graph.materials.find(m => m.material_id === req.material_id);
                    expect(mat).toBeDefined();
                    expect(req.quantity_required).toBeGreaterThan(0);
                }
            }
        }
    });

    test('H & I. Capacity and Demand Validation', () => {
        for (const po of graph.production_orders) {
            expect(po.required_quantity).toBeGreaterThanOrEqual(0);
        }
        for (const d of graph.demand) {
            expect(d.daily_demand).toBeGreaterThanOrEqual(0);
        }
    });

    test('J. Nepal critical vaccine production exists', () => {
        const nepalPo = graph.production_orders.find(p => p.production_order_id === 'PRD-IN-MFG-01');
        expect(nepalPo).toBeDefined();
        expect(nepalPo.product_id).toBe('PROD-CRIT-VAC-NP-01');
    });

    test('K. Nepal demand exists', () => {
        const nepalDemand = graph.demand.find(d => d.demand_id === 'DMD-NP-CRIT-01');
        expect(nepalDemand).toBeDefined();
        expect(nepalDemand.product_id).toBe('PROD-CRIT-VAC-NP-01');
    });

    test('L. Critical priority', () => {
        const nepalDemand = graph.demand.find(d => d.demand_id === 'DMD-NP-CRIT-01');
        expect(nepalDemand.priority).toBe('CRITICAL');
    });

    test('M. Provenance', () => {
        for (const po of graph.production_orders) {
            expect(po.data_mode).toBe('SYNTHETIC');
            expect(po.dataset_id).toBe('RESILICHAIN_SYNTHETIC_PHARMA_V1');
        }
        for (const d of graph.demand) {
            expect(d.data_mode).toBe('SYNTHETIC');
            expect(d.dataset_id).toBe('RESILICHAIN_SYNTHETIC_PHARMA_V1');
        }
    });

    test('N. Determinism', () => {
        const graph2 = generateGraph();
        
        // Use basic ID checking since they are deterministically generated
        const poIds1 = graph.production_orders.map(p => p.production_order_id).sort();
        const poIds2 = graph2.production_orders.map(p => p.production_order_id).sort();
        expect(poIds1).toEqual(poIds2);

        const dmdIds1 = graph.demand.map(d => d.demand_id).sort();
        const dmdIds2 = graph2.demand.map(d => d.demand_id).sort();
        expect(dmdIds1).toEqual(dmdIds2);
        
        // Spot check quantity
        const po1 = graph.production_orders.find(p => p.production_order_id === 'PRD-GEN-010');
        const po2 = graph2.production_orders.find(p => p.production_order_id === 'PRD-GEN-010');
        expect(po1.required_quantity).toEqual(po2.required_quantity);
    });

    test('O. Duplicate detection', () => {
        const poIds = new Set(graph.production_orders.map(p => p.production_order_id));
        expect(poIds.size).toBe(graph.production_orders.length);

        const dmdIds = new Set(graph.demand.map(d => d.demand_id));
        expect(dmdIds.size).toBe(graph.demand.length);
    });

    test('P. Part E/F regression', () => {
        // Just verify basic lengths as a proxy for regression, though generateGraph checks this explicitly
        expect(graph.inventory.length).toBeGreaterThan(0);
        expect(graph.batches.length).toBeGreaterThan(0);
        expect(graph.purchase_orders.length).toBeGreaterThan(0);
        expect(graph.shipments.length).toBeGreaterThan(0);
        expect(graph.logistics_routes.length).toBeGreaterThan(0);
    });
});
