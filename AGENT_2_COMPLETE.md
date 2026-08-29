# RESILICHAIN AGENT 2
**STATUS:** COMPLETE
**READY FOR AGENT 3**

## Pharmaceutical Impact Model Architecture
Agent 2 operates as an independent, deterministic risk engine. It consumes Agent 1's geographic exposure event and traces the synthetic enterprise relationships downstream. The LLM is strictly used for readable narrative compilation, *not* for risk calculations.

**Data Traversal Flow:**
`EVENT → FACILITY → SUPPLIER → MATERIAL → PURCHASE ORDER → SHIPMENT → INVENTORY → PRODUCTION → PRODUCT (MEDICINE) → DEMAND → BUSINESS & HUMAN PRIORITY`

## Deterministic Methodologies

### 1. Inventory Risk Methodology
Usable Inventory is calculated by isolating available stock from reserved stock. 
*Formula:* 
`Usable = Available - Reserved`
`Coverage Days = Usable / Daily Consumption`
`Coverage Gap = Required Coverage (14 days config) - Coverage Days`

### 2. Cold-Chain & Shelf-Life Methodology
If a product or shipment is flagged as `temperature_sensitive`, any delay flagged by the priority/status matrix triggers a `POTENTIAL_COLD_CHAIN_RISK`. This acts as a severe amplifier for human priority.

### 3. Separation of Impact
*   **Business Impact:** Driven by single-source dependency, material criticality, PO/Shipment exposure, and coverage gaps.
*   **Human Priority:** Driven purely by medical product criticality, regional demand, cold-chain risk, and inventory gaps. 
*(E.g., A moderate financial loss can still be a CRITICAL human priority if it involves a vaccine).*

## Known Limitations
*   Real-world transit limits (temperature excursion timers) are simplified into deterministic status-based rules because we are using synthetic demonstration tracking data.
*   Geographic distance from Agent 1 assumes direct effect on the Supplier facility, but does not simulate physical facility destruction physics.

## Agent 3 Handoff Contract
Agent 2 halts immediately upon determining the `business_impact_level` and `human_priority`. It does NOT suggest alternative routes, procurement strategies, or scenario modeling. 

**Output Contract Passed to Agent 3 (`ImpactAnalysis.js` DB Model):**
```json
{
  "impact_id": "IMP-12345",
  "disruption_event_id": "DIS-USGS-987",
  "business_impact_level": "CRITICAL",
  "human_priority": "CRITICAL",
  "impact_amplifiers": [
    "CRITICAL_MEDICINE",
    "SINGLE_APPROVED_SOURCE",
    "POTENTIAL_COLD_CHAIN_RISK",
    "LOW_INVENTORY_COVERAGE"
  ],
  "risk_dimensions": {
    "supplier_risk": "EXPOSED",
    "inventory_risk": "CRITICAL"
  },
  "narrative": "Agent 2 has traced the exposure...",
  "data_mode": "SYNTHETIC"
}
```
