# Nepal Flagship Scenario (E3)

## Scenario ID
`NEPAL_FLOOD_CRITICAL_VACCINE`

## Purpose
Demonstrate the ResiliChain disruption-to-recovery pipeline (Agents 1-10) using a life-critical pharmaceutical supply chain. The scenario explicitly tests logic around safety stock protection, expiry evaluation, cold-chain continuity, and inventory coverage gaps under a geographic disruption.

## Data Provenance
- `data_mode`: `SYNTHETIC` (for enterprise network) and `SIMULATED` (for the disruption event).
- `dataset_id`: `RESILICHAIN_SYNTHETIC_PHARMA_V1`
- `seed_version`: `1.0.0`
- Geographic coordinates represent real-world locations, but all enterprise data is **SYNTHETIC** and deterministic for testing.

## Geographic Locations
- **Nepal / Kathmandu**: Destination and Demand center.
- **India**: Sourcing and manufacturing region.
- **Singapore**: Additional source validation node (Source C).

## Product
- `PROD-CRIT-VAC-NP-01` (CRITICAL_VACCINE_NP)
- `temperature_sensitive`: `true`
- `cold_chain_required`: `true`
- Temperature Requirement: `2°C-8°C`

## Demand
- `DMD-NP-CRIT-01` (Synthetic Regional Profile)
- Daily Demand: 5000 units.

## Inventory Sources & Analysis (Agent 5 Expected Results)

### Source A (`INV-IN-MFG-CRIT-01`)
- **Status**: INFEASIBLE (`SOURCE_SAFETY_STOCK_VIOLATION`)
- **Reason**: While having a massive 500k inventory, local daily demand (400k) and safety stock (50k) limits the transferable surplus to an unsafe level, protecting against secondary shortages.

### Source B (`INV-IN-HUB-CRIT-01`)
- **Status**: FEASIBLE
- **Reason**: Has a healthy transferable surplus (`>0`) after accounting for reserved quantities, local demand, and safety stock. It is cold-chain compatible.

### Source C (`INV-SG-HUB-CRIT-01`)
- **Status**: INFEASIBLE (`INELIGIBLE_INVENTORY`)
- **Reason**: Total available inventory is marked as `EXPIRED`. Zero usable inventory.

### Source D (`INV-IN-NOC-CRIT-01`)
- **Status**: INFEASIBLE (`COLD_CHAIN_INCOMPATIBLE`)
- **Reason**: Physical availability exists, but the source facility does not support cold-chain (`cold_chain_supported = false`).

## Expected Agent Results
- **Agent 2 (Impact Analysis)**: Identifies Kathmandu facility in disruption radius, recognizes `CRITICAL` human priority.
- **Agent 3 (Supplier)**: Identifies source API dependencies.
- **Agent 4 (Logistics)**: Evaluates Air and Road logistics.
- **Agent 5 (Inventory)**: Derives feasible transferable quantity strictly from Source B.
- **Agent 8 (Compliance & Guardian)**: Validates constraints mathematically (cold chain continuity, ID matching, quantity limits).
- **Agent 9 & 10**: Observe and report without mutating decision logic.

## Boundaries
- **Human Approval**: Mandatory after Agent 8 Guardian validation.
- **Blockchain**: Hooks act as an audit/trust layer, verifying `decision_package_hash` deterministically.
