const disruptionAgent = require('./agents/01_disruptionSensing/disruptionAgent');
require('dotenv').config();

async function test() {
  const signal = {
    title: 'Nepal floods leave trail of devastation',
    description: 'A massive flood has struck Nepal.',
    source_type: 'NEWS',
    location: { country: 'Nepal' }
  };
  console.log("Testing LLM...");
  const result = await disruptionAgent.classifySignal(signal);
  console.log("Result:", result);
}
test();
