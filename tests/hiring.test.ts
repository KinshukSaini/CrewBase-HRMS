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

describe("checking the AI's marks", () => {
  const scored = candidates.slice(0, 2).map(({ id, profile }) => ({ id, profile }));
  const req = (label: string, over: object = {}) => ({ label, skill: "", minYears: 0, optional: false, ...over });
  const reply = (requirements: unknown[], assessments: unknown[]) => sanitizeReply({ requirements, assessments, answer: "" }, scored);

  it("ignores invented and repeated candidates, and accepts ids in brackets", () => {
    const r = reply([req("Leadership")], [
      { id: "[c1]", marks: ["met"], evidence: 0 }, { id: "c1", marks: ["no"], evidence: 0 }, { id: "zz99", marks: ["met"], evidence: 0 },
    ]);
    expect(r?.ranked).toMatchObject([{ id: "c1", score: 100 }]);
  });
  it("keeps marks lined up when a requirement is blank or repeated", () => {
    const r = reply([req(""), req("Leadership"), req("leadership"), req("Fintech")], [{ id: "c1", marks: ["no", "met", "no", "met"], evidence: 0 }]);
    expect(r?.ranked[0]).toMatchObject({ id: "c1", matched: ["Leadership", "Fintech"], missing: [] });
  });
  it("treats unknown or absent marks as not met", () => {
    expect(reply([req("A"), req("B")], [{ id: "c1", marks: ["definitely"] }])?.ranked[0]).toMatchObject({ score: 0, missing: ["A", "B"] });
  });
  it("treats everything as a must-have when the AI marks it all optional", () => {
    const all = reply([req("A", { optional: true }), req("B", { optional: true })], [{ id: "c1", marks: ["met", "no"], evidence: 0 }]);
    expect(all?.answer).toContain("must have A, B");
    const some = reply([req("A"), req("B", { optional: true })], [{ id: "c1", marks: ["met", "no"], evidence: 0 }]);
    expect(some?.answer).toContain("must have A; nice to have B");
  });
  it("labels a years requirement as total experience", () => {
    expect(reply([req("3+ years of Node.js", { skill: "Node.js", minYears: 3 })], [])?.ranked[0].matched).toEqual(["3+ years of experience"]);
  });
  it("writes the ranking text from the scores, not from the AI", () => {
    const r = sanitizeReply({ requirements: [req("Leadership")], assessments: [{ id: "c2", marks: ["met"], evidence: 0 }], answer: "[c1] is best" }, scored);
    expect(r?.answer).toContain("Best matches: [c2] (100).");
    expect(r?.answer).not.toContain("[c1]");
  });
  it("passes on plain answers and rejects empty ones", () => {
    expect(sanitizeReply({ requirements: [], assessments: [], answer: "Yes." }, scored)).toEqual({ answer: "Yes.", ranked: [] });
    expect(sanitizeReply(null, scored)).toBeNull();
    expect(reply([], [])).toBeNull();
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
