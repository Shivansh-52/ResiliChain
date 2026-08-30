module.exports = {
  type: "json_schema",
  json_schema: {
    name: "classify_disruption",
    description: "Classifies an external signal into a standard disruption event",
    schema: {
      type: "object",
      properties: {
        is_disruption: { 
          type: "boolean", 
          description: "True if this signal likely represents a supply chain disruption, false otherwise." 
        },
        event_type: { 
          type: "string", 
          description: "The type of disruption (e.g., Flood, Strike, Port Closure). Use uppercase and standard names where possible." 
        },
        category: { type: "string" },
        title: { type: "string" },
        description: { type: "string" },
        initial_severity_estimate: { 
          type: "string", 
          enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"] 
        },
        status: { 
          type: "string", 
          enum: ["DEVELOPING", "ACTIVE", "RESOLVED", "UNKNOWN"] 
        },
        confidence: { type: "number", description: "Confidence score between 0.0 and 1.0" },
        location: {
          type: "object",
          properties: {
            country: { type: "string" },
            region: { type: "string" },
            city: { type: "string" }
          },
          additionalProperties: false
        },
        affected_modes: {
          type: "array",
          items: { type: "string", enum: ["ROAD", "SEA", "AIR", "RAIL"] }
        },
        potential_impacts: {
          type: "array",
          items: { type: "string" }
        },
        reasoning_summary: { type: "string" }
      },
      required: [
        "is_disruption",
        "event_type",
        "category",
        "title",
        "description",
        "initial_severity_estimate",
        "status",
        "confidence",
        "location",
        "affected_modes",
        "potential_impacts",
        "reasoning_summary"
      ],
      additionalProperties: false
    },
    strict: true
  }
};
