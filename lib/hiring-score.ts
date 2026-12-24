// Ranking rules. The AI lists the requirements and marks each candidate; the score is always worked out here,
// so the same marks give the same score and nobody disappears because the AI forgot them.
import type { Assessment, Mark, Profile, RankedCandidate, Requirement } from "./hiring-types";

export type ScoredProfile = { id: string; profile: Profile };

const POINTS: Record<Mark, number> = { met: 1, partial: 0.5, no: 0 };
const MUST_WEIGHT = 3;
const NICE_WEIGHT = 1;
const STRONG = 75;
const POSSIBLE = 50;
/** Having at least this share of the asked-for years counts as partly met. */
const NEAR_YEARS = 0.75;
const MAX_SHOWN = 8;
const CLOSEST_SHOWN = 3;

/** "Node.js", "NodeJS" and "node" all become "node". */
const key = (s: string) => {
  const k = s.toLowerCase().replace(/[^\p{L}\p{N}+#]/gu, "");
  return k.length > 3 ? k.replace(/js$/, "") : k;
};

/** What the skills list says on its own, or null when the skill isn't listed. "Node.js (basics)" is only partly met. */
function listedSkill(skill: string, profile: Profile): Mark | null {
  const entry = profile.skills.find((s) => key(s.split("(")[0]) === key(skill));
  if (!entry) return null;
  return /\b(basics?|beginner|learning|familiar)\b/i.test(entry) ? "partial" : "met";
}

function mentions(skill: string, p: Profile) {
  const text = [p.headline, p.summary, p.education, ...p.skills, ...p.highlights, ...p.roles.map((r) => r.title)].join(" ");
  return key(text).includes(key(skill));
}

/** Facts in the profile win over the AI's mark. `known`: someone in the pool lists this skill, so its spelling can be trusted. */
function markFor(req: Requirement, aiMark: Mark, profile: Profile, known: boolean): Mark {
  if (req.minYears > 0) {
    if (profile.yearsExperience >= req.minYears) return "met";
    return profile.yearsExperience >= req.minYears * NEAR_YEARS ? "partial" : "no";
  }
  if (!req.skill) return aiMark;
  const listed = listedSkill(req.skill, profile);
  if (listed) return listed;
  if (mentions(req.skill, profile)) return aiMark;
  // Never stated. If nobody lists it either, the wording may just differ, so the AI's mark still earns half.
  if (known) return "no";
  return aiMark === "met" ? "partial" : aiMark;
}

function scoreOne(reqs: Requirement[], known: boolean[], a: Assessment | undefined, { id, profile }: ScoredProfile): RankedCandidate {
  const marks = reqs.map((r, i) => markFor(r, a?.marks[i] ?? "no", profile, known[i]));
  const weight = (r: Requirement) => (r.must ? MUST_WEIGHT : NICE_WEIGHT);
  const total = reqs.reduce((sum, r) => sum + weight(r), 0);
  const points = reqs.reduce((sum, r, i) => sum + weight(r) * POINTS[marks[i]], 0);
  const lacksMust = reqs.some((r, i) => r.must && marks[i] === "no");
  const score = Math.min(Math.round((100 * points) / total), lacksMust ? STRONG - 1 : 100);
  const labels = (m: Mark) => reqs.filter((_, i) => marks[i] === m).map((r) => r.label);
  return {
    id,
    score,
    verdict: score >= STRONG ? "strong" : score >= POSSIBLE ? "possible" : "weak",
    matched: labels("met"),
    partial: labels("partial"),
    missing: labels("no"),
    evidence: profile.highlights[a?.evidence ?? -1] ?? "",
  };
}

/** Scores every candidate, best first (equal scores keep pool order). Never cuts the list between equal scores. */
export function scoreCandidates(reqs: Requirement[], assessments: Assessment[], pool: ScoredProfile[]): RankedCandidate[] {
  if (reqs.length === 0) return [];
  const byId = new Map(assessments.map((a) => [a.id, a]));
  const known = reqs.map((r) => r.skill !== "" && pool.some((c) => listedSkill(r.skill, c.profile) !== null));
  const all = pool.map((c) => scoreOne(reqs, known, byId.get(c.id), c)).sort((a, b) => b.score - a.score);
  const good = all.filter((r) => r.score >= POSSIBLE);
  if (good.length === 0) return all.slice(0, CLOSEST_SHOWN);
  const cutoff = good[Math.min(MAX_SHOWN, good.length) - 1].score;
  return good.filter((r) => r.score >= cutoff);
}

/** Written in code so the text can never disagree with the scores shown under it. */
export function rankingAnswer(reqs: Requirement[], ranked: RankedCandidate[], poolSize: number) {
  const names = (must: boolean) => reqs.filter((r) => r.must === must).map((r) => r.label).join(", ");
  const checks = [names(true) && `must have ${names(true)}`, names(false) && `nice to have ${names(false)}`].filter(Boolean).join("; ");
  const list = ranked.map((r) => `[${r.id}] (${r.score})`).join(", ");
  const lead = ranked.some((r) => r.score >= POSSIBLE) ? "Best matches" : "Nobody is a good match. The closest are";
  return `Checked ${poolSize} ${poolSize === 1 ? "candidate" : "candidates"}: ${checks}.\n${lead}: ${list}.`;
}
