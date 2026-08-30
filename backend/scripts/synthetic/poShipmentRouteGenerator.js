class POShipmentRouteGenerator {
    constructor(graph, rng) {
        this.graph = graph;
        this.rng = rng;
        this.referenceDate = new Date('2026-08-30T00:00:00Z');
    }

    generate() {
        if (!this.graph.purchase_orders) this.graph.purchase_orders = [];
        if (!this.graph.shipments) this.graph.shipments = [];
        if (!this.graph.logistics_routes) this.graph.logistics_routes = [];

        let poCount = this.graph.purchase_orders.length + 1;
        let shpCount = this.graph.shipments.length + 1;
        let routeCount = this.graph.logistics_routes.length + 1;

        // F1. Generate 50+ Generic POs
        // We link Supplier -> Material -> Destination Facility
        for (let i = 0; i < 120; i++) {
            const supplier = this.rng.pick(this.graph.suppliers);
            if (!supplier || !supplier.materials_supplied || supplier.materials_supplied.length === 0) continue;
            
            const materialId = this.rng.pick(supplier.materials_supplied);
            const destination = this.rng.pick(this.graph.facilities);
            
            if (!destination) continue;

            const orderedQuantity = this.rng.nextInt(1000, 50000);
            const statuses = ['OPEN', 'PARTIALLY_FULFILLED', 'FULFILLED', 'OPEN'];
            const status = this.rng.pick(statuses);

            const po = this.graph.addProvenance({
                po_id: `PO-GEN-${poCount.toString().padStart(4, '0')}`,
                supplier_id: supplier.supplier_id,
                material_id: materialId,
                quantity: orderedQuantity,
                status: status,
                expected_delivery: new Date(this.referenceDate.getTime() + this.rng.nextInt(1, 30) * 86400000),
                destination_facility_id: destination.facility_id,
                priority: this.rng.next() > 0.8 ? 'HIGH' : 'MEDIUM'
            });
            this.graph.purchase_orders.push(po);
            poCount++;

            // For each PO, generate 1-2 shipments based on status
            if (status !== 'OPEN') {
                const numShipments = status === 'FULFILLED' ? 1 : this.rng.nextInt(1, 2);
                let remaining = orderedQuantity;
                
                for (let j = 0; j < numShipments; j++) {
                    const isLast = (j === numShipments - 1);
                    const qty = (isLast && status === 'FULFILLED') ? remaining : Math.floor(remaining / 2);
                    if (qty <= 0) break;

                    const origin = this.rng.pick(this.graph.facilities); // Mock origin facility representing supplier shipping point
                    if (!origin) continue;

                    const transportMode = this.rng.pick(['ROAD', 'AIR', 'SEA', 'RAIL']);

                    const shipment = this.graph.addProvenance({
                        shipment_id: `SHP-GEN-${shpCount.toString().padStart(4, '0')}`,
                        po_id: po.po_id,
                        origin_facility_id: origin.facility_id,
                        destination_facility_id: po.destination_facility_id,
                        material_id: po.material_id,
                        quantity: qty,
                        status: status === 'FULFILLED' ? 'DELIVERED' : 'IN_TRANSIT',
                        dispatch_date: new Date(this.referenceDate.getTime() - this.rng.nextInt(1, 10) * 86400000),
                        expected_arrival: po.expected_delivery,
                        priority: po.priority,
                        transport_mode: transportMode,
                        temperature_sensitive: false,
                        cold_chain_required: false
                    });
                    
                    this.graph.shipments.push(shipment);
                    remaining -= qty;
                    shpCount++;

                    // F5, F19. Generate Route for the shipment if one doesn't exist
                    // Note: In real life routes are master data, shipments use them. We will generate master routes.
                    if (this.graph.logistics_routes.length < 70) {
                        this.graph.logistics_routes.push(this.graph.addProvenance({
                            route_id: `RT-GEN-${routeCount.toString().padStart(4, '0')}`,
                            route_name: `${origin.city} to ${destination.city} (${transportMode})`,
                            origin_facility_id: origin.facility_id,
                            destination_facility_id: destination.facility_id,
                            legs: [{
                                sequence: 1,
                                origin: origin.facility_id,
                                destination: destination.facility_id,
                                mode: transportMode,
                                distance_km: this.rng.nextInt(100, 5000),
                                transit_hours: this.rng.nextInt(12, 120),
                                capacity: this.rng.nextInt(50000, 200000),
                                cold_chain_supported: this.rng.next() > 0.5,
                                risk_level: 'LOW'
                            }],
                            distance_km: this.rng.nextInt(100, 5000),
                            baseline_transit_hours: this.rng.nextInt(12, 120),
                            risk_level: 'LOW',
                            route_capacity: this.rng.nextInt(50000, 200000),
                            cold_chain_supported: this.rng.next() > 0.5,
                            exposure_zones: [],
                            status: 'ACTIVE'
                        }));
                        routeCount++;
                    }
                }
            }
        }
    }
}

module.exports = POShipmentRouteGenerator;
