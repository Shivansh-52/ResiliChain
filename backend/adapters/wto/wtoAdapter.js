const axios = require('axios');

class WTOAdapter {
  constructor() {
    this.name = 'WTO';
  }

  async fetchSignals() {
    const apiKey = process.env.WTO_API_KEY;
    if (!apiKey) {
      console.log('WTO API key not configured. WTO Integration disabled.');
      return []; // Return empty signals instead of crashing
    }

    try {
      // Real WTO API Integration
      // Using indicator 'HS_M_0010' (Total merchandise trade - just an example indicator for supply chain data)
      // The WTO API uses Ocp-Apim-Subscription-Key header for authentication
      const response = await axios.get('https://api.wto.org/timeseries/v1/data?i=ITS_MTV_AX', {
        headers: { 'Ocp-Apim-Subscription-Key': apiKey }
      });
      
      const signals = [];
      if (response.data && response.data.Dataset) {
        // Parse the top 3 most recent datasets from WTO
        const recentData = response.data.Dataset.slice(0, 3);
        recentData.forEach(item => {
          signals.push({
            signal_id: `SIG-WTO-${item.IndicatorCode}-${item.Period}-${Date.now()}`,
            source_type: 'TARIFF',
            source_name: this.name,
            title: `WTO Trade Indicator Update: ${item.IndicatorCode}`,
            description: `Recent supply chain trade data update. Value: ${item.Value}`,
            location: { country: item.ReportingEconomy }, // Optional based on WTO response
            raw_data: item,
            source_url: 'https://stats.wto.org/',
            retrieved_at: new Date(),
            timestamp: new Date(),
            confidence: 0.9,
            evidence_level: 'DIRECT_SOURCE',
            data_mode: 'LIVE'
          });
        });
      }
      return signals;
    } catch (error) {
      console.error('WTO Adapter Error:', error.message);
      return [];
    }
  }
}

module.exports = new WTOAdapter();
