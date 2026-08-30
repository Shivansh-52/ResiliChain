const DeterministicRNG = require('./DeterministicRNG');

class FacilitySupplierGenerator {
    constructor(graph, rng) {
        this.graph = graph;
        this.rng = rng;
    }

    generate() {
        this.generateFacilities();
        this.generateSuppliers();
    }

    generateFacilities() {
        const locations = [
            // Nepal (Flagship)
            { city: 'Kathmandu', country: 'Nepal', lat: 27.7172, lng: 85.3240, types: ['DISTRIBUTION_CENTER', 'AIRPORT', 'COLD_CHAIN_HUB'] },
            // India (Source)
            { city: 'Mumbai', country: 'India', lat: 19.0760, lng: 72.8777, types: ['PORT', 'AIRPORT', 'API_MANUFACTURING', 'MANUFACTURING_PLANT'] },
            { city: 'Hyderabad', country: 'India', lat: 17.3850, lng: 78.4867, types: ['API_MANUFACTURING', 'WAREHOUSE'] },
            { city: 'Delhi', country: 'India', lat: 28.7041, lng: 77.1025, types: ['DISTRIBUTION_CENTER', 'AIRPORT', 'COLD_CHAIN_HUB'] },
            // Japan
            { city: 'Tokyo', country: 'Japan', lat: 35.6762, lng: 139.6503, types: ['R_AND_D', 'MANUFACTURING_PLANT', 'AIRPORT', 'PORT'] },
            { city: 'Osaka', country: 'Japan', lat: 34.6937, lng: 135.5023, types: ['API_MANUFACTURING', 'WAREHOUSE'] },
            // Europe
            { city: 'Frankfurt', country: 'Germany', lat: 50.1109, lng: 8.6821, types: ['AIRPORT', 'DISTRIBUTION_CENTER', 'COLD_CHAIN_HUB'] },
            { city: 'Amsterdam', country: 'Netherlands', lat: 52.3676, lng: 4.9041, types: ['PORT', 'AIRPORT', 'DISTRIBUTION_CENTER'] },
            { city: 'Basel', country: 'Switzerland', lat: 47.5596, lng: 7.5886, types: ['CORPORATE_BRANCH', 'R_AND_D', 'MANUFACTURING_PLANT'] },
            // North America
            { city: 'New York', country: 'USA', lat: 40.7128, lng: -74.0060, types: ['PORT', 'AIRPORT', 'REGIONAL_OFFICE', 'DISTRIBUTION_CENTER'] },
            { city: 'Chicago', country: 'USA', lat: 41.8781, lng: -87.6298, types: ['AIRPORT', 'DISTRIBUTION_CENTER', 'WAREHOUSE'] },
            // Others
            { city: 'Singapore', country: 'Singapore', lat: 1.3521, lng: 103.8198, types: ['PORT', 'AIRPORT', 'REGIONAL_OFFICE', 'COLD_CHAIN_HUB'] },
            { city: 'Dubai', country: 'UAE', lat: 25.2048, lng: 55.2708, types: ['AIRPORT', 'PORT', 'DISTRIBUTION_CENTER'] },
            { city: 'Sydney', country: 'Australia', lat: -33.8688, lng: 151.2093, types: ['PORT', 'AIRPORT', 'WAREHOUSE'] },
            { city: 'Johannesburg', country: 'South Africa', lat: -26.2041, lng: 28.0473, types: ['AIRPORT', 'DISTRIBUTION_CENTER'] },
            { city: 'São Paulo', country: 'Brazil', lat: -23.5505, lng: -46.6333, types: ['AIRPORT', 'MANUFACTURING_PLANT'] }
        ];

        let facilityCount = 1;

        // Generate the mandatory ones for Nepal first
        this.graph.facilities.push(this.graph.addProvenance({
            facility_id: 'FAC-NEPAL-KTM-HUB-01',
            name: 'ResiliPharma Kathmandu Distribution Hub',
            type: 'COLD_CHAIN_HUB',
            country: 'Nepal',
            city: 'Kathmandu',
            latitude: 27.7172,
            longitude: 85.3240,
            criticality: 'CRITICAL',
            operational_status: 'ACTIVE'
        }));

        this.graph.facilities.push(this.graph.addProvenance({
            facility_id: 'FAC-INDIA-HYD-API-01',
            name: 'ResiliPharma Hyderabad API & Vaccine Plant',
            type: 'API_MANUFACTURING',
            country: 'India',
            city: 'Hyderabad',
            latitude: 17.3850,
            longitude: 78.4867,
            criticality: 'CRITICAL',
            operational_status: 'ACTIVE'
        }));

        this.graph.facilities.push(this.graph.addProvenance({
            facility_id: 'FAC-INDIA-DEL-HUB-01',
            name: 'ResiliPharma Delhi Cold Chain Hub',
            type: 'COLD_CHAIN_HUB',
            country: 'India',
            city: 'Delhi',
            latitude: 28.7041,
            longitude: 77.1025,
            criticality: 'HIGH',
            operational_status: 'ACTIVE'
        }));

        // Now populate others
        for (const loc of locations) {
            for (const type of loc.types) {
                // Ensure we get exactly or over 30
                const count = this.rng.nextInt(1, 2);
                for (let i = 0; i < count; i++) {
                    const fid = `FAC-${loc.country.substring(0, 3).toUpperCase()}-${loc.city.substring(0, 3).toUpperCase()}-${type.substring(0, 3)}-${facilityCount.toString().padStart(3, '0')}`;
                    this.graph.facilities.push(this.graph.addProvenance({
                        facility_id: fid,
                        name: `ResiliPharma ${loc.city} ${type.replace(/_/g, ' ')} ${i+1}`,
                        type: type,
                        country: loc.country,
                        city: loc.city,
                        // Add slight jitter to coordinates if multiple in same city
                        latitude: loc.lat + (this.rng.next() * 0.02 - 0.01),
                        longitude: loc.lng + (this.rng.next() * 0.02 - 0.01),
                        criticality: this.rng.pick(['LOW', 'MEDIUM', 'HIGH']),
                        operational_status: 'ACTIVE'
                    }));
                    facilityCount++;
                }
            }
        }
        
        // Also populate warehouses specific list
        this.graph.warehouses = this.graph.facilities.filter(f => 
            f.type === 'WAREHOUSE' || f.type === 'COLD_CHAIN_HUB' || f.type === 'DISTRIBUTION_CENTER'
        );
    }

    generateSuppliers() {
        // A supplier operates a facility. Let's link them.
        const supplyFacilities = this.graph.facilities.filter(f => 
            f.type === 'API_MANUFACTURING' || f.type === 'MANUFACTURING_PLANT'
        );

        let supplierCount = 1;

        // Ensure we have a flagship Single-Source supplier in India for Nepal scenario
        this.graph.suppliers.push(this.graph.addProvenance({
            supplier_id: 'FAC-INDIA-HYD-API-01', // Link directly to facility_id as per schema
            name: 'ResiliPharma Hyderabad API & Vaccine Plant',
            criticality: 'CRITICAL',
            approved_status: 'APPROVED',
            lead_time_days: 7,
            capacity: 1000000,
            materials_supplied: ['MAT-CRIT-VAC-ANTIGEN-01'], // Will be mapped later
            alternative_supplier_count: 0, // Explicitly single source
            country: 'India'
        }));

        for (let i = 0; i < 40; i++) {
            const facility = this.rng.pick(supplyFacilities) || this.graph.facilities[this.rng.nextInt(0, this.graph.facilities.length - 1)];
            
            // To ensure unique supplier_ids since schema links supplier_id to facility_id usually, 
            // but we might have more suppliers than manufacturing plants. We'll generate pseudo-facility IDs 
            // if we run out, or just use unique IDs. The schema says: `supplier_id: { type: String, unique: true } // Links to facility_id`
            // Let's just create a unique ID.
            const sid = `SUP-${facility.country.substring(0, 3).toUpperCase()}-${supplierCount.toString().padStart(3, '0')}`;
            
            // Avoid duplicates
            if (this.graph.suppliers.find(s => s.supplier_id === sid)) continue;

            const altCount = this.rng.nextInt(0, 3);
            
            this.graph.suppliers.push(this.graph.addProvenance({
                supplier_id: sid,
                name: `${facility.city} Pharma Supplier ${supplierCount}`,
                criticality: this.rng.pick(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
                approved_status: this.rng.next() > 0.1 ? 'APPROVED' : 'PENDING',
                lead_time_days: this.rng.nextInt(3, 45),
                capacity: this.rng.nextInt(5000, 500000),
                materials_supplied: [], // Populated in material generation phase
                alternative_supplier_count: altCount,
                country: facility.country
            }));
            supplierCount++;
        }
    }
}

module.exports = FacilitySupplierGenerator;
