const mongoose = require('mongoose');

const predictionComparisonSchema = new mongoose.Schema({
  comparison_id: { type: String, required: true, unique: true },
  outcome_id: { type: String, required: true },
  metric: { type: String, required: true },
  
  predicted_value: { type: mongoose.Schema.Types.Mixed },
  actual_value: { type: mongoose.Schema.Types.Mixed },
  
  absolute_error: { type: Number },
  percentage_error: { type: Number },
  acceptable_tolerance: { type: Number },
  
  within_tolerance: { type: Boolean },
  error_direction: { type: String, enum: ['OVERESTIMATED', 'UNDERESTIMATED', 'MATCH', 'MISCLASSIFICATION', 'NOT_APPLICABLE'] },
  comparison_status: { type: String, enum: ['COMPARED', 'NOT_APPLICABLE', 'INCOMPLETE_DATA'] },
  
  evidence: { type: String },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('PredictionComparison', predictionComparisonSchema);
