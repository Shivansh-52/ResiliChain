const mongoose = require('mongoose');
const PredictionComparison = require('../models/PredictionComparison');

class PredictionComparisonService {
  async comparePredictions(outcome) {
    const comparisons = [];
    
    // Compare Numerical Metrics
    const numericMetrics = ['transit_time_hours', 'coverage_days'];
    for (const metric of numericMetrics) {
      if (outcome.predicted_values?.[metric] !== undefined) {
        if (outcome.actual_values?.[metric] === undefined) {
          // Incomplete outcome - do not calculate error
          comparisons.push(await this.createComparison(outcome, metric, outcome.predicted_values[metric], null, 'NUMERIC', null));
          continue;
        }
        comparisons.push(await this.createComparison(outcome, metric, outcome.predicted_values[metric], outcome.actual_values[metric], 'NUMERIC', 2.0));
      }
    }

    // Compare Categorical Metrics
    const categoricalMetrics = ['route_status', 'supplier_status', 'cold_chain_status'];
    for (const metric of categoricalMetrics) {
      if (outcome.predicted_values?.[metric] !== undefined) {
         if (outcome.actual_values?.[metric] === undefined) {
            comparisons.push(await this.createComparison(outcome, metric, outcome.predicted_values[metric], null, 'CATEGORICAL', null));
            continue;
         }
         comparisons.push(await this.createComparison(outcome, metric, outcome.predicted_values[metric], outcome.actual_values[metric], 'CATEGORICAL', null));
      }
    }
    
    return comparisons;
  }
  
  async createComparison(outcome, metric, predicted, actual, type, tolerance) {
    const comparison = new PredictionComparison({
      comparison_id: `CMP-${Date.now()}-${Math.floor(Math.random()*1000)}`,
      outcome_id: outcome.outcome_id,
      metric,
      predicted_value: predicted,
      actual_value: actual,
      acceptable_tolerance: tolerance,
      comparison_status: actual === null ? 'INCOMPLETE_DATA' : 'COMPARED'
    });
    
    if (actual === null) {
      comparison.within_tolerance = true; // Safe default for incomplete
      comparison.error_direction = 'NOT_APPLICABLE';
      await comparison.save();
      return comparison;
    }
    
    if (type === 'NUMERIC') {
      const predNum = parseFloat(predicted);
      const actNum = parseFloat(actual);
      
      comparison.absolute_error = Math.abs(actNum - predNum);
      
      if (Math.abs(actNum) === 0) {
        comparison.percentage_error = null;
      } else {
        comparison.percentage_error = comparison.absolute_error / Math.abs(actNum);
      }
      
      comparison.within_tolerance = comparison.absolute_error <= (tolerance || 0);
      
      if (comparison.absolute_error === 0) comparison.error_direction = 'MATCH';
      else if (actNum > predNum) comparison.error_direction = 'UNDERESTIMATED';
      else comparison.error_direction = 'OVERESTIMATED';
      
    } else if (type === 'CATEGORICAL') {
      comparison.absolute_error = null;
      comparison.percentage_error = null;
      comparison.within_tolerance = predicted === actual;
      comparison.error_direction = predicted === actual ? 'MATCH' : 'MISCLASSIFICATION';
    }
    
    await comparison.save();
    return comparison;
  }
}

module.exports = new PredictionComparisonService();
