const axios = require('axios');

class USGSAdapter {
  constructor() {
    this.name = 'USGS Earthquakes';
    this.apiUrl = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson';
  }

  async fetchSignals() {
    try {
      const signals = [];
      const response = await axios.get(this.apiUrl, { timeout: 10000 });

      if (response.data && response.data.features) {
        // Take top 5 most recent earthquakes
        const quakes = response.data.features.slice(0, 5);
        
        quakes.forEach(quake => {
          signals.push({
            signal_id: `SIG-USGS-${quake.id}`,
            source_type: 'EARTHQUAKE',
            source_name: this.name,
            source: 'USGS',
            source_event_id: quake.id,
            source_url: quake.properties.url,
            retrieved_at: new Date(),
            timestamp: new Date(quake.properties.time),
            title: quake.properties.title,
            description: `A magnitude ${quake.properties.mag} earthquake occurred near ${quake.properties.place}.`,
            location: {
              country: quake.properties.place.split(', ').pop() || 'Unknown',
              city: quake.properties.place,
              longitude: quake.geometry.coordinates[0],
              latitude: quake.geometry.coordinates[1]
            },
            raw_data: quake,
            confidence: 1.0,
            source_confidence: 1.0,
            evidence_level: 'DIRECT_SOURCE',
            data_mode: 'LIVE'
          });
        });
      }
      return signals;
    } catch (error) {
      console.error('USGS Adapter Error:', error.message);
      return [];
    }
  }
}

module.exports = new USGSAdapter();
