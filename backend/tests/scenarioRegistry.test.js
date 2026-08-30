const scenarioOverlayService = require('../services/scenarioOverlayService');
const { DEMO_SCENARIOS } = require('../config/demoScenarios');
const { generateGraph } = require('../scripts/synthetic/generateSyntheticGraph');
const mongoose = require('mongoose');

describe('Scenario Registry and Overlay System', () => {

    beforeAll(() => {
        // Disconnect mongoose if it auto-connects to avoid hanging open handles in tests
        mongoose.disconnect();
    });

    test('All 10 scenarios exist and have unique IDs', () => {
        const scenarios = scenarioOverlayService.getScenarios();
        expect(scenarios.length).toBe(10);
        
        const ids = new Set(scenarios.map(s => s.scenario_id));
        expect(ids.size).toBe(10);
    });

    test('Nepal scenario exists and resolves correctly', () => {
        const nepal = scenarioOverlayService.getScenarioDefinition('NEPAL_FLOOD_CRITICAL_VACCINE');
        expect(nepal).toBeDefined();
        expect(nepal.affected_facilities).toContain('FAC-NEPAL-KTM-HUB-01');
        expect(nepal.affected_products).toContain('PROD-CRIT-VAC-NP-01');
        expect(nepal.overlay_rules.signal).toBeDefined();
    });

    test('Overlay context pipeline resolution does not mutate master', () => {
        const nepal = scenarioOverlayService.getScenarioDefinition('NEPAL_FLOOD_CRITICAL_VACCINE');
        // Snapshot original
        const originalString = JSON.stringify(nepal);

        const context = scenarioOverlayService.getPipelineContext('NEPAL_FLOOD_CRITICAL_VACCINE');
        expect(context.signal_data.signal_id).toBeDefined();
        
        // Assert the original object hasn't been mutated with the signal_id
        const postString = JSON.stringify(nepal);
        expect(originalString).toEqual(postString);
    });

    test('Provenance is correctly assigned', () => {
        const scenarios = scenarioOverlayService.getScenarios();
        for (const s of scenarios) {
            expect(s.provenance.enterprise_data_mode).toBe('SYNTHETIC');
            expect(s.data_mode).toBe('SIMULATED');
        }
    });

    test('Invalid scenarios throw safely', () => {
        expect(() => {
            scenarioOverlayService.getScenarioDefinition('INVALID_SCENARIO_ID');
        }).toThrow('Scenario not found: INVALID_SCENARIO_ID');
    });

    test('Master graph regression counts check', () => {
        const graph = generateGraph();
        
        const preCounts = {
            inventory: graph.inventory.length,
            batches: graph.batches.length,
            productionOrders: graph.production_orders.length,
            demand: graph.demand.length,
            routes: graph.logistics_routes.length,
            facilities: graph.facilities.length
        };
        
        // Act like we are querying the scenario
        const context = scenarioOverlayService.getPipelineContext('NEPAL_FLOOD_CRITICAL_VACCINE');
        
        const postCounts = {
            inventory: graph.inventory.length,
            batches: graph.batches.length,
            productionOrders: graph.production_orders.length,
            demand: graph.demand.length,
            routes: graph.logistics_routes.length,
            facilities: graph.facilities.length
        };
        
        expect(preCounts).toEqual(postCounts);
    });
});
