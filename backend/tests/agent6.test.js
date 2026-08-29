const axios = require('axios');
require('dotenv').config();

const API_BASE = 'http://localhost:3000/api';

async function runAgent6Tests() {
  console.log("Starting Agent 6 E2E Inventory Optimization Test...");
  
  try {
    // 1. Simulator
    console.log("Triggering Flood...");
    const simRes = await axios.post(`${API_BASE}/simulator/nepal-flood`);
    const eventId = simRes.data.event.event_id;

    // 2. Impact Analysis
    console.log("Running Impact Analysis...");
    const impactRes = await axios.post(`${API_BASE}/impact-analysis/${eventId}`);
    const impactId = impactRes.data.impact.impact_id;

    // 3. Scenario Planning
    console.log("Running Scenario Planning...");
    const scenarioRes = await axios.post(`${API_BASE}/scenario-planning/${impactId}`);
    const scenarioAnalysisId = scenarioRes.data.result.scenario_analysis_id;

    // 4. Recommendation
    console.log("Running Recommendation...");
    await axios.post(`${API_BASE}/recommendations/${scenarioAnalysisId}`);

    // 5. Logistics Analysis
    console.log("Running Logistics Analysis...");
    await axios.post(`${API_BASE}/logistics/${scenarioAnalysisId}`);

    // 6. Inventory Optimization (Agent 6)
    console.log("Running Inventory Optimization...");
    const invRes = await axios.post(`${API_BASE}/inventory-optimization/${scenarioAnalysisId}`);
    const analysis = invRes.data.result;

    console.log("\n================ INVENTORY OPTIMIZATION RESULT ================");
    console.log(`Destination: ${analysis.destination_facility_id} | Coverage: ${analysis.coverage_days}d | Gap: ${analysis.coverage_gap}d`);
    console.log(`Agent 4 Alignment: ${analysis.agent4_alignment}`);
    
    console.log("\nCandidate Sources Evaluated:");
    analysis.candidate_sources.forEach(src => {
      console.log(`- ${src.source_name} | Surplus: ${src.transferable_surplus} | Feasibility: ${src.feasibility} | Score: ${src.optimization_score}`);
      if (src.rejection_reasons.length > 0) {
        console.log(`  Reasons: ${src.rejection_reasons.join(', ')}`);
      }
    });

    if (analysis.recommended_transfer_plan) {
      console.log("\nBest Computed Transfer Plan:");
      console.log(`Source: ${analysis.recommended_transfer_plan.transfers[0].source_facility_id} -> Qty: ${analysis.recommended_transfer_plan.transfers[0].quantity}`);
      console.log(`Status: ${analysis.recommended_transfer_plan.status}`);
      console.log(`Remaining Shortage Gap: ${analysis.recommended_transfer_plan.remaining_gap} units`);
      
      console.log("\n--- Compliance Payload Preparations ---");
      console.log("Agent 7 Status:", analysis.agent7_status);
      console.log("Blockchain event:", analysis.blockchain_payload?.event_type || 'None');
    } else {
      console.log("\nNo Transfer Plan Generated.");
    }

  } catch (e) {
    console.error("Test Failed:", e.response ? e.response.data : e.message);
  }
}

runAgent6Tests();
