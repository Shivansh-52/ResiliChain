# ResiliChain — Agent 1 (Disruption Sensing Engine)

ResiliChain is a multi-agent AI supply chain resilience platform. This repository contains the finalized **Agent 1: Disruption Sensing Engine**.

## What Agent 1 Does
Agent 1 acts as the "Eyes and Ears" of the ResiliChain platform. It continuously polls real-world APIs, normalizes external signals, classifies disruptions, calculates geographic proximity to a synthetic global supply network, and generates standardized "Potentially Exposed" disruption events. 

Agent 1 is **strictly forbidden** from performing business-impact analysis (such as calculating revenue loss or PO delays). Its final output acts as the boundary handoff for downstream agents.

## Architecture
```
REAL EXTERNAL SIGNAL → SIGNAL NORMALIZATION → DISRUPTION DETECTION → 
CLASSIFICATION → SEVERITY → EVENT CORRELATION → GEOSPATIAL EXPOSURE → 
POTENTIALLY EXPOSED FACILITIES → STANDARDIZED DISRUPTION EVENT (AGENT 2 HANDOFF)
```

## Data Sources (Live vs Simulated vs Synthetic)
**Important Note:** *ResiliChain uses synthetic enterprise data for demonstration. External disruption signals are sourced from public/live sources where configured.*

*   **USGS (Earthquakes):** Real API, `data_mode: LIVE`
*   **Open-Meteo (Weather):** Real API, `data_mode: LIVE`
*   **Google News / GDELT (News):** Real RSS, `data_mode: LIVE`
*   **Frankfurter (FX):** Real API, `data_mode: LIVE`
*   **OpenSky (Aviation):** Real API, `data_mode: LIVE`
*   **WTO (Tariffs):** Real API, `data_mode: LIVE`
*   **Nepal Flood Demo:** `data_mode: SIMULATED`
*   **Global Supply Network:** `data_mode: SYNTHETIC`

## Setup & Execution

### Environment Variables (.env)
Create a `.env` in the `backend/` directory:
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/resilichain
GEMINI_API_KEY=your_key_here
WTO_API_KEY=optional_key_here
```

### MongoDB Setup
Ensure MongoDB is running locally on port 27017 or provide a valid URI.

### How to Run
**Backend:**
```bash
cd backend
npm install
npm run dev
```
**Frontend:**
```bash
cd frontend
npm install
npm start
```

## Usage Instructions
1. **How to poll live sources:** Open the frontend dashboard (http://localhost:3001) and click **"Poll Live Sources"**. This triggers the adapters to query live APIs concurrently.
2. **How to run Nepal simulation:** Click **"Run Nepal Flood Demo"** on the dashboard. This securely injects a `SIMULATED` event without polluting the `LIVE` pipeline.

## Global Network & Geospatial Methodology
*   **Synthetic Network:** The enterprise relationships and supply chain dependencies are entirely synthetic. However, the geographic coordinates mapped to these facilities represent real-world places.
*   **Geospatial Methodology:** The system uses the **Haversine formula** to calculate distances between live event coordinates and facility coordinates.
*   **Exposure:** Facilities falling within configurable radii are flagged as **POTENTIALLY EXPOSED**. Agent 1 never claims physical "damage".

## Limitations
*   Agent 1 only establishes potential geographic exposure, not confirmed operational damage.
*   LLM-based signal classification depends on API limits and latency.

## Agent 2 Handoff Contract
See `AGENT_1_FREEZE.md` for the strict JSON schema passed downstream to Agent 2.
