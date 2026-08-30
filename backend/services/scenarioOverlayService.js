const { getScenarioById, getAllScenarios } = require('../config/demoScenarios');
const Product = require('../models/Product');
const Facility = require('../models/Facility');
const Supplier = require('../models/Supplier');

class ScenarioOverlayService {
    
    /**
     * Retrieve all available demonstration scenarios.
     */
    getScenarios() {
        return getAllScenarios();
    }

    /**
     * Retrieve a specific scenario definition.
     */
    getScenarioDefinition(scenarioId) {
        const scenario = getScenarioById(scenarioId);
        if (!scenario) throw new Error(`Scenario not found: ${scenarioId}`);
        return scenario;
    }

    /**
     * Get a rich preview of the scenario by joining the configuration
     * with the actual synthetic enterprise graph. Does NOT mutate the database.
     */
    async getScenarioPreview(scenarioId) {
        const scenario = this.getScenarioDefinition(scenarioId);
        
        // Deep copy to prevent accidental mutation of the config
        const preview = JSON.parse(JSON.stringify(scenario));
        
        // Enhance with actual database names where available
        try {
            if (preview.affected_products && preview.affected_products.length > 0) {
                const products = await Product.find({ product_id: { $in: preview.affected_products } }, 'product_id name category');
                preview.affected_products_details = products;
            }
            
            if (preview.affected_facilities && preview.affected_facilities.length > 0) {
                const facilities = await Facility.find({ facility_id: { $in: preview.affected_facilities } }, 'facility_id name type city country');
                preview.affected_facilities_details = facilities;
            }
            
            if (preview.affected_suppliers && preview.affected_suppliers.length > 0) {
                const suppliers = await Supplier.find({ supplier_id: { $in: preview.affected_suppliers } }, 'supplier_id name country');
                preview.affected_suppliers_details = suppliers;
            }
        } catch (e) {
            // DB might not be connected in some test environments, just return the basic preview
            console.warn(`[ScenarioOverlay] Warning: Could not fetch DB enhancements for preview: ${e.message}`);
        }
        
        return preview;
    }

    /**
     * Prepare the execution context for the pipeline.
     * Extracts the specific disruption signal from the scenario overlay to pass into Agent 1.
     */
    getPipelineContext(scenarioId) {
        const scenario = this.getScenarioDefinition(scenarioId);
        
        if (!scenario.overlay_rules || !scenario.overlay_rules.signal) {
            throw new Error(`Scenario ${scenarioId} does not define a disruption signal in its overlay rules.`);
        }
        
        return {
            scenario_id: scenario.scenario_id,
            signal_data: {
                signal_id: `SIG-${scenario.scenario_id}-${Date.now()}`,
                ...scenario.overlay_rules.signal,
                data_mode: scenario.data_mode
            },
            human_priority: scenario.human_priority,
            overlay_rules: scenario.overlay_rules
        };
    }
}

module.exports = new ScenarioOverlayService();
