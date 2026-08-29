const request = require('supertest');
const express = require('express');

// Dummy app for route testing
const app = express();
app.use(express.json());
const integrationsRoute = require('../routes/integrations');
app.use('/api/integrations', integrationsRoute);

describe('Integrations API', () => {
  it('should return integration statuses', async () => {
    const res = await request(app).get('/api/integrations/status');
    expect(res.statusCode).toEqual(200);
    expect(res.body.length).toBe(4);
    
    const wto = res.body.find(i => i.name === 'WTO');
    expect(wto).toBeDefined();
    // Since WTO_API_KEY is not set in tests by default
    expect(wto.status).toBe('NOT_CONFIGURED');
  });
});
