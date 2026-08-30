const DEMO_SCENARIOS = [
    {
        scenario_id: 'NEPAL_FLOOD_CRITICAL_VACCINE',
        scenario_name: 'Nepal Flood — Critical Vaccine',
        description: 'Severe flooding near Kathmandu affects distribution routes, putting critical vaccine inventory coverage at risk.',
        category: 'NATURAL_DISASTER',
        severity: 'CRITICAL',
        data_mode: 'SIMULATED',
        disruption_type: 'NATURAL_DISASTER',
        affected_region: 'Kathmandu, Nepal',
        affected_facilities: ['FAC-NEPAL-KTM-HUB-01', 'FAC-INDIA-HYD-API-01', 'FAC-INDIA-DEL-HUB-01'], // Explicitly referencing the seed records
        affected_suppliers: [],
        affected_products: ['PROD-CRIT-VAC-NP-01'],
        affected_materials: ['MAT-CRIT-VAC-ANTIGEN-01'],
        affected_shipments: ['SHP-NP-CRIT-01'],
        human_priority: 'CRITICAL',
        expected_business_impact: 'HIGH',
        recommended_demo_path: true,
        provenance: {
            enterprise_data_mode: 'SYNTHETIC',
            dataset_id: 'RESILICHAIN_SYNTHETIC_PHARMA_V1',
            seed_version: '1.0.0'
        },
        overlay_rules: {
            signal: {
                source_type: 'NEWS',
                title: 'Nepal Flooding',
                description: 'Severe flooding reported in Nepal affecting industrial zones and distribution hubs.',
                location: { type: 'Point', coordinates: [85.324, 27.717] },
            },
            route_effects: [
                { route_id: 'RT-IN-NP-ROAD-01', status: 'EXPOSED', risk_level: 'HIGH' }
            ],
            inventory_effects: [
                { inventory_id: 'INV-NP-CRIT-01', constraint: 'BELOW_TARGET_COVERAGE', calculated_coverage_days: 2 }
            ],
            production_effects: [
                { production_order_id: 'PRD-IN-MFG-01', status: 'AT_RISK' }
            ],
            demand_effects: [
                { demand_id: 'DMD-NP-CRIT-01', status: 'EXPOSED' }
            ]
        }
    },
    {
        scenario_id: 'JAPAN_EARTHQUAKE_COMPONENT_SHORTAGE',
        scenario_name: 'Japan Earthquake — Component Shortage',
        description: 'A massive earthquake in Japan halts manufacturing for a critical supplier, causing downstream production constraints.',
        category: 'NATURAL_DISASTER',
        severity: 'HIGH',
        data_mode: 'SIMULATED',
        disruption_type: 'EARTHQUAKE',
        affected_region: 'Tokyo, Japan',
        affected_facilities: ['FAC-JAPAN-NRT-HUB-01'], // Just an example ID for overlay resolving
        affected_suppliers: ['SUP-JAPAN-COMP-01'],
        affected_products: ['PROD-ONCO-06', 'PROD-BIOTHER-08'],
        affected_materials: ['MAT-VIAL-02'],
        affected_shipments: [],
        human_priority: 'HIGH',
        expected_business_impact: 'CRITICAL',
        recommended_demo_path: false,
        provenance: {
            enterprise_data_mode: 'SYNTHETIC',
            dataset_id: 'RESILICHAIN_SYNTHETIC_PHARMA_V1',
            seed_version: '1.0.0'
        },
        overlay_rules: {
            signal: {
                source_type: 'SEISMIC_SENSOR',
                title: 'Japan 7.2 Magnitude Earthquake',
                description: 'Earthquake damages critical pharmaceutical glass and vial supplier.',
                location: { type: 'Point', coordinates: [139.6917, 35.6895] },
            },
            route_effects: [],
            inventory_effects: [],
            production_effects: [
                { match_material_id: 'MAT-VIAL-02', status: 'BLOCKED', reason: 'MATERIAL_SHORTAGE' }
            ],
            demand_effects: []
        }
    },
    {
        scenario_id: 'SUEZ_RED_SEA_SHIPPING_DISRUPTION',
        scenario_name: 'Suez / Red Sea Shipping Disruption',
        description: 'Geopolitical tension forces shipping lines to divert around the Cape of Good Hope, adding 14 days to transit times.',
        category: 'GEOPOLITICAL',
        severity: 'MEDIUM',
        data_mode: 'SIMULATED',
        disruption_type: 'GEOPOLITICAL',
        affected_region: 'Red Sea / Suez Canal',
        affected_facilities: [],
        affected_suppliers: [],
        affected_products: ['PROD-STDMED-15', 'PROD-CHRONIC-12'],
        affected_materials: ['MAT-EXCIPIENT-07'],
        affected_shipments: [],
        human_priority: 'MEDIUM',
        expected_business_impact: 'HIGH',
        recommended_demo_path: false,
        provenance: {
            enterprise_data_mode: 'SYNTHETIC',
            dataset_id: 'RESILICHAIN_SYNTHETIC_PHARMA_V1',
            seed_version: '1.0.0'
        },
        overlay_rules: {
            signal: {
                source_type: 'LOGISTICS_API',
                title: 'Red Sea Shipping Halt',
                description: 'Vessels diverted away from the Red Sea due to security threats.',
                location: { type: 'Point', coordinates: [32.3489, 27.7027] },
            },
            route_effects: [
                { match_mode: 'OCEAN', transit_delay_hours: 336, status: 'DELAYED' }
            ],
            inventory_effects: [],
            production_effects: [],
            demand_effects: []
        }
    },
    {
        scenario_id: 'GERMANY_SUPPLIER_FAILURE',
        scenario_name: 'Germany Supplier Failure',
        description: 'A major API supplier in Germany halts production due to regulatory non-compliance.',
        category: 'SUPPLIER',
        severity: 'HIGH',
        data_mode: 'SIMULATED',
        disruption_type: 'REGULATORY',
        affected_region: 'Frankfurt, Germany',
        affected_facilities: ['FAC-GERMANY-FRA-API-01'],
        affected_suppliers: ['SUP-GERMANY-API-01'],
        affected_products: ['PROD-INSULIN-03'],
        affected_materials: ['MAT-API-INSULIN-06'],
        affected_shipments: [],
        human_priority: 'HIGH',
        expected_business_impact: 'HIGH',
        recommended_demo_path: false,
        provenance: {
            enterprise_data_mode: 'SYNTHETIC',
            dataset_id: 'RESILICHAIN_SYNTHETIC_PHARMA_V1',
            seed_version: '1.0.0'
        },
        overlay_rules: {
            signal: {
                source_type: 'REGULATORY_API',
                title: 'EMA Facility Suspension',
                description: 'Supplier operations suspended pending audit compliance.',
                location: { type: 'Point', coordinates: [8.6821, 50.1109] },
            },
            route_effects: [],
            inventory_effects: [],
            production_effects: [
                { match_facility_id: 'FAC-GERMANY-FRA-API-01', capacity_reduction: 1.0, status: 'BLOCKED' }
            ],
            demand_effects: []
        }
    },
    {
        scenario_id: 'INDIA_HEATWAVE_PRODUCTION_CAPACITY_RISK',
        scenario_name: 'India Heatwave — Production Capacity Risk',
        description: 'Severe heatwave causes power grid instability and threatens cold-storage capability at major facilities.',
        category: 'WEATHER',
        severity: 'HIGH',
        data_mode: 'SIMULATED',
        disruption_type: 'EXTREME_WEATHER',
        affected_region: 'Hyderabad, India',
        affected_facilities: ['FAC-INDIA-HYD-API-01'],
        affected_suppliers: [],
        affected_products: ['PROD-CRIT-VAC-NP-01', 'PROD-PED-VAC-02'],
        affected_materials: [],
        affected_shipments: [],
        human_priority: 'CRITICAL',
        expected_business_impact: 'HIGH',
        recommended_demo_path: false,
        provenance: {
            enterprise_data_mode: 'SYNTHETIC',
            dataset_id: 'RESILICHAIN_SYNTHETIC_PHARMA_V1',
            seed_version: '1.0.0'
        },
        overlay_rules: {
            signal: {
                source_type: 'WEATHER_API',
                title: 'Extreme Heatwave Warning',
                description: 'Temperatures exceeding 48°C stressing power grids and cold chain infrastructure.',
                location: { type: 'Point', coordinates: [78.4867, 17.3850] },
            },
            route_effects: [],
            inventory_effects: [
                { match_facility_id: 'FAC-INDIA-HYD-API-01', match_cold_chain: true, status: 'AT_RISK' }
            ],
            production_effects: [
                { match_facility_id: 'FAC-INDIA-HYD-API-01', status: 'AT_RISK', reason: 'CAPACITY_CONSTRAINT' }
            ],
            demand_effects: []
        }
    },
    {
        scenario_id: 'PORT_CLOSURE_LOGISTICS_DISRUPTION',
        scenario_name: 'Port Closure — Logistics Disruption',
        description: 'Labor strike completely halts operations at a major logistics hub port.',
        category: 'PORT',
        severity: 'MEDIUM',
        data_mode: 'SIMULATED',
        disruption_type: 'LABOR_STRIKE',
        affected_region: 'Singapore',
        affected_facilities: ['FAC-SG-HUB-01'],
        affected_suppliers: [],
        affected_products: [],
        affected_materials: [],
        affected_shipments: [],
        human_priority: 'LOW',
        expected_business_impact: 'HIGH',
        recommended_demo_path: false,
        provenance: {
            enterprise_data_mode: 'SYNTHETIC',
            dataset_id: 'RESILICHAIN_SYNTHETIC_PHARMA_V1',
            seed_version: '1.0.0'
        },
        overlay_rules: {
            signal: {
                source_type: 'NEWS',
                title: 'Singapore Port Strike',
                description: 'Port operations completely halted due to ongoing labor disputes.',
                location: { type: 'Point', coordinates: [103.8198, 1.3521] },
            },
            route_effects: [
                { match_origin: 'FAC-SG-HUB-01', status: 'BLOCKED' },
                { match_destination: 'FAC-SG-HUB-01', status: 'BLOCKED' }
            ],
            inventory_effects: [],
            production_effects: [],
            demand_effects: []
        }
    },
    {
        scenario_id: 'SINGLE_SOURCE_SUPPLIER_FAILURE',
        scenario_name: 'Single-Source Supplier Failure',
        description: 'A sole supplier of a critical biological API reports a contamination event, halting all global deliveries.',
        category: 'SUPPLIER',
        severity: 'CRITICAL',
        data_mode: 'SIMULATED',
        disruption_type: 'QUALITY_EVENT',
        affected_region: 'Switzerland',
        affected_facilities: [],
        affected_suppliers: ['SUP-SWISS-API-01'],
        affected_products: ['PROD-MAB-04'],
        affected_materials: ['MAT-GEN-009'],
        affected_shipments: [],
        human_priority: 'HIGH',
        expected_business_impact: 'CRITICAL',
        recommended_demo_path: true,
        provenance: {
            enterprise_data_mode: 'SYNTHETIC',
            dataset_id: 'RESILICHAIN_SYNTHETIC_PHARMA_V1',
            seed_version: '1.0.0'
        },
        overlay_rules: {
            signal: {
                source_type: 'REGULATORY_API',
                title: 'Contamination at Swiss API Facility',
                description: 'Batch contamination forces complete shutdown of critical biological API production line.',
                location: { type: 'Point', coordinates: [8.2275, 46.8182] },
            },
            route_effects: [],
            inventory_effects: [
                { match_supplier_id: 'SUP-SWISS-API-01', status: 'QUARANTINED' }
            ],
            production_effects: [
                { match_material_id: 'MAT-GEN-009', status: 'BLOCKED', reason: 'SINGLE_SOURCE_DEPENDENCY' }
            ],
            demand_effects: []
        }
    },
    {
        scenario_id: 'COLD_CHAIN_FAILURE',
        scenario_name: 'Cold-Chain Failure',
        description: 'A major logistics provider experiences temperature excursions in transit, spoiling a shipment of pediatric vaccines.',
        category: 'COLD_CHAIN',
        severity: 'HIGH',
        data_mode: 'SIMULATED',
        disruption_type: 'TEMPERATURE_EXCURSION',
        affected_region: 'In-Transit (Global)',
        affected_facilities: [],
        affected_suppliers: [],
        affected_products: ['PROD-PED-VAC-02'],
        affected_materials: [],
        affected_shipments: [],
        human_priority: 'HIGH',
        expected_business_impact: 'MEDIUM',
        recommended_demo_path: true,
        provenance: {
            enterprise_data_mode: 'SYNTHETIC',
            dataset_id: 'RESILICHAIN_SYNTHETIC_PHARMA_V1',
            seed_version: '1.0.0'
        },
        overlay_rules: {
            signal: {
                source_type: 'IOT_SENSOR',
                title: 'Temperature Excursion Alert',
                description: 'Shipment of vaccines exceeded 8°C limit for 4 hours.',
                location: { type: 'Point', coordinates: [0, 0] },
            },
            route_effects: [],
            inventory_effects: [],
            production_effects: [],
            demand_effects: [
                { match_product_id: 'PROD-PED-VAC-02', status: 'EXPOSED' }
            ]
        }
    },
    {
        scenario_id: 'CYBER_SYSTEM_DISRUPTION',
        scenario_name: 'Cyber / System Disruption',
        description: 'A ransomware attack takes a major contract manufacturing organization offline.',
        category: 'GEOPOLITICAL',
        severity: 'CRITICAL',
        data_mode: 'SIMULATED',
        disruption_type: 'CYBER_ATTACK',
        affected_region: 'North America',
        affected_facilities: ['FAC-USA-NY-MFG-01'],
        affected_suppliers: [],
        affected_products: ['PROD-ANTIVIRAL-05'],
        affected_materials: [],
        affected_shipments: [],
        human_priority: 'CRITICAL',
        expected_business_impact: 'CRITICAL',
        recommended_demo_path: false,
        provenance: {
            enterprise_data_mode: 'SYNTHETIC',
            dataset_id: 'RESILICHAIN_SYNTHETIC_PHARMA_V1',
            seed_version: '1.0.0'
        },
        overlay_rules: {
            signal: {
                source_type: 'IT_SECURITY',
                title: 'Ransomware Outage at NY CMO',
                description: 'All IT and OT systems encrypted, production completely halted.',
                location: { type: 'Point', coordinates: [-74.0060, 40.7128] },
            },
            route_effects: [],
            inventory_effects: [],
            production_effects: [
                { match_facility_id: 'FAC-USA-NY-MFG-01', status: 'BLOCKED', reason: 'SYSTEM_OUTAGE' }
            ],
            demand_effects: []
        }
    },
    {
        scenario_id: 'MULTI_REGION_WEATHER_DISRUPTION',
        scenario_name: 'Multi-Disruption Supply Shock',
        description: 'Simultaneous hurricane in the Gulf Coast and supplier delay in Europe creates a cascading multi-region shortage.',
        category: 'MULTI_DISRUPTION',
        severity: 'CRITICAL',
        data_mode: 'SIMULATED',
        disruption_type: 'MULTI_NODE_FAILURE',
        affected_region: 'Global',
        affected_facilities: ['FAC-USA-MIA-HUB-01'],
        affected_suppliers: ['SUP-GERMANY-API-01'],
        affected_products: ['PROD-EMERGENCY-09', 'PROD-IVFLUID-10'],
        affected_materials: [],
        affected_shipments: [],
        human_priority: 'CRITICAL',
        expected_business_impact: 'CRITICAL',
        recommended_demo_path: true,
        provenance: {
            enterprise_data_mode: 'SYNTHETIC',
            dataset_id: 'RESILICHAIN_SYNTHETIC_PHARMA_V1',
            seed_version: '1.0.0'
        },
        overlay_rules: {
            signal: {
                source_type: 'MULTI_INTELLIGENCE',
                title: 'Cascading Global Disruptions',
                description: 'Hurricane affecting US ports coinciding with major supplier outage in Europe.',
                location: { type: 'Point', coordinates: [0, 0] },
            },
            route_effects: [
                { match_destination: 'FAC-USA-MIA-HUB-01', status: 'DELAYED', transit_delay_hours: 120 }
            ],
            inventory_effects: [
                { match_supplier_id: 'SUP-GERMANY-API-01', status: 'DELAYED' }
            ],
            production_effects: [],
            demand_effects: [
                { match_product_id: 'PROD-EMERGENCY-09', status: 'EXPOSED' }
            ]
        }
    }
];

module.exports = {
    DEMO_SCENARIOS,
    getScenarioById: (id) => DEMO_SCENARIOS.find(s => s.scenario_id === id),
    getAllScenarios: () => DEMO_SCENARIOS
};
