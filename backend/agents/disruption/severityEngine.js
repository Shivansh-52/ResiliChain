class SeverityEngine {
  /**
   * Deterministically calculates the final severity based on LLM output and business rules.
   * @param {Object} llmEventData 
   * @param {Object} signal 
   */
  calculateSeverity(llmEventData, signal) {
    let severityScore = 0;

    // Base score from LLM estimate
    const estimateScores = { 'LOW': 1, 'MEDIUM': 2, 'HIGH': 3, 'CRITICAL': 4 };
    severityScore += (estimateScores[llmEventData.initial_severity_estimate] || 1);

    // Rule 1: Multi-modal disruption
    if (llmEventData.affected_modes && llmEventData.affected_modes.length > 1) {
      severityScore += 1; // E.g., both SEA and ROAD affected
    }

    // Rule 2: Pharmaceutical impact keyword check in source
    const pharmaKeywords = ['api', 'pharmaceutical', 'medicine', 'vaccine', 'excipient', 'medical'];
    const signalText = `${signal.title} ${signal.description}`.toLowerCase();
    const hasPharmaRelevance = pharmaKeywords.some(kw => signalText.includes(kw));
    if (hasPharmaRelevance) {
      severityScore += 1;
    }

    // Rule 3: High impact event types
    const criticalEventTypes = ['EARTHQUAKE', 'SUPPLIER_BANKRUPTCY', 'PORT_CLOSURE', 'CYBER_INCIDENT'];
    if (criticalEventTypes.includes(llmEventData.event_type.toUpperCase())) {
      severityScore += 2;
    }

    // Map score back to bucket
    if (severityScore >= 6) return 'CRITICAL';
    if (severityScore >= 4) return 'HIGH';
    if (severityScore >= 3) return 'MEDIUM';
    return 'LOW';
  }
}

module.exports = new SeverityEngine();
