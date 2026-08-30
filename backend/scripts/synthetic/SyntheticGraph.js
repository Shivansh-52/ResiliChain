const mongoose = require('mongoose');

class SyntheticGraph {
    constructor() {
        this.dataset_id = "RESILICHAIN_SYNTHETIC_PHARMA_V1";
        this.seed_version = "1.0.0";
        this.data_mode = "SYNTHETIC";
        
        this.facilities = [];
        this.suppliers = [];
        this.warehouses = [];
        this.products = [];
        this.materials = [];
        this.batches = [];
        this.inventory = [];
        this.purchaseOrders = [];
        this.shipments = [];
        this.logisticsRoutes = [];
        this.productionOrders = [];
        this.demand = [];
    }

    createId() {
        return new mongoose.Types.ObjectId();
    }

    addProvenance(record) {
        return {
            ...record,
            data_mode: this.data_mode,
            dataset_id: this.dataset_id,
            seed_version: this.seed_version
        };
    }
}

module.exports = SyntheticGraph;
