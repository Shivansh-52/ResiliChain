const { OpenAI } = require('openai');
const businessImpactService = require('../../services/agent02_impactAnalysis/businessImpactService');

class BusinessImpactAgent {
  constructor() {
    if (process.env.GROQ_API_KEY) {
      this.openai = new OpenAI({ 
        apiKey: process.env.GROQ_API_KEY,
        baseURL: "https://api.groq.com/openai/v1"
      });
    }
  }

  async calculateImpact(disruptionEvent) {
    try {
      // 1. Run deterministic graph traversal and rule engine
      const impactData = await businessImpactService.calculateFullImpact(disruptionEvent);
      if (!impactData) return null;

      // 2. Generate Evidence Traceability
      const evidence = [
        ...impactData.supplier_impacts.map(s => `Supplier: ${s.supplier_id}`),
        ...impactData.material_impacts.map(m => `Material: ${m.material_id}`),
        ...impactData.product_impacts.map(p => `Product: ${p.product_id}`),
        `Business Impact Level: ${impactData.business_impact_level}`,
        `Human Priority: ${impactData.human_priority}`
      ];

      // 3. LLM Narrative Generation (Strictly Descriptive)
      let narrative = "Agent 2 has calculated the business and human priority impacts based on synthetic enterprise data.";
      
      if (this.openai) {
        const prompt = `You are Agent 2 in the ResiliChain system. Your job is to summarize the following deterministic data into a clear 3-sentence narrative.
DO NOT invent any suppliers, locations, monetary values, or health impacts. Use ONLY the data provided.

Disruption: ${disruptionEvent.title} (${disruptionEvent.event_type})
Business Impact: ${impactData.business_impact_level}
Human Priority: ${impactData.human_priority}
Amplifiers: ${impactData.impact_amplifiers.join(', ')}
Products Affected: ${impactData.product_impacts.map(p => p.name).join(', ')}

Explain the impact by tracing the disruption to the affected products and mentioning the amplifiers. Keep it factual and conservative. Use "potentially exposed" instead of "damaged".`;

        try {
          const response = await this.openai.chat.completions.create({
            model: process.env.OPENAI_MODEL || 'llama3-8b-8192',
            messages: [{ role: 'user', content: prompt }]
          });
          narrative = response.choices[0].message.content.trim();
        } catch (llmErr) {
          console.warn("Agent 2 LLM Narrative Error:", llmErr.message);
        }
      }

      return {
        impact_id: `IMP-${Date.now()}`,
        disruption_event_id: disruptionEvent.event_id,
        analysis_status: "COMPLETED",
        ...impactData,
        evidence,
        narrative,
        analysis_timestamp: new Date(),
        data_mode: "SYNTHETIC"
      };

    } catch (error) {
      console.error("Business Impact Agent Error:", error.message);
      return null;
    }
  }
}

module.exports = new BusinessImpactAgent();
