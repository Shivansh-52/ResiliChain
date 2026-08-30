const crypto = require('crypto');
const ComplianceAnalysis = require('../../models/ComplianceAnalysis');
const complianceService = require('../../services/agent08_complianceGovernance/complianceService');
const rulesConfig = require('../../config/complianceRules');

class ComplianceAgent {
  async runComplianceCheck(payload) {
    try {
      console.log(`[AGENT 7] Starting Governance & Compliance Check for Disruption: ${payload.disruption_event_id}`);
      
      const { findings, overallResult } = complianceService.runAll(payload);

      let guardianStatus = 'PENDING_GUARDIAN_REVIEW';
      if (overallResult === 'PASS') guardianStatus = 'READY_FOR_GUARDIAN';
      if (overallResult === 'FAIL') guardianStatus = 'BLOCKED_BEFORE_GUARDIAN';

      const analysisId = `CMP-${crypto.randomUUID()}`;

      const analysis = new ComplianceAnalysis({
        compliance_analysis_id: analysisId,
        disruption_event_id: payload.disruption_event_id,
        impact_analysis_id: payload.impact_analysis_id || 'UNKNOWN',
        scenario_analysis_id: payload.scenario_analysis_id || 'UNKNOWN',
        recommendation_id: payload.recommendation_id || 'UNKNOWN',
        logistics_analysis_id: payload.logistics?.logistics_analysis_id || 'UNKNOWN',
        inventory_analysis_id: payload.inventory?.inventory_analysis_id || 'UNKNOWN',
        
        overall_result: overallResult,
        governance_priority: payload.human_priority === 'CRITICAL' ? 'CRITICAL' : 'NORMAL',
        compliance_score: overallResult === 'PASS' ? 100 : overallResult === 'REVIEW_REQUIRED' ? 50 : 0,
        
        findings: findings,
        blocking_issues: findings.filter(f => f.result === 'FAIL' && f.severity === 'BLOCKING'),
        warnings: findings.filter(f => f.result === 'FAIL' && f.severity === 'WARNING'),
        review_required_items: findings.filter(f => f.result === 'REVIEW_REQUIRED'),
        rule_results: findings,
        
        configuration_version: rulesConfig.version,
        data_mode: 'SYNTHETIC',
        guardian_handoff_status: guardianStatus
      });

      await analysis.save();

      const blockchainPayload = {
        event_type: "COMPLIANCE_ANALYSIS_COMPLETED",
        compliance_analysis_id: analysisId,
        recommendation_id: payload.recommendation_id || 'UNKNOWN',
        result: overallResult,
        configuration_version: rulesConfig.version,
        timestamp: new Date().toISOString()
      };

      const resultObj = analysis.toObject();
      resultObj.blockchain_payload = blockchainPayload;

      console.log(`[AGENT 7] Governance Result: ${overallResult} -> ${guardianStatus}`);
      return resultObj;

    } catch (e) {
      console.error("Compliance Agent Error:", e);
      throw e;
    }
  }
}

module.exports = new ComplianceAgent();
