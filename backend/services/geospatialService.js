const Facility = require('../models/Facility');
const exposureRules = require('../config/disruptionExposureRules');

class GeospatialService {
  /**
   * Calculates Haversine distance between two points on Earth in km.
   */
  calculateHaversine(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  /**
   * Evaluates proximity status based on strict boundaries.
   * A facility outside the exposure threshold must NOT be included.
   */
  getProximityStatus(distanceKm, radiusKm) {
    if (distanceKm > radiusKm) return null; // Outside exposure radius
    if (distanceKm <= radiusKm * 0.25) return 'DIRECT_EXPOSURE';
    if (distanceKm <= radiusKm * 0.5) return 'NEARBY';
    return 'REGIONAL_RISK';
  }

  async detectExposures(disruptionEvent) {
    const facilities = await Facility.find();
    const affectedFacilities = [];
    const eventType = disruptionEvent.event_type || 'DEFAULT';

    // Fallback: If no exact coordinates exist (e.g. general city-wide News report)
    // we match facilities by city instead of Haversine distance
    if (!disruptionEvent.location || !disruptionEvent.location.latitude || !disruptionEvent.location.longitude) {
      if (disruptionEvent.location && disruptionEvent.location.city) {
        for (const facility of facilities) {
          if (facility.city && facility.city.toLowerCase() === disruptionEvent.location.city.toLowerCase()) {
            affectedFacilities.push({
              facility_id: facility.facility_id,
              facility_name: facility.name,
              facility_type: facility.type,
              distance_km: 0,
              proximity_status: 'CITY_LEVEL_RISK',
              exposure_basis: `Facility located in ${facility.city}, matching the hyper-local disruption alert region.`,
              criticality: facility.criticality,
              exposure_reason: `Facility located in ${facility.city}, which is under a hyper-local disruption alert.`,
              location_precision: facility.location_precision
            });
          }
        }
      }
      return affectedFacilities;
    }

    const { latitude: eventLat, longitude: eventLon } = disruptionEvent.location;
    
    // Get radius from configuration rules
    const rule = exposureRules[eventType] || exposureRules['DEFAULT'];
    let radiusKm = rule.defaultRadiusKm;
    
    // Scale earthquake radius by magnitude
    if (eventType === 'EARTHQUAKE' && disruptionEvent.raw_data && disruptionEvent.raw_data.properties) {
       radiusKm = rule.calculateRadiusKm(disruptionEvent.raw_data.properties.mag);
    }

    // removed duplicate declarations
    for (const facility of facilities) {
      const distanceKm = this.calculateHaversine(eventLat, eventLon, facility.latitude, facility.longitude);
      const status = this.getProximityStatus(distanceKm, radiusKm);

      if (status) {
        affectedFacilities.push({
          facility_id: facility.facility_id,
          facility_name: facility.name,
          facility_type: facility.type,
          distance_km: parseFloat(distanceKm.toFixed(2)),
          proximity_status: status,
          exposure_basis: `Within configured ${radiusKm}km geographic exposure radius for ${eventType}`,
          criticality: facility.criticality,
          exposure_reason: `Within configured ${radiusKm}km geographic exposure radius for ${eventType}`,
          location_precision: facility.location_precision
        });
      }
    }

    return affectedFacilities;
  }
}

module.exports = new GeospatialService();
