const mongoose = require('mongoose');

const pipelineRunSchema = new mongoose.Schema({
  pipeline_id: { type: String, required: true, unique: true },
  scenario: { type: String },
  mode: { type: String, enum: ['LIVE', 'SIMULATED'] },

  status: { 
    type: String, 
    enum: [
      'IDLE', 'RUNNING', 'BLOCKED', 'PENDING_HUMAN_APPROVAL', 
      'HUMAN_APPROVED', 'HUMAN_REJECTED', 'HUMAN_MODIFIED', 
      'PENDING_REVALIDATION', 'EXECUTING_SIMULATION', 
      'OUTCOME_RECORDED', 'LEARNING', 'REPORTING', 'COMPLETED', 'FAILED'
    ],
    default: 'IDLE' 
  },
  
  current_stage: { 
    type: String, 
    enum: [
      'DISRUPTION_SENSING', 'IMPACT_ANALYSIS', 'SUPPLIER', 'LOGISTICS', 
      'INVENTORY', 'PRODUCTION_PLANNING', 'SCENARIO_PLANNING', 'COMPLIANCE_GOVERNANCE', 
      'GUARDIAN_VALIDATION', 'HUMAN', 'RECOVER', 'MEASURE', 'LEARN', 'ADAPT', 'REPORT'
    ] 
  },

  started_at: { type: Date },
  completed_at: { type: Date },

  // References to Agent Outputs
  disruption_event_id: { type: String },
  impact_analysis_id: { type: String },
  scenario_planning_id: { type: String },
  recommendation_id: { type: String },
  supplier_analysis_id: { type: String },
  logistics_analysis_id: { type: String },
  inventory_optimization_id: { type: String },
  production_analysis_id: { type: String },
  compliance_analysis_id: { type: String },
  guardian_validation_id: { type: String },

  human_decision_status: { type: String },
  
  execution_status: { type: String },
  outcome_id: { type: String },
  learning_signal_id: { type: String },
  improvement_proposal_id: { type: String },
  executive_report_id: { type: String },

  data_mode: { type: String },
  provenance: { type: String },

  error_code: { type: String },
  error_message: { type: String }

}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('PipelineRun', pipelineRunSchema);
