const axios = require('axios');
const { XMLParser } = require('fast-xml-parser');
const Facility = require('../../models/Facility');

class GoogleNewsAdapter {
  constructor() {
    this.name = 'Google News Live';
    this.parser = new XMLParser();
  }

  async fetchSignals() {
    try {
      const facilities = await Facility.find();
      if (facilities.length === 0) return [];

      // Extract unique countries from the facilities list to target our search
      // Extract unique cities from the facilities list to target hyper-local news
      const uniqueCities = [...new Set(facilities.map(f => f.city))].filter(Boolean);
      const signals = [];

      console.log(`Checking live Google News for ${uniqueCities.length} cities in parallel...`);

      const fetchPromises = uniqueCities.map(async (city) => {
        const query = encodeURIComponent(`(flood OR earthquake OR fire OR storm OR logistics OR disruption) AND ${city}`);
        const rssUrl = `https://news.google.com/rss/search?q=${query}&hl=en-US&gl=US&ceid=US:en`;

        try {
          const response = await axios.get(rssUrl, { timeout: 10000 });
          const jsonObj = this.parser.parse(response.data);
          
          if (jsonObj && jsonObj.rss && jsonObj.rss.channel && jsonObj.rss.channel.item) {
            let items = jsonObj.rss.channel.item;
            if (!Array.isArray(items)) items = [items];

            // Only take the single top news article per country to avoid massive LLM rate limits
            const topNews = items.slice(0, 1);
            
            topNews.forEach(article => {
              signals.push({
                signal_id: `SIG-NEWS-${Buffer.from(article.link || article.title).toString('base64').substring(0, 20)}`,
                source_type: 'NEWS',
                source_name: this.name,
                source: 'Google News',
                source_url: article.link,
                retrieved_at: new Date(),
                timestamp: article.pubDate ? new Date(article.pubDate) : new Date(),
                title: article.title,
                description: `Live hyper-local news report regarding potential disruptions in ${city}.`,
                location: { city: city },
                raw_data: article,
                confidence: 0.8,
                source_confidence: 0.9,
                evidence_level: 'EXTERNAL_REPORT',
                data_mode: 'LIVE'
              });
            });
          }
        } catch (rssError) {
          // Silently handle timeout for individual countries to not block the rest
        }
      });

      await Promise.all(fetchPromises);
      
      return signals.slice(0, 10);
    } catch (error) {
      console.error('Google News Adapter Error:', error.message);
      return [];
    }
  }
}

module.exports = new GoogleNewsAdapter();
