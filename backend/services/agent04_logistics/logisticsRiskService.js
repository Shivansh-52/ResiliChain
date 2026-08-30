const rules = require('../../config/logisticsRules');

class LogisticsRiskService {
  calculateRisk(route, transport, disruptionCoords) {
    let routeRisk = 'LOW';
    let delayRisk = 'LOW';
    
    // Evaluate Route Exposure
    let exposure = 'NOT_EXPOSED';
    if (disruptionCoords && route && route.legs) {
      // Basic distance check from origin/dest. In a real app we'd check all leg waypoints.
      // We don't have lat/lon for routes in our simple schema, so we rely on Agent 1 data
      // For this prototype, we'll map Agent 1's general exposure.
      exposure = 'UNKNOWN'; 
    }

    if (transport.risk_level === 'CRITICAL' || route.risk_level === 'CRITICAL') {
      routeRisk = 'CRITICAL';
    } else if (transport.risk_level === 'HIGH' || route.risk_level === 'HIGH') {
      routeRisk = 'HIGH';
    } else if (transport.risk_level === 'MEDIUM' || route.risk_level === 'MEDIUM') {
      routeRisk = 'MEDIUM';
    }

    const overall = (routeRisk === 'CRITICAL' || delayRisk === 'CRITICAL') ? 'CRITICAL' : 
                    (routeRisk === 'HIGH' || delayRisk === 'HIGH') ? 'HIGH' : 
                    (routeRisk === 'MEDIUM' || delayRisk === 'MEDIUM') ? 'MEDIUM' : 'LOW';

    return {
      route_risk: routeRisk,
      transport_risk: transport ? transport.risk_level : 'UNKNOWN',
      delay_risk: delayRisk,
      overall_logistics_risk: overall,
      route_exposure: exposure
    };
  }
}

module.exports = new LogisticsRiskService();
