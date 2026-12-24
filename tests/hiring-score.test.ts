import { describe, expect, it } from "vitest";
import { scoreCandidates } from "@/lib/hiring-score";
import { createHiringSeed } from "@/lib/hiring-seed";
import type { Requirement } from "@/lib/hiring-types";

const pool = createHiringSeed().candidates.map(({ id, profile }) => ({ id, profile }));
const idOf = (headline: string) => pool.find((c) => c.profile.headline === headline)!.id;
const RAHUL = idOf("Staff Engineer");
const DESIGNER = idOf("Product Designer");
const KABIR = idOf("Backend Engineer (Python)");
const JUNIOR = idOf("Junior Web Developer");

const need = (label: string, over: Partial<Requirement> = {}): Requirement => ({ label, skill: "", minYears: 0, must: true, ...over });
const node = need("Node.js", { skill: "Node.js" });
const aws = need("AWS", { skill: "AWS" });
const years = need("experience", { minYears: 3 });
const backend = [node, aws, years];

describe("scoring candidates in code", () => {
  it("ranks a strong candidate even when the AI leaves them out", () => {
    const ranked = scoreCandidates(backend, [], pool);
    expect(ranked.find((r) => r.id === RAHUL)).toMatchObject({ score: 100, verdict: "strong", missing: [] });
  });
  it("overrules the AI when it misses a listed skill or miscounts years", () => {
    const ranked = scoreCandidates(backend, [{ id: RAHUL, marks: ["no", "no", "no"], evidence: 0 }], pool);
    expect(ranked.find((r) => r.id === RAHUL)?.score).toBe(100);
  });
  it("gives nothing for a skill others list but this profile never mentions", () => {
    const neha = idOf("DevOps / Platform Engineer");
    const ranked = scoreCandidates(backend, [{ id: neha, marks: ["met", "met", "met"], evidence: 0 }], pool);
    expect(ranked.find((r) => r.id === neha)).toMatchObject({ score: 67, verdict: "possible", missing: ["Node.js"] });
  });
  it("gives at most half marks for a skill nobody in the pool lists", () => {
    const ranked = scoreCandidates([need("COBOL", { skill: "COBOL" })], [{ id: KABIR, marks: ["met"], evidence: 0 }], pool);
    expect(ranked).toMatchObject([{ id: KABIR, score: 50, partial: ["COBOL"] }]);
  });
  it("counts a skill listed as basics as partly met", () => {
    const ranked = scoreCandidates([node], [{ id: JUNIOR, marks: ["met"], evidence: 0 }], pool);
    expect(ranked.find((r) => r.id === JUNIOR)?.partial).toEqual(["Node.js"]);
  });
  it("gives the same result whatever order the AI answers in", () => {
    const marks = pool.map((c) => ({ id: c.id, marks: ["no" as const, "no" as const, "no" as const], evidence: 0 }));
    expect(scoreCandidates(backend, [...marks].reverse(), pool)).toEqual(scoreCandidates(backend, marks, pool));
  });
  it("weighs must-haves above nice-to-haves", () => {
    const one = [pool.find((c) => c.id === KABIR)!];
    const python = need("Python", { skill: "Python" });
    expect(scoreCandidates([python, { ...aws, must: false }], [], one)[0].score).toBe(75);
    expect(scoreCandidates([{ ...python, must: false }, aws], [], one)[0].score).toBe(25);
  });
  it("never calls someone missing a must-have a strong match", () => {
    const one = [pool.find((c) => c.id === KABIR)!];
    const have = ["Python", "Django", "FastAPI", "Kafka"].map((s) => need(s, { skill: s }));
    expect(scoreCandidates([...have, aws], [], one)[0]).toMatchObject({ score: 74, verdict: "possible", missing: ["AWS"] });
  });
  it("judges years against the profile, with a near miss partly met", () => {
    const at = (yearsExperience: number) => [{ id: "x", profile: { ...pool[0].profile, yearsExperience } }];
    const score = (y: number) => scoreCandidates([need("exp", { minYears: 4 })], [], at(y))[0].score;
    expect([score(4), score(3), score(2)]).toEqual([100, 50, 0]);
  });
  it("hides poor matches, but still shows the closest few when nobody fits", () => {
    expect(scoreCandidates(backend, [], pool).some((r) => r.id === DESIGNER)).toBe(false);
    expect(scoreCandidates([need("COBOL", { skill: "COBOL" })], [], pool)).toHaveLength(3);
  });
  it("never cuts the list between two equal scores", () => {
    const many = Array.from({ length: 12 }, (_, i) => ({ id: `x${i}`, profile: pool[0].profile }));
    expect(scoreCandidates([node], [], many)).toHaveLength(12);
  });
  it("quotes the profile's own highlight, or nothing", () => {
    const at = (evidence: number) => scoreCandidates([node], [{ id: RAHUL, marks: ["met"], evidence }], pool).find((r) => r.id === RAHUL)?.evidence;
    expect(at(1)).toBe(pool.find((c) => c.id === RAHUL)!.profile.highlights[1]);
    expect(at(9)).toBe("");
  });
});
