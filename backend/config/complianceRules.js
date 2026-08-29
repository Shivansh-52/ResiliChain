module.exports = {
  version: '1.0',
  data_source: 'CONFIGURED_ENTERPRISE_POLICY',
  
  rules: [
    {
      rule_id: 'SUPPLIER-001',
      rule_name: 'Supplier Eligibility',
      enabled: true,
      severity: 'REVIEW',
      description: 'Supplier must be enterprise-configured eligible and active for the required material.'
    },
    {
      rule_id: 'FACILITY-001',
      rule_name: 'Facility Eligibility',
      enabled: true,
      severity: 'REVIEW',
      description: 'Facilities must be active and authorized for product handling.'
    },
    {
      rule_id: 'PRODUCT-001',
      rule_name: 'Product Compatibility',
      enabled: true,
      severity: 'BLOCKING',
      description: 'Product requirements (e.g. cold-chain) must be met across the custody chain.'
    },
    {
      rule_id: 'MATERIAL-001',
      rule_name: 'Material Relationship',
      enabled: true,
      severity: 'REVIEW',
      description: 'The material must be valid for the product and the supplier.'
    },
    {
      rule_id: 'BATCH-001',
      rule_name: 'Expired Batch',
      enabled: true,
      severity: 'BLOCKING',
      description: 'Expired batches cannot be included in a proposed recovery plan.'
    },
    {
      rule_id: 'BATCH-002',
      rule_name: 'Rejected Batch',
      enabled: true,
      severity: 'BLOCKING',
      description: 'Rejected batches cannot be included in a proposed recovery plan.'
    },
    {
      rule_id: 'BATCH-003',
      rule_name: 'Quarantined Batch',
      enabled: true,
      severity: 'REVIEW',
      description: 'Quarantined batches require explicit manual review before use.'
    },
    {
      rule_id: 'EXPIRY-001',
      rule_name: 'Shelf Life Buffer',
      enabled: true,
      severity: 'BLOCKING',
      description: 'Remaining shelf life must exceed transport time plus configured buffer (30 days).'
    },
    {
      rule_id: 'COLDCHAIN-001',
      rule_name: 'Chain of Custody',
      enabled: true,
      severity: 'BLOCKING',
      description: 'Cold-chain products must be transported and stored with unbroken temperature capabilities.'
    },
    {
      rule_id: 'QTY-001',
      rule_name: 'Quantity Consistency',
      enabled: true,
      severity: 'BLOCKING',
      description: 'Proposed quantity must not exceed usable eligible batch quantities.'
    },
    {
      rule_id: 'TRACE-001',
      rule_name: 'Traceability completeness',
      enabled: true,
      severity: 'REVIEW',
      description: 'Critical provenance information must exist for all components.'
    },
    {
      rule_id: 'DATA-001',
      rule_name: 'Critical Data Freshness',
      enabled: true,
      severity: 'REVIEW',
      description: 'Data older than 24 hours requires review.'
    },
    {
      rule_id: 'CONSISTENCY-001',
      rule_name: 'Cross-Agent Consistency',
      enabled: true,
      severity: 'BLOCKING',
      description: 'All preceding agents must agree on the feasibility of the plan.'
    },
    {
      rule_id: 'JURISDICTION-001',
      rule_name: 'Jurisdictional Review',
      enabled: true,
      severity: 'REVIEW',
      description: 'Cross-border movements require external regulatory verification.'
    }
  ],

  thresholds: {
    minimum_shelf_life_buffer_days: 30,
    stale_critical_data_hours: 24,
    stale_noncritical_data_hours: 72
  }
};
