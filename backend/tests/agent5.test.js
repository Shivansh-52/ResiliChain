const axios = require('axios');
require('dotenv').config();

const API_BASE = 'http://localhost:3000/api';

async function runAgent5Tests() {
  console.log("Starting Agent 5 E2E Logistics Test...");
  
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
    const recRes = await axios.post(`${API_BASE}/recommendations/${scenarioAnalysisId}`);

    // 5. Logistics Analysis
    console.log("Running Logistics Analysis...");
    const logRes = await axios.post(`${API_BASE}/logistics/${scenarioAnalysisId}`);
    const analysis = logRes.data.result;

    console.log("\n================ LOGISTICS ANALYSIS RESULT ================");
    console.log(`Shipment ID: ${analysis.shipment_id}`);
    console.log(`Agent 4 Alignment: ${analysis.agent4_alignment}`);
    
    console.log("\nTransport Options Evaluated:");
    analysis.transport_options.forEach(opt => {
      console.log(`- ${opt.mode} | Time: ${opt.transit_time_hours}h | Capacity: ${opt.capacity_status} | Cold Chain: ${opt.cold_chain_status} | Feasibility: ${opt.feasibility}`);
      if (opt.reasons.length > 0) {
        console.log(`  Reasons: ${opt.reasons.join(', ')}`);
      }
    });

  } catch (e) {
    console.error("Test Failed:", e.response ? e.response.data : e.message);
  }
}

runAgent5Tests();
