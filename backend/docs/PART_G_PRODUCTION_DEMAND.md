# PART G: PRODUCTION + DEMAND DIGITAL TWIN

## 1. Purpose
Part G establishes the Production and Demand generation within the Synthetic Pharmaceutical Digital Twin. It provides deterministic, mathematically consistent enterprise-level data mapping regions, products, production capacity, and supply shortages.

All enterprise production and demand values are synthetic and intended for demonstration.

## 2. Production Model
ProductionOrders reflect the planned and active pharmaceutical manufacturing processes. They map directly to `Products`, run at specific `Facilities`, and consume upstream `Materials`.

Each ProductionOrder includes:
- **Planned Timing**: Configured lead times for start and end dates.
- **Required Quantity**: Target volume.
- **Material Requirements**: Quantities calculated against material recipes.
- **Priority**: Based on the medical criticality of the output product.
- **Status**: e.g., `PLANNED`, `IN_PROGRESS`, `COMPLETED`, `BLOCKED`, `AT_RISK`.

## 3. Demand Model
Demand records represent aggregated regional requirements rather than individual patient records. They are mathematically linked to `Products` and `Facilities` (Hubs/Regions).

Each Demand record includes:
- **Daily Demand**: Baseline daily consumption.
- **Forecast Demand**: Projected need over a horizon (e.g., 30 days).
- **Priority**: Correlates directly with product criticality (e.g., `CRITICAL`, `HIGH`).

## 4. Production Mathematics
The generation enforces deterministic logic:
- Total required material quantity = Target Production volume * Material Consumption ratio.
- Time constraints ensure `planned_end > planned_start`.
- The simulation can demonstrate scenarios where required material volume exceeds usable upstream inventory coverage, leading to `BLOCKED` or `AT_RISK` states.

## 5. Demand Mathematics
Demand generation establishes a baseline `daily_demand`. Forecasts are deterministically derived by projecting daily demand across a `forecast_horizon_days`. This creates the mathematical stress needed to evaluate if downstream inventory coverage can satisfy future projections.

## 6. Critical Vaccine Scenario
The critical vaccine (`PROD-CRIT-VAC-NP-01`) is flagged with `CRITICAL` human priority. Demand records and ProductionOrders related to this item inherit this high-priority status, allowing upstream constraints to flag explicitly critical human-impact scenarios.

## 7. Nepal Scenario
In alignment with Part E3, the dataset contains a specialized flagship scenario localized in Nepal (Kathmandu).
- Demand is explicitly injected at the Kathmandu distribution hub.
- Production is tied to the India manufacturing facility (`FAC-INDIA-HYD-API-01`).
- The disruption of the Nepal flood exposes this specific production-demand-logistics pipeline, forcing alternative routing to meet the `CRITICAL` demand.

## 8. Dependency Graph
The generated structures seamlessly connect to the existing synthetic graph:
- **Production**: `ProductionOrder` -> `Product` -> `Material` -> `Facility` -> `Inventory`
- **Demand**: `Demand` -> `Product` -> `Facility` (Region) -> `Inventory`

There are no orphan entities. Every Demand region corresponds to a generated facility or warehouse, and every ProductionOrder validates against existing Product and Material IDs.

## 9. Provenance
Every ProductionOrder and Demand record includes:
- `data_mode`: "SYNTHETIC"
- `dataset_id`: "RESILICHAIN_SYNTHETIC_PHARMA_V1"
- `seed_version`: "1.0.0"

This strictly segregates synthetic modeling data from live system signals.

## 10. Validation Rules
The in-memory validation ensures:
1. Minimum count (>= 30) for ProductionOrders and Demand.
2. Complete absence of orphan records (all `facility_id`, `product_id`, and `material_id` references exist).
3. Correct integration of the Nepal critical vaccine IDs (`PRD-IN-MFG-01`, `DMD-NP-CRIT-01`).
4. Strict regression protection (verifying Part E/F structures like Batches, Inventory, and Routes remain unaltered in size).
5. No negative quantities for production requirements or daily demand.

## 11. Determinism
Generation is bound by a fixed random seed (`20260830`) driven by the `DeterministicRNG`. Running generation multiple times produces identical logical outcomes for ID mapping, statuses, and quantity formulas.

## 12. Known Limitations
- The current implementation establishes the synthetic reality but does NOT generate the real-time AI impact analysis output (Agents 2-7).
- Production capacity is modeled at a per-order constraint rather than continuous facility throughput.
- Patient impact is limited to regional aggregate supply constraint scenarios; individual health records are intentionally excluded.
