# ResiliChain Nepal Flood Scenario — Final Demo Script

## The Business Narrative

The ResiliChain demo is designed to showcase an enterprise-grade AI supply chain system reacting to a catastrophic disruption. We are running the **Nepal Flood Critical Vaccine Scenario**. 

In this scenario, we establish a synthetic digital twin of our global logistics network, focusing on the supply of a temperature-sensitive critical vaccine. 

### Step 1: The Disruption (Agent 1 & 2)
The demo begins when Agent 1 ingests simulated global news of severe flooding in Nepal. Immediately, Agent 2 recursively scans our supply chain graph to identify exposure. It determines that the **Kathmandu Distribution Hub** is at critical risk and alerts us to a severe business impact: we have thousands of vaccines relying on this infrastructure, which is now compromised.

### Step 2: Evaluating the Math (Agent 5)
Agent 5 (Inventory Optimization) triggers a strict mathematical calculation. We have 10,000 usable units left in Kathmandu, but daily demand is 5,000 units. To maintain our target coverage of 14 days, Agent 5 calculates an exact **Coverage Gap of 60,000 units**. This isn't a guess; it's a deterministic calculation executed on the digital twin.

### Step 3: Finding a Solution (Agent 4 & 7)
Agent 4 (Logistics Resilience) evaluates routes to fulfill the 60,000 unit gap. It discovers that the standard ground transport from Delhi to Kathmandu is rendered **infeasible** due to destroyed road infrastructure. 

Instead, it evaluates an expedited **Air Freight** option from the Hyderabad Cold-Chain Hub directly to Kathmandu. This route bypasses the flooding and guarantees compliance with the strict 2°C–8°C cold-chain requirements of the vaccines. Agent 7 formulates this into a formal Recovery Recommendation.

### Step 4: The Guardian Gatekeeper (Agent 8)
Before anything reaches the human operator, Agent 8 intercepts the proposal. This is the **Deterministic Hard Stop**. Agent 8 runs four non-negotiable checks:
1. **Entity Integrity**: Do all facilities actually exist?
2. **Inventory Math**: Does the 60,000 unit transfer exactly close the coverage gap?
3. **Cold Chain**: Does the Air route support 2°C–8°C?
4. **Provenance**: Is the data strictly labeled as synthetic/simulated?

Because all 4 checks return a `PASS`, the pipeline proceeds to pending approval.

### Step 5: Human-in-the-Loop Authority
The Command Center pauses. ResiliChain does not autonomously execute supply chain rerouting. AI recommends; Guardian validates; **Human decides**. The executive operator clicks "APPROVE RECOVERY" on the dashboard.

### Step 6: Simulated Execution & Continuous Learning (Agent 9)
ResiliChain simulates the execution of the transfer. Post-execution, Agent 9 detects a slight deviation: the transit took 4 hours longer than initially predicted by Agent 4. Agent 9 automatically generates a `LearningSignal` to improve future logistics estimations for the Hyderabad-Kathmandu air route.

### Step 7: Executive Audit Trace (Agent 10)
Finally, Agent 10 packages the entire sequence—the disruption, the exact math, the Guardian checks, and the human approval timestamp—into an immutable Executive Report. This PDF guarantees 100% compliance and auditability.

---

### Key Takeaways for the Audience
1. **Explainable AI**: Every number (like the 60,000 unit gap) comes from hard logic on a graph, not a generative hallucination.
2. **Safety by Design**: The AI cannot override the Guardian validator.
3. **Human Authority**: The pipeline enforces a mandatory human approval gate before triggering enterprise action.
