import { describe, expect, it } from "vitest";
import { maskNames, unmaskTags } from "@/lib/hiring-mask";
import { createHiringSeed } from "@/lib/hiring-seed";
import type { Candidate } from "@/lib/hiring-types";
import { sanitizeParsed, sanitizeReply } from "@/lib/hiring-validate";

const { candidates } = createHiringSeed();
const person = (id: string, name: string): Candidate => ({ ...candidates[0], id, name });
const pool = [person("c1", "Aarav Mehta"), person("c2", "Diya Raghavan")];

describe("hiding names from the AI", () => {
  it("hides full names, first names and surnames, in any case", () => {
    expect(maskNames("Compare Aarav Mehta with diya", pool)).toBe("Compare [c1] with [c2]");
    expect(maskNames("Is Mehta better than RAGHAVAN?", pool)).toBe("Is [c1] better than [c2]?");
  });
  it("names every match when two people share a name", () => {
    const shared = [person("c1", "Aarav Mehta"), person("c2", "Rohan Mehta")];
    expect(maskNames("Tell me about Mehta", shared)).toBe("Tell me about [c1] or [c2]");
    expect(maskNames("Tell me about Rohan Mehta", shared)).toBe("Tell me about [c2]");
  });
  it("leaves longer words that contain a name alone", () => {
    expect(maskNames("Any Devops people?", [person("c1", "Dev Patel")])).toBe("Any Devops people?");
  });
  it("copes with special characters in a name", () => {
    expect(maskNames("Ask J.R. (Jay) Rao", [person("c1", "J.R. (Jay) Rao")])).not.toContain("Rao");
  });
  it("puts names back in the answer and leaves unknown tags as they are", () => {
    expect(unmaskTags("[c1] beats [c2], not [c9]", pool)).toBe("Aarav Mehta beats Diya Raghavan, not [c9]");
  });
  it("keeps names out of the sample profiles that are sent", () => {
    for (const c of candidates) {
      for (const part of c.name.split(" ")) expect(JSON.stringify(c.profile)).not.toMatch(new RegExp(`\\b${part}\\b`));
    }
  });
});

describe("checking the AI's ranking", () => {
  const ids = new Set(["c1", "c2"]);
  const item = (over: object) => ({ id: "c1", score: 80, verdict: "strong", matched: [], missing: [], evidence: "", ...over });
  const ranked = (...items: unknown[]) => sanitizeReply({ answer: "ok", ranked: items }, ids)?.ranked;

  it("drops invented and repeated candidates", () => {
    expect(ranked(item({}), item({ id: "zz99" }), item({ score: 10 }))?.map((r) => r.id)).toEqual(["c1"]);
  });
  it("accepts ids written in brackets and sorts best first", () => {
    expect(ranked(item({ score: 40 }), item({ id: "[c2]", score: 90 }))?.map((r) => r.id)).toEqual(["c2", "c1"]);
  });
  it("keeps scores between 0 and 100 and replaces unknown verdicts", () => {
    expect(ranked(item({ score: 400, verdict: "hire now" }), item({ id: "c2", score: "high" }))).toMatchObject([
      { score: 100, verdict: "possible" },
      { score: 0 },
    ]);
  });
  it("rejects replies without an answer", () => {
    expect(sanitizeReply(null, ids)).toBeNull();
    expect(sanitizeReply({ answer: "  ", ranked: [] }, ids)).toBeNull();
  });
});

describe("checking a resume the AI has read", () => {
  const text = "Jane Doe\nBuilt a payments API on\nAWS Lambda";
  const raw = { name: "Jane Doe", headline: "Engineer", yearsExperience: 3.3, skills: ["AWS", 5], roles: [], education: "", summary: "" };

  it("keeps only highlights that are really in the resume", () => {
    const highlights = ["Built a payments API on AWS Lambda", "Led a team of 50 engineers"];
    expect(sanitizeParsed({ ...raw, highlights }, text)?.profile.highlights).toEqual(["Built a payments API on AWS Lambda"]);
  });
  it("cleans numbers and lists, and rejects a missing name", () => {
    expect(sanitizeParsed(raw, text)?.profile).toMatchObject({ yearsExperience: 3.5, skills: ["AWS"], highlights: [] });
    expect(sanitizeParsed({ ...raw, name: "" }, text)).toBeNull();
  });
});
