module.exports = {
  version: 'LOG-1.0',
  freshness_window_ms: 3600000, // 1 hour
  
  // Transport Mode Baselines (Synthetic/Indicative)
  modes: {
    AIR: {
      speed: 'FAST',
      capacity: 'LOW',
      cold_chain_capability: 'COMMON',
      cost_profile: 'HIGH',
      risk_profile: 'MEDIUM',
      typical_transit_hours: 24,
      handling_hours: 12
    },
    ROAD: {
      speed: 'MEDIUM',
      capacity: 'MEDIUM',
      cold_chain_capability: 'COMMON',
      cost_profile: 'MEDIUM',
      risk_profile: 'MEDIUM',
      typical_transit_hours: 72,
      handling_hours: 4
    },
    SEA: {
      speed: 'SLOW',
      capacity: 'HIGH',
      cold_chain_capability: 'AVAILABLE',
      cost_profile: 'LOW',
      risk_profile: 'LOW',
      typical_transit_hours: 336, // 2 weeks
      handling_hours: 48
    },
    RAIL: {
      speed: 'MEDIUM',
      capacity: 'HIGH',
      cold_chain_capability: 'AVAILABLE',
      cost_profile: 'MEDIUM',
      risk_profile: 'LOW',
      typical_transit_hours: 120,
      handling_hours: 24
    }
  },

  // Distance to Time Conversion if missing
  speed_kmh: {
    AIR: 800,
    ROAD: 60,
    SEA: 30,
    RAIL: 50
  },

  // Shelf Life Buffer (Safety margin required before expiry)
  shelf_life_buffer_hours: 48,

  // Deadline rules
  hard_deadline: false, // If true, arriving exactly at deadline is OK, 1 min late is INFEASIBLE. If false, LATE = HIGH_RISK

  // Hard Logistics Constraints
  hard_constraints: [
    'INSUFFICIENT_TRANSPORT_CAPACITY',
    'COLD_CHAIN_INCOMPATIBLE',
    'INSUFFICIENT_SHELF_LIFE',
    'TEMPERATURE_RANGE_INCOMPATIBLE'
  ],

  // Risk Weights
  risk_weights: {
    route: 0.3,
    transport: 0.2,
    delay: 0.3,
    handling: 0.2
  },

  // Exposure settings
  exposure_radius_km: {
    DIRECT: 50,
    NEARBY: 150,
    REGIONAL: 500
  }
};
