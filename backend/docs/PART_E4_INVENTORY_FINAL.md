# PART E4 - FINAL INVENTORY CROSS-VALIDATION

## Inventory Formulas
- **Usable Inventory**: `AVAILABLE - RESERVED - QUARANTINED - EXPIRED`. This is independently verified for every record ensuring it is `>= 0`.
- **Transferable Surplus**: `USABLE INVENTORY - SAFETY STOCK - MINIMUM OPERATIONAL BUFFER (Daily Demand)`.
- **Required Recovery Quantity**: `Math.max(0, (target_coverage_days * daily_consumption) - current_usable_inventory)`.

## Candidate Sources (Nepal Scenario)
- **Source A (INV-IN-MFG-CRIT-01)**: Rejected. Has a massive nominal inventory but local safety stock and high demand yield a transferable surplus <= 0.
- **Source B (INV-IN-HUB-CRIT-01)**: Feasible. Validated against safety stock and has max transferable quantity of 840,000 units. *Note: Transferable Quantity is strictly distinguished from Required Recovery Quantity (60,000 units)*.
- **Source C (INV-SG-HUB-CRIT-01)**: Rejected. Usable inventory is 0 because all batches are expired.
- **Source D (INV-IN-NOC-CRIT-01)**: Rejected. Lacks cold-chain capability (`cold_chain_supported = false`).

## Batch Logic
- **FEFO**: Eligible batches sorted by `expiry_date ASC`.
- **Exclusions**: Quarantined, Expired, and Rejected batches excluded from usable calculation.
- **Shelf Life**: Mathematically enforced by comparing `expiry_date` to `current_date + transit + handling buffers`.

## Downstream Compatibility
Ensures Agent 5 can deterministically identify Source B and Agent 8 can validate the cold chain continuity securely without manual hardcoded outcomes.
