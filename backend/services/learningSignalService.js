
const LearningSignal = require('../models/LearningSignal');
const PredictionComparison = require('../models/PredictionComparison');

class LearningSignalService {
  constructor() {
    this.thresholds = {
      WATCH: 2,
      REPEATED: 3
    };
  }

  getComparabilityGroup(outcome) {
    // Defines comparable events based on core dimensions
    return {
      disruption_type: outcome.operational_events.includes('FLOOD') ? 'NATURAL_DISASTER' : 'GENERAL',
      data_mode: outcome.data_mode
    };
  }

  determineSignalType(comparison) {
    if (comparison.metric === 'transit_time_hours' && comparison.error_direction === 'UNDERESTIMATED') {
      return 'TRANSIT_UNDERESTIMATION';
    }
    if (comparison.metric === 'route_status' && comparison.error_direction === 'MISCLASSIFICATION') {
      return 'ROUTE_STATUS_MISMATCH';
    }
    return 'PREDICTION_DEVIATION';
  }

  async processObservation(comparison, outcome) {
    if (comparison.within_tolerance) return null;

    const signalType = this.determineSignalType(comparison);
    const comparability = this.getComparabilityGroup(outcome);
    
    // Look for existing active signal for this type and comparability
    let signal = await LearningSignal.findOne({
      signal_type: signalType,
      status: 'ACTIVE',
      'comparability_group.disruption_type': comparability.disruption_type,
      'comparability_group.data_mode': comparability.data_mode
    });

    if (!signal) {
      // First observation
      signal = new LearningSignal({
        learning_signal_id: `SIG-${Date.now()}`,
        source: 'PREDICTION_COMPARISON',
        source_agent: 'AGENT_9',
        signal_type: signalType,
        severity: 'MEDIUM',
        frequency: 'SINGLE_OBSERVATION',
        learning_evidence_quality: 'HIGH',
        affected_metric: comparison.metric,
        comparability_group: comparability,
        evidence: [comparison.comparison_id],
        occurrence_count: 1
      });
    } else {
      // Existing pattern
      signal.occurrence_count += 1;
      signal.evidence.push(comparison.comparison_id);
      signal.last_detected = Date.now();
      
      if (signal.occurrence_count >= this.thresholds.REPEATED) {
        signal.frequency = 'REPEATED_PATTERN';
        signal.signal_type = `REPEATED_${signalType}`;
      } else if (signal.occurrence_count >= this.thresholds.WATCH) {
        signal.frequency = 'WATCH';
      }
    }

    await signal.save();
    return signal;
  }
}

module.exports = new LearningSignalService();
