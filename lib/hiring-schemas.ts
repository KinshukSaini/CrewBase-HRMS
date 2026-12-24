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

// "requirements" comes first so the marks are written against a fixed list. There is no score: lib/hiring-score.ts works it out.
export const CHAT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["requirements", "assessments", "answer"],
  properties: {
    requirements: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["label", "skill", "minYears", "optional"],
        properties: { label: { type: "string" }, skill: { type: "string" }, minYears: { type: "number" }, optional: { type: "boolean" } },
      },
    },
    assessments: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["id", "marks", "evidence"],
        properties: {
          id: { type: "string" },
          marks: { type: "array", items: { type: "string", enum: ["met", "partial", "no"] } },
          evidence: { type: "integer" },
        },
      },
    },
    answer: { type: "string" },
  },
};
