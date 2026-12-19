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

export type RankedCandidate = {
  id: string;
  score: number;
  verdict: Verdict;
  matched: string[];
  missing: string[];
  evidence: string;
};

export type ChatTurn = { role: "user" | "assistant"; content: string };

export type ChatReply = { answer: string; ranked: RankedCandidate[] };

export type HiringState = { version: number; candidates: Candidate[] };
