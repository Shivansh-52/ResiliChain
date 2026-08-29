const axios = require('axios');

class GDELTAdapter {
  constructor() {
    this.name = 'GDELT';
    this.queries = [
      'flood pharmaceutical India',
      'cyclone India logistics',
      'port closure India',
      'pharmaceutical supplier shutdown'
    ];
  }

  async fetchSignals() {
    try {
      const signals = [];
      for (const query of this.queries) {
        const response = await axios.get('https://api.gdeltproject.org/api/v2/doc/doc', {
          params: {
            query: query,
            mode: 'artlist',
            format: 'json',
            maxrecords: 2
          },
          timeout: 5000
        });

        if (response.data && response.data.articles) {
          response.data.articles.forEach(article => {
            signals.push({
              signal_id: `SIG-GDELT-${Buffer.from(article.url).toString('base64').substring(0, 10)}-${Date.now()}`,
              source_type: 'NEWS',
              source_name: this.name,
              source: 'GDELT',
              source_url: article.url,
              retrieved_at: new Date(),
              title: article.title,
              description: `Keyword match: ${query}. Domain: ${article.domain}`,
              location: {
                country: 'India' // GDELT API doesn't cleanly parse this in doc api, assuming India based on query
              },
              raw_data: article,
              confidence: 0.7,
              source_confidence: 0.7,
              evidence_level: 'EXTERNAL_REPORT',
              data_mode: 'LIVE'
            });
          });
        }
      }
      return signals;
    } catch (error) {
      console.error('GDELT Adapter Error:', error.message);
      return [];
    }
  }
}

module.exports = new GDELTAdapter();
