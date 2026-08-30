# ResiliChain Pitch Consistency Audit

This document verifies that key terms and concepts are identical across the UI, PPT, README, Documentation, Demo Script, and Executive Report.

## 1. Agent Numbering
- **Agent 1:** Disruption Sensing
- **Agent 2:** Impact Analysis
- **Agent 3:** Supplier Analysis
- **Agent 4:** Logistics Resilience
- **Agent 5:** Inventory Optimization
- **Agent 6:** Production Planning
- **Agent 7:** Scenario Planning
- **Agent 8:** Compliance + Guardian Validation
- **Agent 9:** Continuous Learning + Controlled Self-Healing
- **Agent 10:** Reporting + Executive Intelligence

## 2. Core Architectural Roles
- **Guardian Position:** Always Agent 8. Guardian is the deterministic hard-stop validator prior to human approval.
- **Blockchain Role:** Cross-cutting Trust / Audit Layer. Blockchain is **NOT** an agent. It does not make decisions; it records the decision package hashes.
- **Human Approval:** Occurs explicitly *after* Agent 8 (Guardian) validates the AI recommendation and *before* Simulated Recovery executes.

## 3. Demo Scenario Specifications
- **Name:** Nepal Flood Critical Vaccine
- **Entity Identification:**
  - `EVT-NEPAL-FLOOD-01`
  - `FAC-NEPAL-KTM-HUB-01`
  - `FAC-INDIA-HYD-API-01`
  - `FAC-INDIA-DEL-HUB-01`

## 4. Nepal Execution Mathematics
- **Current Coverage:** 2 days
- **Daily Demand:** 5,000 units
- **Target Coverage:** 14 days
- **Target Units:** 70,000 units (14 * 5,000)
- **Current Usable Inventory:** 10,000 units
- **Recovery Gap:** 60,000 units

## 5. Route Options
- **Road (Delhi to Kathmandu):** High Risk. Flood Impacted. Infeasible.
- **Air (Hyderabad to Kathmandu):** Low Risk. Cold-Chain Compatible. Feasible & Recommended.

## 6. Continuous Learning (Agent 9)
- **Predicted Transit:** 18 hours
- **Actual Simulated Transit:** 22 hours
- **Deviation:** +4 hours
- **Pattern Identified:** WATCH (Transit Time Deviation)
- **Resolution:** Improvement Proposal sent for governance. No autonomous code modification.

## 7. Data Provenance Terminology
Strict enforcement of terminology:
- `SYNTHETIC` - The master enterprise graph data.
- `SIMULATED` - The recovery scenario execution.
- `CONFIGURED` - Static rules (e.g., Guardian constraints).
- `DERIVED` - Calculated metrics (e.g., Coverage Gap).
- `LIVE` - Only used if streaming an actual live sensor payload.

**Result of Audit:** PASS. All documentation, scripts, UI states, and backend calculations consistently adhere to this ontology.
