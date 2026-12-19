// The AI's JSON is checked here before the app trusts it: types, ranges, lengths and known candidate ids.
import { isQuoted } from "./hiring-text";
import type { ChatReply, Profile, RankedCandidate, Verdict } from "./hiring-types";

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

const VERDICTS: Verdict[] = ["strong", "possible", "weak"];

/** Drops anything about candidates the AI invented (unknown ids) and clamps scores. */
export function sanitizeReply(raw: unknown, validIds: Set<string>): ChatReply | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const answer = str(r.answer, 1500);
  if (!answer) return null;
  const seen = new Set<string>();
  const ranked: RankedCandidate[] = [];
  for (const item of Array.isArray(r.ranked) ? r.ranked : []) {
    if (!item || typeof item !== "object") continue;
    const x = item as Record<string, unknown>;
    const id = str(x.id, 40).replace(/[[\]]/g, "");
    if (!validIds.has(id) || seen.has(id)) continue;
    seen.add(id);
    const verdict = VERDICTS.find((v) => v === x.verdict) ?? "possible";
    ranked.push({
      id,
      score: Math.round(num(x.score, 0, 100)),
      verdict,
      matched: list(x.matched, 6, 60),
      missing: list(x.missing, 6, 60),
      evidence: str(x.evidence, 220),
    });
  }
  ranked.sort((a, b) => b.score - a.score);
  return { answer, ranked: ranked.slice(0, 8) };
}
