// CONFIGURABLE PROTOTYPE EXPOSURE RULE
// These values represent prototype configuration rules for geographic exposure,
// not scientifically accurate physical damage radii.

const disruptionExposureRules = {
  EARTHQUAKE: {
    // Calculates radius in km based on magnitude.
    // e.g. Mag 5.0 = 50km, Mag 6.0 = 100km, Mag 7.0 = 250km
    calculateRadiusKm: (magnitude) => {
      if (!magnitude) return 100;
      if (magnitude >= 7.0) return 250;
      if (magnitude >= 6.0) return 100;
      return 50;
    },
    defaultRadiusKm: 100
  },
  FLOOD: {
    defaultRadiusKm: 75
  },
  WILDFIRE: {
    defaultRadiusKm: 50
  },
  CYCLONE: {
    defaultRadiusKm: 200
  },
  ROAD_CLOSURE: {
    defaultRadiusKm: 15
  },
  PORT_DISRUPTION: {
    defaultRadiusKm: 30
  },
  AIRPORT_DISRUPTION: {
    defaultRadiusKm: 25
  },
  DEFAULT: {
    defaultRadiusKm: 50
  }
};

module.exports = disruptionExposureRules;
