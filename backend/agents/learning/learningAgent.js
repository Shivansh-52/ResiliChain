const outcomeAnalysisService = require('../../services/outcomeAnalysisService');

class LearningAgent {
  async processOutcome(outcomeId) {
    // Coordinate the flow downstream of execution
    const result = await outcomeAnalysisService.analyzeOutcome(outcomeId);
    return result;
  }
}

module.exports = new LearningAgent();
