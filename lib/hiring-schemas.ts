// JSON schemas for Groq strict structured outputs: every field required, no extra fields allowed.
const strings = { type: "array", items: { type: "string" } };

export const PROFILE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["name", "headline", "yearsExperience", "skills", "roles", "education", "highlights", "summary"],
  properties: {
    name: { type: "string" },
    headline: { type: "string" },
    yearsExperience: { type: "number" },
    skills: strings,
    roles: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "company", "years"],
        properties: { title: { type: "string" }, company: { type: "string" }, years: { type: "number" } },
      },
    },
    education: { type: "string" },
    highlights: strings,
    summary: { type: "string" },
  },
};

export const CHAT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["answer", "ranked"],
  properties: {
    answer: { type: "string" },
    ranked: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["id", "score", "verdict", "matched", "missing", "evidence"],
        properties: {
          id: { type: "string" },
          score: { type: "integer" },
          verdict: { type: "string", enum: ["strong", "possible", "weak"] },
          matched: strings,
          missing: strings,
          evidence: { type: "string" },
        },
      },
    },
  },
};
