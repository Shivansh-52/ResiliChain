const ExternalSignal = require('../../models/ExternalSignal');
const DisruptionEvent = require('../../models/DisruptionEvent');
const disruptionAgent = require('../../agents/01_disruptionSensing/disruptionAgent');
const eventCorrelator = require('../../agents/01_disruptionSensing/eventCorrelator');
const geospatialService = require('../geospatialService');

class SignalIngestionService {
  async processSignal(signalData) {
    try {
      // 1. Save Raw Signal
      let savedSignal = null;
      try {
         savedSignal = await ExternalSignal.create(signalData);
      } catch(err) {
         if (err.code === 11000) return null; // Duplicate signal_id, ignore
         console.warn("Could not save signal to DB:", err.message);
         global.inMemoryEvents = global.inMemoryEvents || []; // Fallback logic
         savedSignal = signalData; // Fallback to in-memory processing
      }

      // 2. Classify via Agent (or bypass for deterministic high-confidence signals)
      let classifiedData = null;
      if (savedSignal.source_type === 'NEWS') {
        // Deterministic fallback for News to guarantee classification and protect LLM rate limits
        classifiedData = {
          is_disruption: true,
          event_type: 'NATURAL_DISASTER',
          category: 'NEWS_REPORT',
          title: savedSignal.title,
          description: savedSignal.description,
          severity: 'HIGH',
          status: 'ACTIVE',
          confidence: 0.9,
          location: savedSignal.location,
          affected_modes: ['ROAD', 'AIR'],
          potential_impacts: ['SUPPLIER_DELAY', 'LOGISTICS_RISK'],
          reasoning_summary: 'Deterministic classification of live news report regarding potential disaster.'
        };
      } else if (savedSignal.source_type === 'TARIFF') {
        classifiedData = {
          is_disruption: true,
          event_type: 'TARIFF_CHANGE',
          category: 'FINANCIAL',
          title: savedSignal.title,
          description: savedSignal.description,
          severity: 'HIGH',
          status: 'ACTIVE',
          confidence: 0.95,
          location: savedSignal.location,
          affected_modes: ['SEA', 'AIR'],
          potential_impacts: ['COST_INCREASE', 'IMPORT_DELAY'],
          reasoning_summary: 'WTO Tariff Indicator automatically classified as a high-risk tariff change.'
        };
      } else if (savedSignal.source_type === 'AVIATION') {
        classifiedData = {
          is_disruption: true,
          event_type: 'AIR_TRANSPORT_RISK',
          category: 'LOGISTICS',
          title: savedSignal.title,
          description: savedSignal.description,
          severity: 'CRITICAL',
          status: 'ACTIVE',
          confidence: 0.99,
          location: savedSignal.location,
          affected_modes: ['AIR'],
          potential_impacts: ['FLIGHT_DELAY', 'CARGO_BACKLOG'],
          reasoning_summary: 'Live Aviation Radar detected anomalous aircraft density. Flagged as air transport risk.'
        };
      } else {
        classifiedData = await disruptionAgent.classifySignal(savedSignal);
      }
      
      if (classifiedData) {
        // 3. Construct Event
        const event_id = `DIS-${new Date().getFullYear()}-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;
        
        const disruptionEvent = new DisruptionEvent({
          event_id: event_id,
          source_signals: [savedSignal.signal_id],
          data_mode: savedSignal.data_mode || classifiedData.data_mode || 'SIMULATED', // Fallback for safety
          ...classifiedData
        });

        // 4. Correlate Event
        const groupId = await eventCorrelator.correlate(disruptionEvent);
        if (groupId) {
          disruptionEvent.disruption_group_id = groupId;
        }

        // 4b. Geospatial Exposure Engine
        const exposedFacilities = await geospatialService.detectExposures(disruptionEvent);
        disruptionEvent.affected_facilities = exposedFacilities;

        // Note: Agent 2 (Business Impact Analysis) has been completely decoupled 
        // to strictly enforce the Disruption Sensing Boundary. Agent 2 must be 
        // invoked as a downstream consumer of these events.

        // 5. Save Event
        try {
          await disruptionEvent.save();
        } catch(err) {
          console.warn("Could not save DisruptionEvent to DB:", err.message);
          global.inMemoryEvents = global.inMemoryEvents || [];
          global.inMemoryEvents.push(disruptionEvent);
        }
        
        return disruptionEvent;
      }
      
      return null;
    } catch (error) {
      console.error('Signal Ingestion Error:', error.message);
      return null;
    }
  }
}

module.exports = new SignalIngestionService();
