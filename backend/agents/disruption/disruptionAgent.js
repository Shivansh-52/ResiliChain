const { OpenAI } = require('openai');
const { systemPrompt } = require('./disruptionPrompt');
const disruptionSchema = require('./disruptionSchema');
const severityEngine = require('./severityEngine');

class DisruptionAgent {
  constructor() {
    if (process.env.GROQ_API_KEY) {
      this.openai = new OpenAI({ 
        apiKey: process.env.GROQ_API_KEY,
        baseURL: "https://api.groq.com/openai/v1"
      });
    }
  }

  async classifySignal(signal) {
    if (!process.env.GROQ_API_KEY || !this.openai) {
      console.warn("GROQ_API_KEY missing. Cannot classify live signal via LLM.");
      return null; 
    }
    try {
      const model = process.env.OPENAI_MODEL || 'llama3-8b-8192';
      const userContent = JSON.stringify({
        title: signal.title,
        description: signal.description,
        source_type: signal.source_type,
        location: signal.location
      });

      const fullSystemPrompt = systemPrompt + "\n\nYou MUST return a JSON object matching this exact schema:\n" + JSON.stringify(disruptionSchema.json_schema.schema);

      const response = await this.openai.chat.completions.create({
        model: model,
        messages: [
          { role: 'system', content: fullSystemPrompt },
          { role: 'user', content: userContent }
        ]
      });

      let responseText = response.choices[0].message.content;
      // Safely extract JSON in case the model wraps it in markdown
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        responseText = jsonMatch[0];
      }
      const parsed = JSON.parse(responseText);
      
      if (!parsed.is_disruption) {
        return null; // Not a disruption
      }

      // Calculate deterministic severity based on LLM extracted values and signal metadata
      parsed.severity = severityEngine.calculateSeverity(parsed, signal);

      return {
        event_type: parsed.event_type || 'UNKNOWN',
        category: parsed.category || signal.source_type,
        title: parsed.title,
        description: parsed.description,
        severity: parsed.severity,
        status: parsed.status,
        confidence: parsed.confidence,
        location: parsed.location,
        affected_modes: parsed.affected_modes || [],
        potential_impacts: parsed.potential_impacts || [],
        reasoning_summary: parsed.reasoning_summary
      };

    } catch (error) {
      console.error('LLM Classification Error:', error.message);
      return null;
    }
  }
}

module.exports = new DisruptionAgent();
