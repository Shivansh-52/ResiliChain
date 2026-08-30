const severityEngine = require('../agents/01_disruptionSensing/severityEngine');

describe('Severity Engine', () => {
  it('should base initial severity on LLM estimate', () => {
    const llmData = { initial_severity_estimate: 'LOW', affected_modes: ['ROAD'], event_type: 'WILD_FIRE' };
    const signal = { title: 'Fire near city', description: 'Some fire', source_type: 'NEWS' };
    const severity = severityEngine.calculateSeverity(llmData, signal);
    expect(severity).toBe('LOW'); // score 1 -> LOW
  });

  it('should escalate severity if pharma keywords are present', () => {
    const llmData = { initial_severity_estimate: 'MEDIUM', affected_modes: ['ROAD'], event_type: 'ROAD_CLOSURE' };
    const signal = { title: 'Road closed', description: 'Pharmaceutical transport delayed', source_type: 'NEWS' };
    const severity = severityEngine.calculateSeverity(llmData, signal);
    // score: MEDIUM(2) + Pharma(1) = 3 -> MEDIUM
    expect(severity).toBe('MEDIUM');
  });

  it('should escalate to HIGH if multiple modes affected and pharma involved', () => {
    const llmData = { initial_severity_estimate: 'MEDIUM', affected_modes: ['ROAD', 'SEA'], event_type: 'STRIKE' };
    const signal = { title: 'Port and road strike', description: 'API shipments delayed', source_type: 'NEWS' };
    const severity = severityEngine.calculateSeverity(llmData, signal);
    // score: MEDIUM(2) + MultiMode(1) + Pharma(1) = 4 -> HIGH
    expect(severity).toBe('HIGH');
  });

  it('should classify critical event types correctly', () => {
    const llmData = { initial_severity_estimate: 'HIGH', affected_modes: ['SEA'], event_type: 'PORT_CLOSURE' };
    const signal = { title: 'Port Closed', description: 'Major port closure', source_type: 'NEWS' };
    const severity = severityEngine.calculateSeverity(llmData, signal);
    // score: HIGH(3) + CriticalEvent(2) = 5 -> HIGH (Wait, 5 is HIGH, 6 is CRITICAL)
    expect(severity).toBe('HIGH');
  });
  
  it('should return CRITICAL for high impact combinations', () => {
    const llmData = { initial_severity_estimate: 'HIGH', affected_modes: ['SEA', 'ROAD'], event_type: 'EARTHQUAKE' };
    const signal = { title: 'Major Earthquake', description: 'Pharmaceutical plants destroyed, port offline', source_type: 'NEWS' };
    const severity = severityEngine.calculateSeverity(llmData, signal);
    // score: HIGH(3) + MultiMode(1) + Pharma(1) + CriticalEvent(2) = 7 -> CRITICAL
    expect(severity).toBe('CRITICAL');
  });
});
