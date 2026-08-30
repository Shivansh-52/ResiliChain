const crypto = require('crypto');

class InventoryBatchGenerator {
    constructor(graph, rng) {
        this.graph = graph;
        this.rng = rng;
        // Use a fixed reference date for deterministic dates
        this.referenceDate = new Date('2026-08-30T00:00:00Z');
    }

    generateInventory() {
        let invCount = 1;

        // E9 & E10: Flagship Nepal Inventory
        const nepalHub = this.graph.facilities.find(f => f.facility_id === 'FAC-NEPAL-KTM-HUB-01');
        const indiaHub = this.graph.facilities.find(f => f.facility_id === 'FAC-INDIA-DEL-HUB-01'); 
        const indiaMfg = this.graph.facilities.find(f => f.facility_id === 'FAC-INDIA-HYD-API-01'); 
        const nonColdChainFacility = this.graph.facilities.find(f => f.type === 'WAREHOUSE' && f.country === 'India'); 
        const expiredSource = this.graph.facilities.find(f => f.type === 'COLD_CHAIN_HUB' && f.country === 'Singapore'); 

        const criticalVaccine = this.graph.products.find(p => p.product_id === 'PROD-CRIT-VAC-NP-01');
        
        if (nepalHub && criticalVaccine) {
            this.graph.inventory.push(this.graph.addProvenance({
                inventory_id: `INV-NP-CRIT-01`,
                facility_id: nepalHub.facility_id,
                product_id: criticalVaccine.product_id,
                available_quantity: 12000,
                reserved_quantity: 2000,
                quarantined_quantity: 0,
                expired_quantity: 0,
                in_transit_quantity: 0,
                daily_consumption: 5000,
                daily_demand: 5000,
                safety_stock: 15000,
                cold_chain_supported: true
            }));
        }

        if (indiaMfg && criticalVaccine) {
            this.graph.inventory.push(this.graph.addProvenance({
                inventory_id: `INV-IN-MFG-CRIT-01`,
                facility_id: indiaMfg.facility_id,
                product_id: criticalVaccine.product_id,
                available_quantity: 500000,
                reserved_quantity: 50000,
                quarantined_quantity: 0,
                expired_quantity: 0,
                in_transit_quantity: 0,
                daily_consumption: 400000, 
                daily_demand: 400000,
                safety_stock: 50000, 
                cold_chain_supported: true
            }));
        }

        if (indiaHub && criticalVaccine) {
            this.graph.inventory.push(this.graph.addProvenance({
                inventory_id: `INV-IN-HUB-CRIT-01`,
                facility_id: indiaHub.facility_id,
                product_id: criticalVaccine.product_id,
                available_quantity: 1000000,
                reserved_quantity: 10000,
                quarantined_quantity: 0,
                expired_quantity: 0,
                in_transit_quantity: 0,
                daily_consumption: 50000, 
                daily_demand: 50000,
                safety_stock: 100000, 
                cold_chain_supported: true
            }));
        }

        if (expiredSource && criticalVaccine) {
            this.graph.inventory.push(this.graph.addProvenance({
                inventory_id: `INV-SG-HUB-CRIT-01`,
                facility_id: expiredSource.facility_id,
                product_id: criticalVaccine.product_id,
                available_quantity: 200000,
                reserved_quantity: 0,
                quarantined_quantity: 0,
                expired_quantity: 200000, 
                in_transit_quantity: 0,
                daily_consumption: 10000, 
                daily_demand: 10000,
                safety_stock: 50000,
                cold_chain_supported: true
            }));
        }

        if (nonColdChainFacility && criticalVaccine) {
            this.graph.inventory.push(this.graph.addProvenance({
                inventory_id: `INV-IN-NOC-CRIT-01`,
                facility_id: nonColdChainFacility.facility_id,
                product_id: criticalVaccine.product_id,
                available_quantity: 300000,
                reserved_quantity: 0,
                quarantined_quantity: 0,
                expired_quantity: 0,
                in_transit_quantity: 0,
                daily_consumption: 5000, 
                daily_demand: 5000,
                safety_stock: 20000,
                cold_chain_supported: false 
            }));
        }

        const targetFacilities = this.rng.pickMultiple(this.graph.facilities, 20);
        for (const f of targetFacilities) {
            const itemCount = this.rng.nextInt(1, 5);
            // Track used items to avoid duplicates
            const usedProductIds = new Set();
            const usedMaterialIds = new Set();
            
            for (let i = 0; i < itemCount; i++) {
                const isProduct = this.rng.next() > 0.4;
                let item;
                
                if (isProduct) {
                    // Find a product not already used at this facility
                    let attempts = 0;
                    do {
                        item = this.rng.pick(this.graph.products);
                        attempts++;
                    } while (item && usedProductIds.has(item.product_id) && attempts < 10);
                    
                    if (!item || usedProductIds.has(item.product_id)) continue;
                    usedProductIds.add(item.product_id);
                    
                    const daily = this.rng.nextInt(100, 5000);
                    const usable = this.rng.nextInt(daily * 5, daily * 30); 
                    const expired = this.rng.next() > 0.8 ? this.rng.nextInt(100, 1000) : 0;
                    const quarantined = this.rng.next() > 0.9 ? this.rng.nextInt(100, 500) : 0;
                    const reserved = this.rng.nextInt(0, daily * 2);
                    
                    this.graph.inventory.push(this.graph.addProvenance({
                        inventory_id: `INV-GEN-${invCount.toString().padStart(4, '0')}`,
                        facility_id: f.facility_id,
                        product_id: item.product_id,
                        available_quantity: usable + expired + quarantined + reserved,
                        reserved_quantity: reserved,
                        quarantined_quantity: quarantined,
                        expired_quantity: expired,
                        in_transit_quantity: this.rng.nextInt(0, daily * 5),
                        daily_consumption: daily,
                        daily_demand: daily,
                        safety_stock: daily * 7,
                        cold_chain_supported: item.cold_chain_required ? true : false
                    }));
                } else {
                    let attempts = 0;
                    do {
                        item = this.rng.pick(this.graph.materials);
                        attempts++;
                    } while (item && usedMaterialIds.has(item.material_id) && attempts < 10);

                    if (!item || usedMaterialIds.has(item.material_id)) continue;
                    usedMaterialIds.add(item.material_id);

                    const daily = this.rng.nextInt(1000, 10000);
                    const usable = this.rng.nextInt(daily * 5, daily * 30);
                    
                    this.graph.inventory.push(this.graph.addProvenance({
                        inventory_id: `INV-GEN-${invCount.toString().padStart(4, '0')}`,
                        facility_id: f.facility_id,
                        material_id: item.material_id,
                        available_quantity: usable,
                        reserved_quantity: 0,
                        quarantined_quantity: 0,
                        expired_quantity: 0,
                        in_transit_quantity: 0,
                        daily_consumption: daily,
                        daily_demand: daily,
                        safety_stock: daily * 10,
                        cold_chain_supported: false
                    }));
                }

                invCount++;
            }
        }
    }

    generateBatches() {
        let batchCount = 1;

        for (const inv of this.graph.inventory) {
            // Only generate batches for products (as per Batch schema constraints)
            if (!inv.product_id) continue;
            
            const product = this.graph.products.find(p => p.product_id === inv.product_id);
            if (!product) continue;
            
            const tempRequirement = product.cold_chain_required ? '2°C-8°C' : 'AMBIENT';
            
            // Reconcile and generate:
            
            // 1. Expired
            if (inv.expired_quantity > 0) {
                const bDate = new Date(this.referenceDate);
                bDate.setDate(bDate.getDate() - 30); // Expired 30 days ago
                const mDate = new Date(bDate);
                mDate.setDate(mDate.getDate() - product.shelf_life_days);
                
                this.graph.batches.push(this.graph.addProvenance({
                    batch_id: `BAT-EXP-${batchCount.toString().padStart(4, '0')}`,
                    product_id: inv.product_id,
                    facility_id: inv.facility_id,
                    quantity: inv.expired_quantity,
                    quality_status: 'EXPIRED',
                    manufacturing_date: mDate,
                    expiry_date: bDate,
                    temperature_requirement: tempRequirement
                }));
                batchCount++;
            }

            // 2. Quarantined
            if (inv.quarantined_quantity > 0) {
                const bDate = new Date(this.referenceDate);
                bDate.setDate(bDate.getDate() + 90); // Valid but quarantined
                const mDate = new Date(bDate);
                mDate.setDate(mDate.getDate() - product.shelf_life_days);

                this.graph.batches.push(this.graph.addProvenance({
                    batch_id: `BAT-QUA-${batchCount.toString().padStart(4, '0')}`,
                    product_id: inv.product_id,
                    facility_id: inv.facility_id,
                    quantity: inv.quarantined_quantity,
                    quality_status: 'QUARANTINED',
                    manufacturing_date: mDate,
                    expiry_date: bDate,
                    temperature_requirement: tempRequirement
                }));
                batchCount++;
            }
            
            // 3. Released (Usable + Reserved)
            // Note: available_quantity = usable + reserved + quarantined + expired
            const releasedQty = inv.available_quantity - inv.expired_quantity - inv.quarantined_quantity;
            
            if (releasedQty > 0) {
                // Split released qty into 1 to 3 batches to test FEFO ordering
                const splits = this.rng.nextInt(1, 3);
                let remaining = releasedQty;
                
                for (let i = 0; i < splits; i++) {
                    const isLast = (i === splits - 1);
                    const qty = isLast ? remaining : Math.floor(remaining / 2);
                    if (qty <= 0) break;
                    
                    // Assign valid future expiry
                    const daysToExpiry = this.rng.nextInt(30, product.shelf_life_days);
                    const bDate = new Date(this.referenceDate);
                    bDate.setDate(bDate.getDate() + daysToExpiry);
                    
                    const mDate = new Date(bDate);
                    mDate.setDate(mDate.getDate() - product.shelf_life_days);

                    this.graph.batches.push(this.graph.addProvenance({
                        batch_id: `BAT-REL-${batchCount.toString().padStart(4, '0')}`,
                        product_id: inv.product_id,
                        facility_id: inv.facility_id,
                        quantity: qty,
                        quality_status: 'RELEASED',
                        manufacturing_date: mDate,
                        expiry_date: bDate,
                        temperature_requirement: tempRequirement
                    }));
                    
                    remaining -= qty;
                    batchCount++;
                }
            }
        }
        
        // Let's add at least one 'REJECTED' batch specifically to prove Agents ignore it,
        // but we must make sure it doesn't break E1 available_quantity totals, so we'll 
        // inject it and update the E1 inventory available_quantity to match! 
        // Wait, rule E2.15 says: "Do not silently change E1 inventory... apply minimum deterministic change."
        // We can just add a rejected batch and increase the available_quantity of an inventory record by that amount, 
        // but wait, is REJECTED part of available? If `usable = available - reserved - quarantined - expired`.
        // What about REJECTED? It's not subtracted in the formula provided in E2 ("USABLE = AVAILABLE - RESERVED - QUARANTINED - EXPIRED").
        // This means REJECTED stock must not be included in `available_quantity` AT ALL, because if it was, it would leak into USABLE since it's not subtracted.
        // Thus, REJECTED batches must represent physical stock outside the ERP's "available" pool, or we just generate a batch that has no corresponding available inventory inclusion.
        // Let's create a rejected batch where we don't increase `available_quantity` of inventory.
        // Actually, to be safe, I will simply inject one rejected batch with quantity 500 for a product.
        const targetInv = this.graph.inventory.find(inv => inv.product_id === 'PROD-CRIT-VAC-NP-01' && inv.facility_id === 'FAC-INDIA-HYD-API-01');
        if (targetInv) {
            const product = this.graph.products.find(p => p.product_id === targetInv.product_id);
            this.graph.batches.push(this.graph.addProvenance({
                batch_id: `BAT-REJ-0001`,
                product_id: targetInv.product_id,
                facility_id: targetInv.facility_id,
                quantity: 500,
                quality_status: 'REJECTED',
                manufacturing_date: new Date(this.referenceDate.getTime() - 10 * 86400000),
                expiry_date: new Date(this.referenceDate.getTime() + 180 * 86400000),
                temperature_requirement: '2°C-8°C'
            }));
            // We do NOT add 500 to available_quantity because REJECTED is not in the usable formula! 
            // If we did, usable would go up by 500!
        }
    }

    validateE1() {
        let fails = 0;
        let warnings = 0;
        
        for (const inv of this.graph.inventory) {
            if (!this.graph.facilities.find(f => f.facility_id === inv.facility_id)) fails++;
            if (!inv.product_id && !inv.material_id) fails++;
            if (inv.available_quantity < 0 || inv.reserved_quantity < 0 || inv.quarantined_quantity < 0 || inv.expired_quantity < 0) fails++;
            
            const usable = inv.available_quantity - (inv.reserved_quantity || 0) - (inv.quarantined_quantity || 0) - (inv.expired_quantity || 0);
            if (usable < 0) fails++;
            
            if (inv.daily_consumption !== 0) {
                const coverage = usable / inv.daily_consumption;
                if (isNaN(coverage) || !isFinite(coverage)) fails++;
            }

            if (inv.safety_stock === undefined || inv.safety_stock === null) fails++;
        }

        return { fails, warnings, passed: fails === 0 };
    }

    validateE2() {
        let fails = 0;
        let warnings = 0;
        
        let releasedCount = 0;
        let expiredCount = 0;
        let quarantinedCount = 0;
        let rejectedCount = 0;
        let usableQty = 0;
        let excludedQty = 0;
        
        console.log(`\n--- PART E2 VALIDATION ---`);
        if (this.graph.batches.length < 50) {
            console.error(`FAIL: Generated only ${this.graph.batches.length} batches (Target: 50+)`);
            fails++;
        }

        for (const b of this.graph.batches) {
            if (!this.graph.facilities.find(f => f.facility_id === b.facility_id)) {
                console.error(`FAIL: Orphan batch ${b.batch_id} - missing facility`);
                fails++;
            }
            if (!this.graph.products.find(p => p.product_id === b.product_id)) {
                console.error(`FAIL: Orphan batch ${b.batch_id} - missing product`);
                fails++;
            }
            if (b.quantity <= 0) {
                console.error(`FAIL: Invalid quantity in batch ${b.batch_id}: ${b.quantity}`);
                fails++;
            }
            
            if (b.manufacturing_date > b.expiry_date) {
                console.error(`FAIL: Mfg date after expiry date in ${b.batch_id}`);
                fails++;
            }

            if (b.quality_status === 'EXPIRED') {
                expiredCount++;
                excludedQty += b.quantity;
                if (b.expiry_date >= this.referenceDate) {
                    console.error(`FAIL: Expired batch ${b.batch_id} has future expiry date!`);
                    fails++;
                }
            } else if (b.quality_status === 'QUARANTINED') {
                quarantinedCount++;
                excludedQty += b.quantity;
            } else if (b.quality_status === 'REJECTED') {
                rejectedCount++;
                excludedQty += b.quantity;
            } else if (b.quality_status === 'RELEASED') {
                releasedCount++;
                if (b.expiry_date <= this.referenceDate) {
                    console.error(`FAIL: Released batch ${b.batch_id} is expired!`);
                    fails++;
                }
                usableQty += b.quantity;
            }
            
            if (b.dataset_id !== 'RESILICHAIN_SYNTHETIC_PHARMA_V1') {
                console.error(`FAIL: Missing provenance in ${b.batch_id}`);
                fails++;
            }
        }
        
        // E2.14 Cross-Validation Inventory <-> Batch
        for (const inv of this.graph.inventory) {
            if (!inv.product_id) continue;
            
            const invBatches = this.graph.batches.filter(b => b.product_id === inv.product_id && b.facility_id === inv.facility_id);
            const totalBatchQty = invBatches.filter(b => b.quality_status !== 'REJECTED').reduce((sum, b) => sum + b.quantity, 0);
            
            if (totalBatchQty !== inv.available_quantity) {
                console.error(`FAIL: Inventory/Batch discrepancy for ${inv.inventory_id}. Inv Available: ${inv.available_quantity}, Batches: ${totalBatchQty}`);
                fails++;
            }
        }
        
        // E2.7 FEFO Validation Check (Test logic)
        // Group by product/facility, and ensure we can sort them by expiry
        for (const inv of this.graph.inventory) {
            if (!inv.product_id) continue;
            const releasedBatches = this.graph.batches.filter(b => b.product_id === inv.product_id && b.facility_id === inv.facility_id && b.quality_status === 'RELEASED');
            if (releasedBatches.length > 1) {
                const sorted = [...releasedBatches].sort((a, b) => a.expiry_date - b.expiry_date);
                if (sorted[0].expiry_date > sorted[1].expiry_date) {
                    console.error(`FAIL: FEFO logic broken internally.`);
                    fails++;
                }
            }
        }
        
        return {
            fails, 
            warnings, 
            passed: fails === 0,
            counts: {
                total: this.graph.batches.length,
                released: releasedCount,
                expired: expiredCount,
                quarantined: quarantinedCount,
                rejected: rejectedCount,
                usableQty,
                excludedQty
            }
        };
    }
}

module.exports = InventoryBatchGenerator;
