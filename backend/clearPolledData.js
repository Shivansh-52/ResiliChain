const mongoose = require('mongoose');
require('dotenv').config();
const DisruptionEvent = require('./models/DisruptionEvent');
const ExternalSignal = require('./models/ExternalSignal');

async function clearData() {
  await mongoose.connect(process.env.MONGODB_URI);
  await DisruptionEvent.deleteMany({});
  await ExternalSignal.deleteMany({});
  await require('./models/ImpactAnalysis').deleteMany({});
  await require('./models/ScenarioPlanningResult').deleteMany({});
  await require('./models/DisruptionGroup').deleteMany({});
  console.log("Cleared all polled data, impact analysis, and scenarios. Slate is clean!");
  process.exit(0);
}
clearData();
