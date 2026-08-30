class ProductionDemandGenerator {
    constructor(graph, rng) {
        this.graph = graph;
        this.rng = rng;
        this.referenceDate = new Date('2026-08-30T00:00:00Z');
    }

    generate() {
        if (!this.graph.production_orders) this.graph.production_orders = [];
        if (!this.graph.demand) this.graph.demand = [];

        this.generateDemand();
        this.generateProductionOrders();
    }

    generateDemand() {
        const targetDemand = 40;
        let generatedDemand = 0;

        for (const product of this.graph.products) {
            const facility = this.rng.pick(this.graph.warehouses.length > 0 ? this.graph.warehouses : this.graph.facilities);
            
            let priority = 'NORMAL';
            if (product.criticality === 'CRITICAL') priority = 'CRITICAL';
            else if (product.criticality === 'HIGH') priority = 'HIGH';
            else if (product.criticality === 'MEDIUM') priority = 'MEDIUM';
            else priority = 'LOW';

            const dailyDemand = this.rng.nextInt(500, 5000);

            this.graph.demand.push(this.graph.addProvenance({
                demand_id: `DMD-GEN-${(generatedDemand + 1).toString().padStart(3, '0')}`,
                product_id: product.product_id,
                facility_id: facility.facility_id,
                region: facility.city || facility.country || 'Global',
                daily_demand: dailyDemand,
                priority: priority,
                criticality: product.criticality,
                forecast_demand: dailyDemand * 30,
                forecast_horizon_days: 30,
                last_updated: this.referenceDate
            }));
            generatedDemand++;
        }

        while (generatedDemand < targetDemand) {
            const product = this.rng.pick(this.graph.products);
            const facility = this.rng.pick(this.graph.facilities);
            
            let priority = 'NORMAL';
            if (product.criticality === 'CRITICAL') priority = 'CRITICAL';
            else if (product.criticality === 'HIGH') priority = 'HIGH';
            else if (product.criticality === 'MEDIUM') priority = 'MEDIUM';
            else priority = 'LOW';

            const dailyDemand = this.rng.nextInt(100, 2000);

            this.graph.demand.push(this.graph.addProvenance({
                demand_id: `DMD-GEN-${(generatedDemand + 1).toString().padStart(3, '0')}`,
                product_id: product.product_id,
                facility_id: facility.facility_id,
                region: facility.city || facility.country || 'Global',
                daily_demand: dailyDemand,
                priority: priority,
                criticality: product.criticality,
                forecast_demand: dailyDemand * 30,
                forecast_horizon_days: 30,
                last_updated: this.referenceDate
            }));
            generatedDemand++;
        }
    }

    generateProductionOrders() {
        const targetProductionOrders = 40;
        let generatedOrders = 0;

        const mfgFacilities = this.graph.facilities.filter(f => f.type && (f.type.includes('MANUFACTURING') || f.type.includes('PLANT')));
        if (mfgFacilities.length === 0) {
            mfgFacilities.push(...this.graph.facilities);
        }

        const statuses = ['PLANNED', 'RELEASED', 'IN_PROGRESS', 'COMPLETED', 'BLOCKED', 'AT_RISK'];
        const scenarios = ['NORMAL', 'MATERIAL_CONSTRAINED', 'INVENTORY_CONSTRAINED', 'LOGISTICS_CONSTRAINED', 'COMPLETED', 'PLANNED_FUTURE'];

        while (generatedOrders < targetProductionOrders) {
            const facility = this.rng.pick(mfgFacilities);
            const product = this.rng.pick(this.graph.products);
            
            const requiredMaterials = this.graph.materials.filter(m => m.required_for_products && m.required_for_products.includes(product.product_id));
            
            const reqQty = this.rng.nextInt(10000, 100000);
            const matRequirements = requiredMaterials.map(m => {
                return {
                    material_id: m.material_id,
                    quantity_required: reqQty * this.rng.nextInt(1, 3)
                };
            });

            let priority = 'MEDIUM';
            if (product.criticality === 'CRITICAL') priority = 'CRITICAL';
            else if (product.criticality === 'HIGH') priority = 'HIGH';
            else if (product.criticality === 'LOW') priority = 'LOW';

            let status = this.rng.pick(statuses);
            let startDate = new Date(this.referenceDate);
            let endDate = new Date(this.referenceDate.getTime() + this.rng.nextInt(1, 14) * 86400000);
            
            const scenario = scenarios[generatedOrders % scenarios.length];
            
            if (scenario === 'COMPLETED') {
                status = 'COMPLETED';
                startDate = new Date(this.referenceDate.getTime() - 14 * 86400000);
                endDate = new Date(this.referenceDate.getTime() - 1 * 86400000);
            } else if (scenario === 'PLANNED_FUTURE') {
                status = 'PLANNED';
                startDate = new Date(this.referenceDate.getTime() + 14 * 86400000);
                endDate = new Date(this.referenceDate.getTime() + 28 * 86400000);
            } else if (scenario === 'MATERIAL_CONSTRAINED') {
                status = 'BLOCKED';
            } else if (scenario === 'LOGISTICS_CONSTRAINED') {
                status = 'AT_RISK';
            }

            this.graph.production_orders.push(this.graph.addProvenance({
                production_order_id: `PRD-GEN-${(generatedOrders + 1).toString().padStart(3, '0')}`,
                facility_id: facility.facility_id,
                product_id: product.product_id,
                material_requirements: matRequirements,
                planned_start: startDate,
                planned_end: endDate,
                required_quantity: reqQty,
                priority: priority,
                status: status
            }));
            
            generatedOrders++;
        }
    }

    validatePartG() {
        let fails = 0;
        let warnings = 0;
        
        console.log(`\n--- PART G (PRODUCTION + DEMAND) VALIDATION ---`);

        const poCount = this.graph.production_orders ? this.graph.production_orders.length : 0;
        const demCount = this.graph.demand ? this.graph.demand.length : 0;

        if (poCount < 30) {
            console.error(`FAIL: ProductionOrders count is ${poCount}, expected >= 30`);
            fails++;
        } else {
            console.log(`PASS: ProductionOrders count is ${poCount}`);
        }

        if (demCount < 30) {
            console.error(`FAIL: Demand count is ${demCount}, expected >= 30`);
            fails++;
        } else {
            console.log(`PASS: Demand count is ${demCount}`);
        }

        // Check orphans
        if (this.graph.production_orders) {
            for (const po of this.graph.production_orders) {
                const fac = this.graph.facilities.find(f => f.facility_id === po.facility_id);
                const prod = this.graph.products.find(p => p.product_id === po.product_id);
                if (!fac) {
                    console.error(`FAIL: ProductionOrder ${po.production_order_id} has invalid facility_id ${po.facility_id}`);
                    fails++;
                }
                if (!prod) {
                    console.error(`FAIL: ProductionOrder ${po.production_order_id} has invalid product_id ${po.product_id}`);
                    fails++;
                }
                if (po.required_quantity < 0) {
                    console.error(`FAIL: ProductionOrder ${po.production_order_id} has negative required_quantity`);
                    fails++;
                }
                if (po.material_requirements) {
                    for (const req of po.material_requirements) {
                        const mat = this.graph.materials.find(m => m.material_id === req.material_id);
                        if (!mat) {
                            console.error(`FAIL: ProductionOrder ${po.production_order_id} has invalid material_id ${req.material_id}`);
                            fails++;
                        }
                    }
                }
                
                if (po.data_mode !== 'SYNTHETIC' || po.dataset_id !== 'RESILICHAIN_SYNTHETIC_PHARMA_V1') {
                    console.error(`FAIL: ProductionOrder ${po.production_order_id} has invalid provenance`);
                    fails++;
                }
            }
        }

        if (this.graph.demand) {
            for (const d of this.graph.demand) {
                const prod = this.graph.products.find(p => p.product_id === d.product_id);
                if (d.facility_id) {
                    const fac = this.graph.facilities.find(f => f.facility_id === d.facility_id);
                    const wh = this.graph.warehouses.find(w => w.facility_id === d.facility_id);
                    if (!fac && !wh) {
                        console.error(`FAIL: Demand ${d.demand_id} has invalid facility_id ${d.facility_id}`);
                        fails++;
                    }
                }
                if (!prod) {
                    console.error(`FAIL: Demand ${d.demand_id} has invalid product_id ${d.product_id}`);
                    fails++;
                }
                if (d.daily_demand < 0) {
                    console.error(`FAIL: Demand ${d.demand_id} has negative daily_demand`);
                    fails++;
                }
                
                if (d.data_mode !== 'SYNTHETIC' || d.dataset_id !== 'RESILICHAIN_SYNTHETIC_PHARMA_V1') {
                    console.error(`FAIL: Demand ${d.demand_id} has invalid provenance`);
                    fails++;
                }
            }
        }

        const nepalPo = (this.graph.production_orders || []).find(p => p.production_order_id === 'PRD-IN-MFG-01');
        if (!nepalPo) {
            console.error('FAIL: Nepal critical vaccine production order (PRD-IN-MFG-01) is missing');
            fails++;
        } else {
            if (nepalPo.product_id !== 'PROD-CRIT-VAC-NP-01') {
                console.error('FAIL: Nepal PO does not reference correct critical vaccine product');
                fails++;
            }
            console.log('PASS: Nepal critical vaccine production exists');
        }

        const nepalDemand = (this.graph.demand || []).find(d => d.demand_id === 'DMD-NP-CRIT-01');
        if (!nepalDemand) {
            console.error('FAIL: Nepal critical demand (DMD-NP-CRIT-01) is missing');
            fails++;
        } else {
            if (nepalDemand.product_id !== 'PROD-CRIT-VAC-NP-01') {
                console.error('FAIL: Nepal demand does not reference correct critical vaccine product');
                fails++;
            }
            if (nepalDemand.priority !== 'CRITICAL') {
                console.error('FAIL: Nepal demand priority is not CRITICAL');
                fails++;
            }
            console.log('PASS: Nepal demand exists and is correctly structured');
        }
        
        const poIds = new Set();
        for (const po of (this.graph.production_orders || [])) {
            if (poIds.has(po.production_order_id)) {
                console.error(`FAIL: Duplicate ProductionOrder ID ${po.production_order_id}`);
                fails++;
            }
            poIds.add(po.production_order_id);
        }
        
        const dmdIds = new Set();
        for (const d of (this.graph.demand || [])) {
            if (dmdIds.has(d.demand_id)) {
                console.error(`FAIL: Duplicate Demand ID ${d.demand_id}`);
                fails++;
            }
            dmdIds.add(d.demand_id);
        }

        return { fails, warnings, passed: fails === 0 };
    }
}

module.exports = ProductionDemandGenerator;
