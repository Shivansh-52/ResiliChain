const axios = require('axios');
const Facility = require('../../models/Facility');

class OpenMeteoAdapter {
  constructor() {
    this.name = 'Open-Meteo';
  }

  async fetchSignals() {
    try {
      // Fetch all mapped facilities
      const facilities = await Facility.find();
      if (facilities.length === 0) return [];

      // Open-Meteo allows up to 100 locations per request in an array
      // We will batch them in chunks of 20 to avoid URL length issues
      const chunkSize = 20;
      const signals = [];

      for (let i = 0; i < facilities.length; i += chunkSize) {
        const chunk = facilities.slice(i, i + chunkSize);
        
        const lats = chunk.map(f => f.latitude).join(',');
        const lons = chunk.map(f => f.longitude).join(',');

        const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
          params: {
            latitude: lats,
            longitude: lons,
            daily: 'precipitation_sum,windspeed_10m_max',
            timezone: 'auto'
          },
          timeout: 10000
        });

        // Open-Meteo returns an array of objects if multiple coordinates are passed
        const results = Array.isArray(response.data) ? response.data : [response.data];

        results.forEach((res, index) => {
          const facility = chunk[index];
          if (res.daily && res.daily.precipitation_sum && res.daily.windspeed_10m_max) {
            const maxPrecipitation = res.daily.precipitation_sum[0] || 0;
            const maxWind = res.daily.windspeed_10m_max[0] || 0;
            
            let title = null;
            let description = null;

            // Only trigger signals for EXTREME weather that could disrupt supply chains
            if (maxPrecipitation > 100) {
              title = "Extreme Rainfall & Flood Risk";
              description = `Severe precipitation of ${maxPrecipitation}mm detected near ${facility.name}. Potential logistics and facility risk.`;
            } else if (maxWind > 90) {
              title = "High Winds / Storm Warning";
              description = `Damaging winds of ${maxWind}km/h detected near ${facility.name}. Potential infrastructure risk.`;
            }

            if (title) {
              signals.push({
                signal_id: `SIG-OM-${facility.facility_id}-${Date.now()}`,
                source_type: 'WEATHER',
                source_name: this.name,
                source: 'Open-Meteo',
                title: title,
                description: description,
                location: {
                  country: facility.country,
                  city: facility.city,
                  latitude: facility.latitude,
                  longitude: facility.longitude
                },
                raw_data: res,
                source_url: `https://open-meteo.com/en/weather/forecast/${facility.latitude},${facility.longitude}`,
                confidence: 0.95,
                source_confidence: 0.95,
                evidence_level: 'WEATHER_SIGNAL',
                data_mode: 'LIVE'
              });
            }
          }
        });
      }
      return signals;
    } catch (error) {
      console.error('Open-Meteo Adapter Error:', error.message);
      return [];
    }
  }
}

module.exports = new OpenMeteoAdapter();
