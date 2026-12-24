/** A resume condensed into the facts a recruiter screens on. Names are kept out of it on purpose. */
export type Profile = {
  headline: string;
  yearsExperience: number;
  skills: string[];
  roles: { title: string; company: string; years: number }[];
  education: string;
  /** Short verbatim lines from the resume; used as evidence in answers. */
  highlights: string[];
  summary: string;
};

export type Candidate = {
  id: string;
  name: string;
  /** Full resume text as pasted or uploaded. */
  text: string;
  profile: Profile;
  addedAt: string;
};

export type Verdict = "strong" | "possible" | "weak";

/** One thing the manager asked for, as understood by the AI. */
export type Requirement = {
  label: string;
  /** A single named skill or tool, or "" when the requirement isn't one. */
  skill: string;
  /** Total years of experience asked for, or 0. */
  minYears: number;
  must: boolean;
};

export type Mark = "met" | "partial" | "no";

/** The AI's marks for one candidate, in the same order as the requirements. evidence is a highlight's index, or -1. */
export type Assessment = { id: string; marks: Mark[]; evidence: number };

export type RankedCandidate = {
  id: string;
  score: number;
  verdict: Verdict;
  matched: string[];
  partial: string[];
  missing: string[];
  evidence: string;
};

export type ChatTurn = { role: "user" | "assistant"; content: string };

export type ChatReply = { answer: string; ranked: RankedCandidate[] };

export type HiringState = { version: number; candidates: Candidate[] };
