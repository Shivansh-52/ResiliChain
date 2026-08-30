class NepalScenarioGenerator {
    constructor(graph, rng) {
        this.graph = graph;
        this.rng = rng;
        this.referenceDate = new Date('2026-08-30T00:00:00Z');
    }

    generate() {
        if (!this.graph.demand) this.graph.demand = [];
        if (!this.graph.disruptions) this.graph.disruptions = [];
        if (!this.graph.production_orders) this.graph.production_orders = [];
        if (!this.graph.purchase_orders) this.graph.purchase_orders = [];
        if (!this.graph.shipments) this.graph.shipments = [];
        if (!this.graph.logistics_routes) this.graph.logistics_routes = [];

        const criticalVaccine = this.graph.products.find(p => p.product_id === 'PROD-CRIT-VAC-NP-01');
        const nepalHub = this.graph.facilities.find(f => f.facility_id === 'FAC-NEPAL-KTM-HUB-01');
        const indiaHub = this.graph.facilities.find(f => f.facility_id === 'FAC-INDIA-DEL-HUB-01'); // Source B
        const indiaMfg = this.graph.facilities.find(f => f.facility_id === 'FAC-INDIA-HYD-API-01'); // Source A
        const material = this.graph.materials.find(m => m.material_id === 'MAT-CRIT-VAC-ANTIGEN-01');

        if (nepalHub && criticalVaccine) {
            if (!this.graph.demand) this.graph.demand = [];
            this.graph.demand.push(this.graph.addProvenance({
                demand_id: 'DMD-NP-CRIT-01',
                product_id: criticalVaccine.product_id,
                location_id: nepalHub.facility_id,
                daily_demand_quantity: 5000,
                priority: 'CRITICAL',
                source: 'SYNTHETIC_REGIONAL_PROFILE',
                status: 'ACTIVE'
            }));
            
            if (!this.graph.disruptions) this.graph.disruptions = [];
            this.graph.disruptions.push({
                disruption_id: 'EVT-NEPAL-FLOOD-01',
                type: 'NATURAL_DISASTER',
                severity: 'CRITICAL',
                description: 'Simulated severe flooding in Nepal creates a potential geographic exposure around the Kathmandu distribution region.',
                affected_region: 'Kathmandu, Nepal',
                status: 'ACTIVE',
                data_mode: 'SIMULATED', 
                dataset_id: 'RESILICHAIN_SYNTHETIC_PHARMA_V1',
                seed_version: '1.0.0',
                impact_radius_km: 150,
                latitude: 27.7172,
                longitude: 85.3240
            });
            
            // 17. PRODUCTION CONNECTION (Mfg facility needs API to make Vaccine)
            if (indiaMfg && material) {
                if (!this.graph.production_orders) this.graph.production_orders = [];
                this.graph.production_orders.push(this.graph.addProvenance({
                    production_order_id: 'PRD-IN-MFG-01',
                    facility_id: indiaMfg.facility_id,
                    product_id: criticalVaccine.product_id,
                    material_requirements: [{
                        material_id: material.material_id,
                        quantity_required: 100000 
                    }],
                    planned_start: new Date(this.referenceDate.getTime() + 86400000), // +1 day
                    planned_end: new Date(this.referenceDate.getTime() + 5 * 86400000), // +5 days
                    required_quantity: 100000,
                    priority: 'CRITICAL',
                    status: 'PLANNED'
                }));
            }
            
            // 18. PURCHASE ORDER (To get Material for India Mfg, or to get Vaccine to Nepal)
            // Let's make a PO for the vaccine to Nepal from India Hub.
            const supplier = this.graph.suppliers[0]; // Just grab a synthetic supplier
            if (indiaHub && supplier) {
                if (!this.graph.purchase_orders) this.graph.purchase_orders = [];
                this.graph.purchase_orders.push(this.graph.addProvenance({
                    po_id: 'PO-NP-CRIT-01',
                    supplier_id: supplier.supplier_id,
                    material_id: criticalVaccine.product_id, // Wait, schema says material_id, but usually means item_id. 
                    quantity: 50000,
                    status: 'OPEN',
                    expected_delivery: new Date(this.referenceDate.getTime() + 7 * 86400000),
                    destination_facility_id: nepalHub.facility_id,
                    priority: 'CRITICAL'
                }));
                
                // 19. SHIPMENT (Delayed or Pending)
                if (!this.graph.shipments) this.graph.shipments = [];
                this.graph.shipments.push(this.graph.addProvenance({
                    shipment_id: 'SHP-NP-CRIT-01',
                    po_id: 'PO-NP-CRIT-01',
                    origin_facility_id: indiaHub.facility_id,
                    destination_facility_id: nepalHub.facility_id,
                    product_id: criticalVaccine.product_id,
                    quantity: 50000,
                    status: 'DELAYED',
                    dispatch_date: new Date(this.referenceDate.getTime() - 2 * 86400000),
                    expected_arrival: new Date(this.referenceDate.getTime() + 5 * 86400000),
                    priority: 'CRITICAL',
                    transport_mode: 'ROAD',
                    temperature_sensitive: true,
                    cold_chain_required: true,
                    required_temperature_min: 2,
                    required_temperature_max: 8,
                    maximum_transit_duration_hours: 120
                }));
            }
            
            // 20. AIR + ROAD RECOVERY PATH
            if (!this.graph.logistics_routes) this.graph.logistics_routes = [];
            
            // Current Route (Road)
            this.graph.logistics_routes.push(this.graph.addProvenance({
                route_id: 'RT-IN-NP-ROAD-01',
                route_name: 'Delhi to Kathmandu (ROAD)',
                origin_facility_id: indiaHub.facility_id,
                destination_facility_id: nepalHub.facility_id,
                legs: [{
                    sequence: 1,
                    origin: indiaHub.facility_id,
                    destination: nepalHub.facility_id,
                    mode: 'ROAD',
                    distance_km: 1100,
                    transit_hours: 48,
                    capacity: 200000,
                    cold_chain_supported: true,
                    risk_level: 'HIGH' // Because of the flood!
                }],
                distance_km: 1100,
                baseline_transit_hours: 48,
                risk_level: 'HIGH',
                route_capacity: 200000,
                cold_chain_supported: true,
                exposure_zones: ['Kathmandu, Nepal'],
                status: 'ACTIVE'
            }));
            
            // Recovery Route (Air)
            this.graph.logistics_routes.push(this.graph.addProvenance({
                route_id: 'RT-IN-NP-AIR-01',
                route_name: 'Delhi to Kathmandu (AIR)',
                origin_facility_id: indiaHub.facility_id,
                destination_facility_id: nepalHub.facility_id,
                legs: [{
                    sequence: 1,
                    origin: indiaHub.facility_id,
                    destination: nepalHub.facility_id,
                    mode: 'AIR',
                    distance_km: 800,
                    transit_hours: 6,
                    capacity: 50000,
                    cold_chain_supported: true,
                    risk_level: 'LOW' // Air route is safe from flood
                }],
                distance_km: 800,
                baseline_transit_hours: 6,
                risk_level: 'LOW',
                route_capacity: 50000,
                cold_chain_supported: true,
                exposure_zones: [],
                status: 'ACTIVE'
            }));
        }
    }

    validateE3() {
        let fails = 0;
        let warnings = 0;
        
        console.log(`\n--- PART E3 (NEPAL SCENARIO) VALIDATION ---`);
        
        const nepalHub = this.graph.facilities.find(f => f.facility_id === 'FAC-NEPAL-KTM-HUB-01');
        if (!nepalHub) { console.error('FAIL: Kathmandu Hub missing'); fails++; }
        
        const criticalVaccine = this.graph.products.find(p => p.product_id === 'PROD-CRIT-VAC-NP-01');
        if (!criticalVaccine) { console.error('FAIL: Critical Vaccine missing'); fails++; }
        if (!criticalVaccine.temperature_sensitive || !criticalVaccine.cold_chain_required) {
            console.error('FAIL: Critical Vaccine is not correctly labeled for cold chain'); fails++;
        }
        
        const demand = (this.graph.demand || []).find(d => d.demand_id === 'DMD-NP-CRIT-01');
        if (!demand) { console.error('FAIL: Nepal demand missing'); fails++; }
        
        const nepalInv = this.graph.inventory.find(i => i.inventory_id === 'INV-NP-CRIT-01');
        if (!nepalInv) { console.error('FAIL: Nepal inventory missing'); fails++; }
        else {
            const usable = nepalInv.available_quantity - nepalInv.reserved_quantity - nepalInv.quarantined_quantity - nepalInv.expired_quantity;
            const coverage = usable / nepalInv.daily_consumption;
            if (coverage > 3) {
                console.error(`FAIL: Nepal inventory coverage is not LOW. It is ${coverage} days.`); fails++;
            }
        }
        
        const sourceA = this.graph.inventory.find(i => i.inventory_id === 'INV-IN-MFG-CRIT-01');
        if (!sourceA) { console.error('FAIL: Source A missing'); fails++; }
        else {
            const usable = sourceA.available_quantity - sourceA.reserved_quantity - sourceA.quarantined_quantity - sourceA.expired_quantity;
            const transferable = usable - sourceA.safety_stock;
            if (transferable - sourceA.daily_demand > 0) {
                console.error('FAIL: Source A has too much true surplus.'); fails++;
            }
        }
        
        const sourceB = this.graph.inventory.find(i => i.inventory_id === 'INV-IN-HUB-CRIT-01');
        if (!sourceB) { console.error('FAIL: Source B missing'); fails++; }
        else {
            const usable = sourceB.available_quantity - sourceB.reserved_quantity - sourceB.quarantined_quantity - sourceB.expired_quantity;
            const transferable = usable - sourceB.safety_stock - sourceB.daily_demand;
            if (transferable <= 0) {
                console.error('FAIL: Source B does not have healthy transferable surplus'); fails++;
            }
        }
        
        const sourceC = this.graph.inventory.find(i => i.inventory_id === 'INV-SG-HUB-CRIT-01');
        if (!sourceC) { console.error('FAIL: Source C missing'); fails++; }
        else {
            const usable = sourceC.available_quantity - sourceC.reserved_quantity - sourceC.quarantined_quantity - sourceC.expired_quantity;
            if (usable > 0) {
                console.error('FAIL: Source C has usable inventory.'); fails++;
            }
        }
        
        const sourceD = this.graph.inventory.find(i => i.inventory_id === 'INV-IN-NOC-CRIT-01');
        if (!sourceD) { console.error('FAIL: Source D missing'); fails++; }
        else {
            if (sourceD.cold_chain_supported) {
                console.error('FAIL: Source D supports cold chain.'); fails++;
            }
        }
        
        const po = (this.graph.purchase_orders || []).find(p => p.po_id === 'PO-NP-CRIT-01');
        if (!po) { console.error('FAIL: PO missing'); fails++; }
        
        const shp = (this.graph.shipments || []).find(s => s.shipment_id === 'SHP-NP-CRIT-01');
        if (!shp) { console.error('FAIL: Shipment missing'); fails++; }
        else if (shp.quantity > po.quantity) {
            console.error('FAIL: Shipment quantity exceeds PO'); fails++;
        }
        
        const prd = (this.graph.production_orders || []).find(p => p.production_order_id === 'PRD-IN-MFG-01');
        if (!prd) { console.error('FAIL: Production Order missing'); fails++; }
        
        const rtRoad = (this.graph.logistics_routes || []).find(r => r.route_id === 'RT-IN-NP-ROAD-01');
        if (!rtRoad) { console.error('FAIL: Road Route missing'); fails++; }
        
        const rtAir = (this.graph.logistics_routes || []).find(r => r.route_id === 'RT-IN-NP-AIR-01');
        if (!rtAir) { console.error('FAIL: Air Route missing'); fails++; }

        return { fails, warnings, passed: fails === 0 };
    }
}

module.exports = NepalScenarioGenerator;
