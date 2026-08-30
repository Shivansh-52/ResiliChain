const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./config/db');
const path = require('path');
const fs = require('fs');

const signalRoutes = require('./routes/signals');
const disruptionsRouter = require('./routes/disruptions');
const integrationsRouter = require('./routes/integrations');
const simulateRouter = require('./routes/simulate');
const facilitiesRouter = require('./routes/facilities');
const simulatorRouter = require('./routes/simulator');
const impactAnalysisRouter = require('./routes/impactAnalysis');
const scenarioPlanningRouter = require('./routes/scenarioPlanning');
const recommendationsRouter = require('./routes/recommendations');
const logisticsRouter = require('./routes/logistics');
const inventoryRouter = require('./routes/inventory');
const complianceRouter = require('./routes/compliance');
const guardianRouter = require('./routes/guardian');
const learningRouter = require('./routes/learning');
const reportingRouter = require('./routes/reporting');
const pipelineRouter = require('./routes/pipeline');
const scenariosRouter = require('./routes/scenarios');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Initialize MongoDB connection
connectDB().then((isConnected) => {
  if (!isConnected) {
    console.log('Starting server without MongoDB. Some features will be disabled.');
  }
});

app.get('/api/health', (req, res) => {
  const mongoose = require('mongoose');
  const dbState = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  res.json({
    status: 'OK',
    service: 'ResiliChain Backend',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    uptime_seconds: Math.floor(process.uptime()),
    environment: process.env.NODE_ENV || 'development',
    database: dbState[mongoose.connection.readyState] || 'unknown'
  });
});

app.use('/api/signals', signalRoutes);
app.use('/api/disruptions', disruptionsRouter);
app.use('/api/integrations', integrationsRouter);
app.use('/api/simulate', simulateRouter);
app.use('/api/facilities', facilitiesRouter);
app.use('/api/simulator', simulatorRouter);
app.use('/api/impact-analysis', impactAnalysisRouter);
app.use('/api/scenario-planning', scenarioPlanningRouter);
app.use('/api/recommendations', recommendationsRouter);
app.use('/api/logistics', logisticsRouter);
app.use('/api/inventory-optimization', inventoryRouter);
app.use('/api/compliance', complianceRouter);
app.use('/api/guardian', guardianRouter);
app.use('/api/learning', learningRouter);
app.use('/api/reporting', reportingRouter);
app.use('/api/pipeline', pipelineRouter);
app.use('/api/scenarios', scenariosRouter);

// Serve static frontend assets if built
const frontendDistPath = path.join(__dirname, '../frontend/dist');
if (fs.existsSync(frontendDistPath)) {
  console.log('Serving static files from:', frontendDistPath);
  app.use(express.static(frontendDistPath));
  app.get(/.*/, (req, res) => {
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
}

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error' });
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`✅ Server is running on port ${PORT}`);
  });
}

module.exports = app;
