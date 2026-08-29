# RESILICHAIN AGENT 1
**STATUS:** FROZEN
**READY FOR AGENT 2**

## Final Architecture
The Agent 1 boundary strictly covers:
`REAL WORLD → DISRUPTION SIGNAL → DISRUPTION EVENT → GEOGRAPHIC EXPOSURE → POTENTIALLY EXPOSED NETWORK → AGENT 2`

Agent 1 is the "Eyes and Ears" of ResiliChain. It is strictly forbidden from executing business-impact analysis (calculating revenue loss, PO delays, or mitigation strategies). Its sole purpose is to establish verifiable, geographically mapped disruption events and flag potentially exposed synthetic facilities.

## Supported Sources
*   **USGS (Earthquakes):** `DIRECT_SOURCE`, `LIVE`
*   **Open-Meteo (Weather):** `WEATHER_SIGNAL`, `LIVE`
*   **GDELT / Google News (Reports):** `EXTERNAL_REPORT`, `LIVE`
*   **Frankfurter (FX):** `DIRECT_SOURCE`, `LIVE`
*   **OpenSky (Aviation):** `DIRECT_SOURCE`, `LIVE`
*   **WTO (Tariffs):** `DIRECT_SOURCE`, `LIVE`
*   **Simulator (Nepal Demo):** `SIMULATED`, `SIMULATED`

## Geospatial Methodology & Exposure Rules
The system uses the Haversine formula to map disruption coordinates against the synthetic facility coordinates.
Exposure Rules are explicitly prototype, event-specific configurable thresholds located in `backend/config/disruptionExposureRules.js`.
Facilities falling within these radii are flagged as **POTENTIALLY EXPOSED** (not "damaged").

## Data Provenance Rules
No data is fabricated in the LIVE pipeline. The system preserves `source_event_id`, `source_url`, `timestamp`, `retrieved_at`, `evidence_level`, and `data_mode` for downstream traceability. 

## Final Event Schema (Agent 2 Handoff Contract)
```json
{
  "event_id": "DIS-YYYY-XXXX",
  "data_mode": "LIVE",
  "evidence_level": "DIRECT_SOURCE",
  "event_type": "EARTHQUAKE",
  "category": "NATURAL_DISASTER",
  "title": "...",
  "description": "...",
  "severity": "CRITICAL",
  "status": "ACTIVE",
  "confidence": 1.0,
  "location": {
    "country": "...",
    "city": "...",
    "latitude": 40.71,
    "longitude": -74.00
  },
  "source_signals": ["SIG-USGS-XXXXX"],
  "affected_facilities": [
    {
      "facility_id": "FAC-US-001",
      "facility_name": "Synthetic Supply Plant",
      "distance_km": 12.4,
      "proximity_status": "DIRECT_EXPOSURE",
      "exposure_basis": "Within configured 50km geographic exposure radius for EARTHQUAKE"
    }
  ],
  "detected_at": "...",
  "last_updated": "..."
}
```

## Known Limitations
*   The global facility network is entirely synthetic for demonstration purposes, though locations are real geographic coordinates.
*   Geospatial exposure does not guarantee physical damage, only proximity radius overlaps.
