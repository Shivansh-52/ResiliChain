# PHASE 3: ONE-CLICK COMMAND CENTER & DEMO EXPERIENCE

## 1. One-Click Architecture
Phase 3 introduced a unified `ResiliChainCommandCenter.jsx` replacing fragmented agent dashboards. The backend orchestration remains untouched internally, allowing `resilichainPipelineService.js` to run the deterministic sequence, while the frontend visualizes the progress sequentially in a single dashboard view. 

The `POST /api/pipeline/run` API (now aliased via `/api/scenarios/:scenarioId/activate`) initiates the pipeline and injects the proper overlay configuration.

## 2. Pipeline State Machine
The UI reads the pipeline state machine via HTTP polling:
- `RUNNING`
- `PENDING_HUMAN_APPROVAL`
- `HUMAN_APPROVED`
- `HUMAN_REJECTED`
- `EXECUTING_SIMULATION`
- `COMPLETED`
- `FAILED`

The visualization maps internal Agent execution to high-level blocks (SENSE → UNDERSTAND → SUPPLIER → ... → REPORT).

## 3. Guardian Boundary
The pipeline implements a strict execution boundary. Upon reaching `Agent 8 (Guardian)`, the backend stops autonomous execution and sets the state to `PENDING_HUMAN_APPROVAL`. The UI explicitly requires the human manager to review the validation checklist and click `APPROVE RECOVERY` before simulating ERP actions.

## 4. Human Approval
- **Approve**: Resumes pipeline, entering `EXECUTING_SIMULATION`.
- **Modify**: Indicates re-validation requirement.
- **Reject**: Aborts the pipeline (state: `HUMAN_REJECTED`).

## 5. Simulated Execution
For the hackathon, the system does not execute live SAP/ERP transactions. It generates a synthetic Execution Trace labeled `SIMULATED` to show route progression and capacity fulfillment.

## 6. Agent 9 Feedback
Following simulated execution, a compact Agent 9 card appears showing a comparison of Predicted vs Actual metrics (e.g. `+4h` transit deviation). It outputs a `WATCH` signal when single deviations occur without a repeated pattern.

## 7. Agent 10 Reporting
The final node provides a simulated PDF/Report generation capability, finalizing the resilience cycle by summarizing disruption parameters, recommended recovery, and human authority decisions.

## 8. Map Visualization
`NetworkMap.jsx` was enhanced to support simultaneous overlay of alternative routes. It correctly renders the Nepal scenario's recommended AIR route (blue, dashed) and backup ROAD route (orange, solid) explicitly over the Leaflet CartoDB map.

## 9. Security Boundaries & Provenance
The Command Center operates purely as an observation and approval interface. It never mutates the deterministic graphs. All recovery impacts and metrics maintain the `SIMULATED` label to prevent misrepresenting the prototype as a real-world enterprise transaction.

## 10. Testing
End-to-End tests (`backend/tests/endToEnd.test.js`) validate that the pipeline explicitly respects the Guardian pause and that no records in the master database (such as Facilities, Inventory, or Production Orders) are inadvertently duplicated or corrupted.
