const mongoose = require('mongoose');

const learningSignalSchema = new mongoose.Schema({
  learning_signal_id: { type: String, required: true, unique: true },
  source: { type: String, required: true },
  source_agent: { type: String, required: true },
  
  signal_type: { type: String, required: true },
  severity: { type: String, enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'], required: true },
  frequency: { type: String, enum: ['SINGLE_OBSERVATION', 'WATCH', 'REPEATED_PATTERN'], required: true },
  
  confidence: { type: Number },
  learning_evidence_quality: { type: String, enum: ['HIGH', 'MEDIUM', 'LOW', 'INSUFFICIENT'] },
  
  affected_component: { type: String },
  affected_metric: { type: String },
  
  comparability_group: { type: mongoose.Schema.Types.Mixed },
  evidence: [{ type: String }],
  
  occurrence_count: { type: Number, default: 1 },
  first_detected: { type: Date, default: Date.now },
  last_detected: { type: Date, default: Date.now },
  
  status: { type: String, enum: ['ACTIVE', 'INVESTIGATING', 'PROPOSAL_CREATED', 'RESOLVED', 'DISMISSED'], default: 'ACTIVE' },
  proposed_action: { type: String }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('LearningSignal', learningSignalSchema);
