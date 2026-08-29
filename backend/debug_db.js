const mongoose = require('mongoose');
require('dotenv').config();
const DisruptionEvent = require('./models/DisruptionEvent');
const ExternalSignal = require('./models/ExternalSignal');

async function check() {
  await mongoose.connect(process.env.MONGODB_URI);
  const events = await DisruptionEvent.find({}, 'title event_type location affected_facilities');
  const signals = await ExternalSignal.find({}, 'title source_type');
  console.log("--- SIGNALS ---");
  console.log(JSON.stringify(signals, null, 2));
  console.log("--- EVENTS ---");
  console.log(JSON.stringify(events, null, 2));
  process.exit(0);
}
check();
