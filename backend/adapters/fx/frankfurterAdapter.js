const axios = require('axios');

class FrankfurterAdapter {
  constructor() {
    this.name = 'Frankfurter';
  }

  async fetchSignals() {
    try {
      const response = await axios.get('https://api.frankfurter.app/latest', {
        params: {
          from: 'USD',
          to: 'INR,EUR,CNY'
        }
      });
      
      const signals = [];
      if (response.data && response.data.rates) {
        signals.push({
          signal_id: `SIG-FX-${Date.now()}`,
          source_type: 'FX',
          source_name: this.name,
          title: "Currency Exchange Rates Updated",
          description: `USD to INR: ${response.data.rates.INR}, EUR: ${response.data.rates.EUR}, CNY: ${response.data.rates.CNY}`,
          location: {},
          raw_data: response.data,
          source_url: 'https://www.frankfurter.app/',
          confidence: 0.99,
          data_mode: 'LIVE'
        });
      }
      return signals;
    } catch (error) {
      console.error('Frankfurter Adapter Error:', error.message);
      return [];
    }
  }
}

module.exports = new FrankfurterAdapter();
