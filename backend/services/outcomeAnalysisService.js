const RecoveryOutcome = require('../models/RecoveryOutcome');
const PredictionComparison = require('../models/PredictionComparison');
const predictionComparisonService = require('./predictionComparisonService');
const rootCauseService = require('./rootCauseService');
const learningSignalService = require('./learningSignalService');

class OutcomeAnalysisService {
  async analyzeOutcome(outcomeId) {
    const outcome = await RecoveryOutcome.findOne({ outcome_id: outcomeId });
    if (!outcome) {
      throw new Error(`Outcome ${outcomeId} not found`);
    }
    
    // We do NOT calculate prediction error if execution hasn't happened or outcome is unknown
    if (['NOT_STARTED', 'PENDING_EXECUTION', 'EXECUTING'].includes(outcome.execution_status)) {
      outcome.outcome_status = 'OUTCOME_UNAVAILABLE';
      await outcome.save();
      return { status: 'SKIPPED', reason: 'Execution pending or in progress' };
    }
    
    if (['OUTCOME_UNAVAILABLE', 'OUTCOME_PENDING'].includes(outcome.outcome_status)) {
      return { status: 'SKIPPED', reason: 'Outcome data unavailable' };
    }
    
    // Outcome is partial or complete. Compare predictions.
    const comparisons = await predictionComparisonService.comparePredictions(outcome);
    
    const errors = comparisons.filter(c => !c.within_tolerance && c.comparison_status === 'COMPARED');
    
    for (const error of errors) {
      // Create single observation signal
      const signal = await learningSignalService.processObservation(error, outcome);
      
      if (signal && ['WATCH', 'REPEATED_PATTERN'].includes(signal.frequency)) {
        // Only trigger root cause if pattern repeats or crosses threshold
        await rootCauseService.analyzeSignal(signal, outcome);
      }
    }
    
    return {
      status: 'ANALYZED',
      comparisons_count: comparisons.length,
      errors_detected: errors.length
    };
  }
}

module.exports = new OutcomeAnalysisService();
