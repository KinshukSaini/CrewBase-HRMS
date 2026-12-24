// The AI's JSON is checked here before the app trusts it: types, ranges, lengths and known candidate ids.
import { rankingAnswer, scoreCandidates, type ScoredProfile } from "./hiring-score";
import { isQuoted } from "./hiring-text";
import type { Assessment, ChatReply, Mark, Profile, Requirement } from "./hiring-types";

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const list = (v: unknown, count: number, max: number) =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").map((x) => x.trim().slice(0, max)).filter(Boolean).slice(0, count) : [];
const num = (v: unknown, min: number, max: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : min);

/** Returns the candidate's name and a clean profile. Highlights are kept only if they are word for word in the resume. */
export function sanitizeParsed(raw: unknown, resumeText: string): { name: string; profile: Profile } | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const name = str(r.name, 80);
  const headline = str(r.headline, 100);
  if (!name || !headline) return null;
  const roles = Array.isArray(r.roles)
    ? r.roles
        .filter((x): x is Record<string, unknown> => Boolean(x) && typeof x === "object")
        .slice(0, 6)
        .map((x) => ({ title: str(x.title, 80), company: str(x.company, 80), years: num(x.years, 0, 60) }))
        .filter((x) => x.title)
    : [];
  return {
    name,
    profile: {
      headline,
      yearsExperience: Math.round(num(r.yearsExperience, 0, 60) * 2) / 2,
      skills: list(r.skills, 15, 40),
      roles,
      education: str(r.education, 160),
      highlights: list(r.highlights, 3, 200).filter((h) => isQuoted(resumeText, h)),
      summary: str(r.summary, 300),
    },
  };
}

const MARKS: Mark[] = ["met", "partial", "no"];
export const MAX_REQUIREMENTS = 6;

const objects = (v: unknown) => (Array.isArray(v) ? v : []).filter((x): x is Record<string, unknown> => Boolean(x) && typeof x === "object");

/** Keeps every item's position, so marks still line up with their requirement. */
function readRequirement(x: Record<string, unknown>): Requirement {
  const minYears = Math.round(num(x.minYears, 0, 40) * 2) / 2;
  // The years check looks at total experience only, so the label must not claim more than that.
  if (minYears > 0) return { label: `${minYears}+ years of experience`, skill: "", minYears, must: x.optional !== true };
  return { label: str(x.label, 60) || str(x.skill, 40), skill: str(x.skill, 40), minYears: 0, must: x.optional !== true };
}

function readAssessments(v: unknown): Assessment[] {
  const seen = new Set<string>();
  return objects(v).flatMap((x) => {
    const id = str(x.id, 40).replace(/[[\]]/g, "");
    if (!id || seen.has(id)) return [];
    seen.add(id);
    const marks = (Array.isArray(x.marks) ? x.marks : []).map((m) => MARKS.find((k) => k === m) ?? "no");
    return [{ id, marks, evidence: typeof x.evidence === "number" ? x.evidence : -1 }];
  });
}

/** Turns the AI's marks into a ranking. Candidates it invented are ignored; ones it skipped are still scored. */
export function sanitizeReply(raw: unknown, pool: ScoredProfile[]): ChatReply | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const all = objects(r.requirements).slice(0, MAX_REQUIREMENTS).map(readRequirement);
  // Blank or repeated requirements are dropped along with their marks.
  const keep = all.map((q, i) => Boolean(q.label) && all.findIndex((o) => o.label.toLowerCase() === q.label.toLowerCase()) === i);
  const kept = all.filter((_, i) => keep[i]);
  // "All optional" is the AI misreading a plain request, so treat them all as must-haves.
  const requirements = kept.some((q) => q.must) ? kept : kept.map((q) => ({ ...q, must: true }));
  if (requirements.length > 0) {
    const assessments = readAssessments(r.assessments).map((a) => ({ ...a, marks: a.marks.filter((_, i) => keep[i]) }));
    const ranked = scoreCandidates(requirements, assessments, pool);
    return { answer: rankingAnswer(requirements, ranked, pool.length), ranked };
  }
  const answer = str(r.answer, 1500);
  return answer ? { answer, ranked: [] } : null;
}
