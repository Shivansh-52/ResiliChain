const crypto = require('crypto');
const GuardianValidation = require('../../models/GuardianValidation');
const guardianService = require('../../services/agent09_guardianValidation/guardianService');
const rulesConfig = require('../../config/guardianRules');

class GuardianAgent {
  async validateDecisionPackage(payload) {
    try {
      console.log(`[AGENT 8] Starting Guardian Validation for Disruption: ${payload.disruption_event_id}`);
      
      const { checks, overallStatus } = guardianService.runAll(payload);
      const hash = guardianService.hashDecisionPackage(payload);

      const validationId = `GRD-${crypto.randomUUID()}`;

      const validation = new GuardianValidation({
        guardian_validation_id: validationId,
        disruption_event_id: payload.disruption_event_id,
        impact_analysis_id: payload.impact_analysis_id || 'UNKNOWN',
        scenario_analysis_id: payload.scenario_analysis_id || 'UNKNOWN',
        recommendation_id: payload.recommendation_id || 'UNKNOWN',
        logistics_analysis_id: payload.logistics?.logistics_analysis_id || 'UNKNOWN',
        inventory_analysis_id: payload.inventory?.inventory_analysis_id || 'UNKNOWN',
        compliance_analysis_id: payload.compliance?.compliance_analysis_id || 'UNKNOWN',
        
        validation_status: overallStatus,
        validation_score: overallStatus === 'VALIDATED' ? 100 : overallStatus === 'REVIEW_REQUIRED' ? 80 : 0,
        confidence: overallStatus === 'VALIDATED' ? 1.0 : 0.0,
        
        checks: checks,
        critical_failures: checks.filter(c => c.result === 'FAIL' && c.severity === 'BLOCKING'),
        inconsistencies: checks.filter(c => c.result === 'FAIL' && c.severity !== 'BLOCKING'),
        warnings: checks.filter(c => c.result === 'WARNING' || c.result === 'REVIEW_REQUIRED'),
        
        decision_package_hash: hash,
        blockchain_audit_status: 'BLOCKCHAIN_AUDIT_PENDING',
        
        guardian_version: '1.0.0',
        configuration_version: rulesConfig.version,
        data_mode: payload.data_mode || 'SYNTHETIC'
      });

      // Generate Learning signals
      if (validation.critical_failures.length > 0 || validation.inconsistencies.length > 0) {
         validation.learning_signals.push('REPEATED_CALCULATION_MISMATCH');
         // We would add more specific ones based on the explanation fields in reality
      }

      await validation.save();
      console.log(`[AGENT 8] Guardian Result: ${overallStatus}`);
      return validation.toObject();

    } catch (e) {
      console.error("Guardian Agent Error:", e);
      throw e;
    }
  }

  async processHumanDecision(recommendationId, humanDecision, modifications) {
      const validation = await GuardianValidation.findOne({ recommendation_id: recommendationId }).sort({ validated_at: -1 });
      if (!validation) throw new Error("Validation record not found");

      if (humanDecision === 'MODIFY') {
          validation.validation_status = 'INVALIDATED_BY_HUMAN_MODIFICATION';
          validation.human_approval_status = 'MODIFIED';
          validation.human_modification_details = modifications;
          validation.human_approval_timestamp = new Date();
      } else if (humanDecision === 'APPROVE') {
          if (validation.validation_status !== 'VALIDATED') {
              throw new Error("Cannot approve an unvalidated or failed package.");
          }
          validation.human_approval_status = 'APPROVED';
          validation.execution_status = 'PENDING_EXECUTION';
          validation.human_approval_timestamp = new Date();
      } else if (humanDecision === 'REJECT') {
          validation.human_approval_status = 'REJECTED';
          validation.human_approval_timestamp = new Date();
      }

      await validation.save();
      return validation.toObject();
  }
}

module.exports = new GuardianAgent();
