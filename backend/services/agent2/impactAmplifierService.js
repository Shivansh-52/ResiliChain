class ImpactAmplifierService {
  generateAmplifiers(data) {
    const amplifiers = [];
    
    if (data.product && data.product.criticality === 'CRITICAL') {
      amplifiers.push('CRITICAL_MEDICINE');
    }
    
    if (data.material && data.material.criticality === 'CRITICAL') {
      amplifiers.push('CRITICAL_API');
    }
    
    if (data.material && data.material.approved_supplier_ids && data.material.approved_supplier_ids.length === 1) {
      amplifiers.push('SINGLE_APPROVED_SOURCE');
    }
    
    if (data.inventoryRisk && (data.inventoryRisk.status === 'AT_RISK' || data.inventoryRisk.status === 'CRITICAL')) {
      amplifiers.push('LOW_INVENTORY_COVERAGE');
      if (data.inventoryRisk.coverage_gap_days > 0) {
        amplifiers.push('POTENTIAL_COVERAGE_GAP');
      }
    }
    
    if (data.shipments && data.shipments.length > 0) {
      amplifiers.push('POTENTIAL_SHIPMENT_EXPOSURE');
    }
    
    if (data.product && (data.product.cold_chain_required || data.product.temperature_sensitive)) {
      amplifiers.push('COLD_CHAIN_REQUIRED');
      if (data.coldChainRisk && data.coldChainRisk.has_risk) {
        amplifiers.push('POTENTIAL_COLD_CHAIN_RISK');
      }
    }
    
    if (data.demand && data.demand.priority === 'CRITICAL') {
      amplifiers.push('HIGH_DEMAND');
    }
    
    if (data.material && data.material.required_for_products && data.material.required_for_products.length > 1) {
      amplifiers.push('MULTIPLE_PRODUCTS_DEPENDENT');
    }
    
    return amplifiers;
  }
}

module.exports = new ImpactAmplifierService();
