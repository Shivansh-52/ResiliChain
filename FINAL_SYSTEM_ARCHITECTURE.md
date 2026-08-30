# ResiliChain Final System Architecture

## The Authoritative 10-Agent Graph Architecture

ResiliChain is orchestrated through a deterministic, synchronous sequence of 10 specialized AI Agents. These agents analyze real-time disruptions against the digital twin of the supply chain graph, validate recovery options, and execute autonomous remediation. 

The pipeline guarantees that:
1. All AI recommendations pass through a deterministically strict compliance layer (Agent 8).
2. The final decision rests with a Human Authority.
3. Post-execution, the system trains its predictive models (Agent 9) on the outcome data.

---

### The 10 Agents

#### 1. Agent 1: Disruption Sensing
**Purpose:** Scans external signals (weather APIs, geopolitical news, IoT temperature feeds) for anomalies affecting the supply chain graph.
- **Input:** Global unstructured signals.
- **Output:** Structured `DisruptionEvent` with mapped `location` and affected `facility_id`s.

#### 2. Agent 2: Impact Analysis
**Purpose:** Traversing the supply chain graph recursively to identify downstream exposure.
- **Input:** `DisruptionEvent`.
- **Output:** `ImpactAnalysis` detailing exposed Materials, Suppliers, Inventory Locations, and Demand.

#### 3. Agent 3: Supplier Analysis
**Purpose:** Evaluates primary and alternative suppliers to cover material shortages. 
- **In our current demo (Nepal Scenario),** we bypass alternative suppliers because the product is a finished good (vaccine) moving from Hub to Hub.

#### 4. Agent 4: Logistics Resilience
**Purpose:** Evaluates alternate transport modes and routing options.
- **Rules Engine:** Incorporates product-specific constraints (e.g., 2°C–8°C for vaccines) and infrastructure disruption overlays (e.g., destroyed roads).
- **Output:** `LogisticsAnalysis` with ranked, feasible `transport_options`.

#### 5. Agent 5: Inventory Optimization
**Purpose:** Mathematical calculation of supply vs. demand to maintain target coverage.
- **Calculation:** `Coverage Gap = (Target Days * Daily Demand) - Current Inventory`.
- **Output:** `InventoryOptimization` defining exactly how many units must be transferred to prevent a stockout.

#### 6. Agent 6: Production Planning
**Purpose:** Aligns manufacturing throughput to meet the gaps identified by Agent 5.
- *(Bypassed in distribution-only disruptions)*

#### 7. Agent 7: Scenario Planning
**Purpose:** Simulates mitigation strategies before presenting them for validation. Generates the `RecoveryRecommendation`.

#### 8. Agent 8: Compliance & Guardian Validation
**Purpose:** The deterministic "Hard Stop" gatekeeper. It audits the AI's proposal against fixed compliance rules.
- **Validation Checklist:**
  - **Entity Integrity:** Do the requested facilities exist in our internal graph?
  - **Inventory Mathematics:** Does the recommended transfer perfectly satisfy the coverage gap?
  - **Cold-Chain:** Does the recommended transport mode strictly support the product's temperature needs?
  - **Provenance:** Is all data transparently labeled as `LIVE`, `SYNTHETIC`, or `SIMULATED`?
- **Output:** `GuardianValidation`. The pipeline is suspended for Human Approval if (and only if) Guardian returns a `PASS`.

#### 9. Agent 9: Continuous Learning
**Purpose:** Post-execution analytics. Compares the simulated outcome to the actual executed outcome.
- **Output:** `LearningSignal`. Detects patterns (e.g., "Transit time was underestimated by 4 hours") and stores them to refine future simulations.

#### 10. Agent 10: Executive Reporting
**Purpose:** End-to-end provenance compilation.
- **Output:** `ExecutiveReport` providing a full audit trace suitable for compliance filing or executive board review.

---

### Data Models & Immutability

Each agent outputs an immutable, strictly-typed Document in MongoDB.
- `PipelineRun` orchestrates the flow, holding foreign keys (e.g., `guardian_validation_id`) to all intermediate documents.
- This ensures 100% trace-ability: every number on the dashboard maps back to a specific deterministic calculation performed by an Agent.

### The UI Architecture
- **React Frontend:** Dynamically fetches context from `GET /api/pipeline/:id/context`.
- **No Mocking:** The UI displays exactly what the Agents calculated and stored in the database.
