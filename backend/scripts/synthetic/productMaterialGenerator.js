class ProductMaterialGenerator {
    constructor(graph, rng) {
        this.graph = graph;
        this.rng = rng;
    }

    generate() {
        this.generateProducts();
        this.generateMaterials();
        this.linkSuppliersToMaterials();
    }

    generateProducts() {
        const productProfiles = [
            { id: 'PROD-CRIT-VAC-NP-01', name: 'Critical Vaccine (NP-Flagship)', category: 'VACCINE', criticality: 'CRITICAL', temp_sens: true, cold_chain: true, shelf_life: 90 },
            { id: 'PROD-PED-VAC-02', name: 'Pediatric Vaccine', category: 'VACCINE', criticality: 'HIGH', temp_sens: true, cold_chain: true, shelf_life: 180 },
            { id: 'PROD-INSULIN-03', name: 'Insulin Glargine', category: 'ESSENTIAL_MEDICINE', criticality: 'HIGH', temp_sens: true, cold_chain: true, shelf_life: 365 },
            { id: 'PROD-MAB-04', name: 'Monoclonal Antibody', category: 'BIOLOGICAL', criticality: 'HIGH', temp_sens: true, cold_chain: true, shelf_life: 270 },
            { id: 'PROD-ANTIVIRAL-05', name: 'Emergency Antiviral', category: 'CRITICAL_MEDICINE', criticality: 'CRITICAL', temp_sens: false, cold_chain: false, shelf_life: 730 },
            { id: 'PROD-ONCO-06', name: 'Oncology Injectable', category: 'CRITICAL_MEDICINE', criticality: 'HIGH', temp_sens: true, cold_chain: true, shelf_life: 365 },
            { id: 'PROD-INJ-ABX-07', name: 'Injectable Antibiotic', category: 'ESSENTIAL_MEDICINE', criticality: 'MEDIUM', temp_sens: false, cold_chain: false, shelf_life: 1095 },
            { id: 'PROD-BIOTHER-08', name: 'Biological Therapy', category: 'BIOLOGICAL', criticality: 'HIGH', temp_sens: true, cold_chain: true, shelf_life: 270 },
            { id: 'PROD-EMERGENCY-09', name: 'Emergency Trauma Kit', category: 'CRITICAL_MEDICINE', criticality: 'CRITICAL', temp_sens: false, cold_chain: false, shelf_life: 1825 },
            { id: 'PROD-IVFLUID-10', name: 'IV Fluid (Saline)', category: 'ESSENTIAL_MEDICINE', criticality: 'MEDIUM', temp_sens: false, cold_chain: false, shelf_life: 730 },
            { id: 'PROD-DIAGREAGENT-11', name: 'Diagnostic Reagent', category: 'OTHER_PHARMA', criticality: 'LOW', temp_sens: true, cold_chain: true, shelf_life: 180 },
            { id: 'PROD-CHRONIC-12', name: 'Chronic Disease Med', category: 'STANDARD_MEDICINE', criticality: 'MEDIUM', temp_sens: false, cold_chain: false, shelf_life: 1095 },
            { id: 'PROD-ORALABX-13', name: 'Oral Antibiotic', category: 'ESSENTIAL_MEDICINE', criticality: 'MEDIUM', temp_sens: false, cold_chain: false, shelf_life: 730 },
            { id: 'PROD-STDTAB-14', name: 'Standard Tablet', category: 'STANDARD_MEDICINE', criticality: 'LOW', temp_sens: false, cold_chain: false, shelf_life: 1095 },
            { id: 'PROD-STDMED-15', name: 'Standard General Med', category: 'STANDARD_MEDICINE', criticality: 'LOW', temp_sens: false, cold_chain: false, shelf_life: 1095 }
        ];

        for (const p of productProfiles) {
            this.graph.products.push(this.graph.addProvenance({
                product_id: p.id,
                name: p.name,
                category: p.category,
                criticality: p.criticality,
                temperature_sensitive: p.temp_sens,
                cold_chain_required: p.cold_chain,
                shelf_life_days: p.shelf_life
            }));
        }
    }

    generateMaterials() {
        const matProfiles = [
            // Nepal Flagship Material
            { id: 'MAT-CRIT-VAC-ANTIGEN-01', name: 'Critical Vaccine Antigen', type: 'API', criticality: 'CRITICAL', for_prods: ['PROD-CRIT-VAC-NP-01'] },
            { id: 'MAT-VIAL-02', name: 'Sterile Vials 10ml', type: 'PACKAGING', criticality: 'HIGH', for_prods: ['PROD-CRIT-VAC-NP-01', 'PROD-PED-VAC-02', 'PROD-INSULIN-03', 'PROD-MAB-04', 'PROD-ONCO-06'] },
            { id: 'MAT-STOPPER-03', name: 'Rubber Stoppers', type: 'PACKAGING', criticality: 'MEDIUM', for_prods: ['PROD-CRIT-VAC-NP-01', 'PROD-PED-VAC-02', 'PROD-INSULIN-03'] },
            { id: 'MAT-SYRINGE-04', name: 'Pre-filled Syringes', type: 'PACKAGING', criticality: 'HIGH', for_prods: ['PROD-PED-VAC-02', 'PROD-MAB-04'] },
            { id: 'MAT-COLD-PACK-05', name: 'Cold-Chain Packaging', type: 'PACKAGING', criticality: 'HIGH', for_prods: ['PROD-CRIT-VAC-NP-01', 'PROD-PED-VAC-02', 'PROD-INSULIN-03', 'PROD-MAB-04'] },
            { id: 'MAT-API-INSULIN-06', name: 'Insulin API', type: 'API', criticality: 'CRITICAL', for_prods: ['PROD-INSULIN-03'] },
            { id: 'MAT-EXCIPIENT-07', name: 'General Excipient', type: 'EXCIPIENT', criticality: 'LOW', for_prods: ['PROD-CHRONIC-12', 'PROD-ORALABX-13', 'PROD-STDTAB-14', 'PROD-STDMED-15'] },
            { id: 'MAT-API-ANTIVIRAL-08', name: 'Antiviral API', type: 'API', criticality: 'HIGH', for_prods: ['PROD-ANTIVIRAL-05'] }
        ];

        // Generate 25+ total
        for (const mp of matProfiles) {
            this.addMaterial(mp.id, mp.name, mp.type, mp.criticality, mp.for_prods);
        }

        let genCount = 9;
        while (this.graph.materials.length < 26) {
            const types = ['API', 'EXCIPIENT', 'PACKAGING'];
            const type = this.rng.pick(types);
            const prods = this.rng.pickMultiple(this.graph.products, this.rng.nextInt(1, 3)).map(p => p.product_id);
            this.addMaterial(
                `MAT-GEN-${genCount.toString().padStart(3, '0')}`,
                `Generic ${type} ${genCount}`,
                type,
                this.rng.pick(['LOW', 'MEDIUM', 'HIGH']),
                prods
            );
            genCount++;
        }
    }

    addMaterial(id, name, type, criticality, forProds) {
        this.graph.materials.push(this.graph.addProvenance({
            material_id: id,
            name: name,
            material_type: type,
            criticality: criticality,
            daily_consumption: this.rng.nextInt(1000, 10000),
            safety_stock: this.rng.nextInt(10000, 50000),
            lead_time: this.rng.nextInt(7, 30),
            approved_supplier_ids: [], // Populated in link step
            required_for_products: forProds
        }));
    }

    linkSuppliersToMaterials() {
        // Link Nepal critical antigen specifically to the India single-source API plant
        const nepalAntigen = this.graph.materials.find(m => m.material_id === 'MAT-CRIT-VAC-ANTIGEN-01');
        const indiaSupplier = this.graph.suppliers.find(s => s.supplier_id === 'FAC-INDIA-HYD-API-01');
        
        if (nepalAntigen && indiaSupplier) {
            nepalAntigen.approved_supplier_ids.push(indiaSupplier.supplier_id);
            if (!indiaSupplier.materials_supplied.includes(nepalAntigen.material_id)) {
                indiaSupplier.materials_supplied.push(nepalAntigen.material_id);
            }
        }

        // Now link others. Ensure every material has at least 1 supplier.
        for (const mat of this.graph.materials) {
            if (mat.material_id === 'MAT-CRIT-VAC-ANTIGEN-01') continue; // Single source explicitly
            
            // Randomly pick 1 to 3 suppliers for this material
            const supplierCount = this.rng.nextInt(1, 3);
            const chosenSuppliers = this.rng.pickMultiple(this.graph.suppliers, supplierCount);
            
            for (const s of chosenSuppliers) {
                if (!mat.approved_supplier_ids.includes(s.supplier_id)) {
                    mat.approved_supplier_ids.push(s.supplier_id);
                }
                if (!s.materials_supplied.includes(mat.material_id)) {
                    s.materials_supplied.push(mat.material_id);
                }
            }
        }
        
        // Also ensure every supplier supplies something
        for (const s of this.graph.suppliers) {
            if (s.materials_supplied.length === 0) {
                const mat = this.rng.pick(this.graph.materials);
                s.materials_supplied.push(mat.material_id);
                if (!mat.approved_supplier_ids.includes(s.supplier_id)) {
                    mat.approved_supplier_ids.push(s.supplier_id);
                }
            }
        }
    }
}

module.exports = ProductMaterialGenerator;
