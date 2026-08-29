# RESILICHAIN AGENT 3
**STATUS:** COMPLETE
**READY FOR GUARDIAN**

## Pharmaceutical Recovery Optimization Architecture
Agent 3 operates as a decision-support layer, explicitly halting before execution. It consumes the deterministic Business Impact and Human Priority scores from Agent 2, generates potential recovery strategies, filters them by feasibility, and scores them using a configurable weighted matrix.

**Decision Flow:**
`AGENT 2 IMPACT → GENERATE SCENARIOS (Supplier, Inventory, Shipment) → FEASIBILITY GATES → WEIGHTED SCORING → RECOMMENDATION → PENDING GUARDIAN`

## Deterministic Generators & Feasibility Rules

### 1. Alternative Approved Supplier
*   **Trigger:** Missing material due to supplier exposure.
*   **Feasibility Constraint:** The system strictly checks the `approved_supplier_ids` for the specific pharmaceutical material. If no other supplier is pre-approved by governance, the scenario is immediately marked `INFEASIBLE`.
*   **Capacity Constraint:** The alternative supplier must have sufficient `capacity`.

### 2. Inventory Redistribution
*   **Trigger:** A specific destination warehouse is facing a coverage gap.
*   **Feasibility Constraint:** The system scans the network for excess inventory. It calculates `Usable Inventory - Required Safety Stock`. If transferring the required amount would drop the source facility below its own safety requirements, the transfer is `INFEASIBLE`. (Rule: Never solve a shortage by creating a new shortage).

### 3. Expedited Cold-Chain Shipment
*   **Trigger:** In-transit logistics are delayed or exposed.
*   **Feasibility Constraint:** If the product is `temperature_sensitive`, the alternative transport mode (e.g., Air Freight) MUST have `cold_chain_required` capabilities. Standard transport is rejected.

## Dynamic Weighted Scoring Engine
Agent 3 scores feasible scenarios out of 100 points. The weights dynamically shift based on the `human_priority` calculated by Agent 2.

*   **Standard Weighting:** Cost (15%), Time (25%), Risk (25%), Human Impact (20%), Business Priority (15%).
*   **Critical Human Priority Override:** If the medicine is critical (e.g., Vaccine), the system overrides the matrix to prioritize speed and safety over cost: Cost (5%), Time (40%), Risk (30%), Human Impact (20%), Business Priority (5%).

## The LLM Boundary
The LLM is aggressively constrained. It does not invent suppliers, transit times, or prices. It receives the *ranked, deterministically scored output* and is only permitted to write a concise executive summary explaining **"Why this option won"**.

## Guardian Handoff Contract
Agent 3 stops exactly at `PENDING_GUARDIAN_VALIDATION`. It does not execute SAP transactions or dispatch shipments. It creates a `ScenarioPlanningResult` document containing all advantages, disadvantages, costs, and the LLM narrative, ready for cryptographic verification by the Guardian agent.
