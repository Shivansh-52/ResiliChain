const rules = require('../../config/logisticsRules');

class LogisticsPriorityService {
  calculatePriority(impact, product) {
    if (!product || !impact) return 'MEDIUM';

    const isHumanCritical = impact.human_priority === 'CRITICAL';
    const isProductCritical = product.criticality === 'CRITICAL' || product.category === 'CRITICAL_VACCINE' || product.category === 'LIFE_SAVING_MEDICINE';
    const isTempSensitive = product.temperature_sensitive || product.cold_chain_required;

    if (isHumanCritical && isProductCritical) return 'CRITICAL';
    if (isHumanCritical || isProductCritical) return 'HIGH';
    if (isTempSensitive) return 'HIGH';

    return 'MEDIUM';
  }
}

module.exports = new LogisticsPriorityService();
