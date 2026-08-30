# SCENARIO REGISTRY & NON-DESTRUCTIVE OVERLAYS

## 1. Scenario Architecture
The Scenario Registry allows the unified ResiliChain system to model diverse, complex disruptions across a deterministic enterprise graph. Scenarios are defined conceptually as static templates that resolve against the underlying MongoDB collections. 

Rather than duplicating data or hardcoding fake entries, scenarios are defined using logical queries that map dynamically onto the `RESILICHAIN_SYNTHETIC_PHARMA_V1` dataset.

## 2. Scenario Registry
The core configuration is stored in `backend/config/demoScenarios.js`. It contains 10 specialized scenarios mapped across various categories (e.g., NATURAL_DISASTER, GEOPOLITICAL, SUPPLIER).

Each scenario configures:
- Disruption category & type.
- Deterministic IDs of affected facilities, products, and suppliers.
- Expected impact severity.
- Recommended UI/Demo mapping.
- Overlay Rules.

## 3. Overlay Model
Overlays (`backend/services/scenarioOverlayService.js`) extract the conditions for a scenario (e.g., blocking a specific route, or delaying a shipment) and construct an isolated, in-memory execution context for the pipeline. 

**CRITICAL SAFEGUARD**: Scenario overlays **DO NOT MUTATE** the synthetic master dataset. They synthesize the current state combined with scenario parameters, ensuring the database remains exactly in its original `Part E/F/G` deterministic state.

## 4. Nepal Scenario
The flagship demonstration scenario remains `NEPAL_FLOOD_CRITICAL_VACCINE`.
The scenario precisely maps to the existing constraints from `Part E3`:
- Critical Vaccine (`PROD-CRIT-VAC-NP-01`)
- Nepal Distribution Hub (`FAC-NEPAL-KTM-HUB-01`)
- India Production (`FAC-INDIA-HYD-API-01`)
- Associated Demand, Shipments, and Routes.
This scenario is marked with `recommended_demo_path: true`.

## 5. Other Scenarios
Additional deterministic scenarios include:
1. Japan Earthquake — Component Shortage
2. Suez / Red Sea Shipping Disruption
3. Germany Supplier Failure
4. India Heatwave — Production Capacity Risk
5. Port Closure — Logistics Disruption
6. Single-Source Supplier Failure
7. Cold-Chain Failure
8. Cyber / System Disruption
9. Multi-Disruption Supply Shock

## 6. Provenance
Every scenario explicitly carries synthetic provenance tags:
```json
{
  "enterprise_data_mode": "SYNTHETIC",
  "dataset_id": "RESILICHAIN_SYNTHETIC_PHARMA_V1",
  "seed_version": "1.0.0"
}
```
Scenarios themselves are marked with `data_mode: 'SIMULATED'`, clearly distinguishing them from active `LIVE` API signals.

## 7. Data Isolation
The Master dataset acts as the "source of truth". When a scenario is previewed or activated, the system aggregates data from the DB into an execution payload. 
The scenario switching capability does NOT trigger `dropDatabase()` or `deleteMany()`.

## 8. Pipeline Integration
The REST API accepts `POST /api/pipeline/run` with a `scenarioId`. The pipeline leverages `ScenarioOverlayService.getPipelineContext(scenarioId)` to inject the exact disruption signal defined in the overlay rules into **Agent 1** (Disruption Sensing), bypassing the old hardcoded Nepal mock.

## 9. Security Boundaries
Agents 1 through 10 remain strictly frozen. The overlay engine acts strictly as the initiator (feeding Agent 1) and does not artificially manipulate the Agent decision processes (Agents 2-8) or Blockchain signatures.

## 10. Testing
Comprehensive test coverage is implemented in `backend/tests/scenarioRegistry.test.js` validating:
- The exact existence and uniqueness of the 10 scenarios.
- Precise alignment with the Nepal scenario parameters.
- Immutable graph metrics (verifying master collections are entirely untouched by the overlay system).

## 11. How to Add Future Scenarios
1. Open `backend/config/demoScenarios.js`.
2. Append a new scenario template matching the established JSON structure.
3. Configure `overlay_rules.signal` to define how Agent 1 intercepts the disruption.
4. Ensure referenced entity IDs (e.g., Facilities, Products) exist deterministically in the baseline generator output.
