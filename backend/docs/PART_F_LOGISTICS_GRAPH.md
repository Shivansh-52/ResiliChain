# PART F - LOGISTICS GRAPH

## Synthetic Logistics Network
Generates 50+ deterministic Purchase Orders, 50+ Shipments, and 50+ Logistics Routes mathematically grounded in the inventory and facility master data.

## PO Relationships
- `supplier_id` → Valid generated supplier.
- `material_id` / `product_id` → Reconciled with supplier's `materials_supplied` array.
- **Quantity Reconciliation**: `Shipment sum quantity <= PO ordered quantity`.

## Shipment Relationships
- Links `origin_facility_id` and `destination_facility_id`.
- Reconciled with corresponding POs. Statuses are logically sequenced (`OPEN`, `PARTIALLY_FULFILLED`, `FULFILLED`).

## Route Relationships
- Connected deterministic routes that support `origin` and `destination` facility mappings.
- Maintains attributes: `capacity`, `transit_hours`, `distance_km`, `risk_level`, `cold_chain_supported`.

## Nepal Flagship Routes
- **Air Route (`RT-IN-NP-AIR-01`)**: `AIR` transport from India to Kathmandu. Cold-chain compatible, `risk_level = LOW`. 
- **Road Route (`RT-IN-NP-ROAD-01`)**: `ROAD` transport from India to Kathmandu. Exposed to geographic disruption `risk_level = HIGH`.

## UI Map Metadata
Routes explicitly emit `origin` and `destination` references and `transport_mode` (`AIR` vs `ROAD`) strings mapped to frontend visualizer endpoints, without manually hardcoding recovery paths.

## Validation and Downstream Behavior
Agent 3 can trace back POs to alternative suppliers. Agent 4 evaluates Air vs Road constraints. Agent 8 cross-verifies ID mapping and route continuity.
