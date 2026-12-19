// Candidate names never go to the AI. Names in the user's question become [id] tags before sending,
// and [id] tags in the AI's answer become names again for display.
import type { Candidate } from "./hiring-types";

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Hides full names, first names and surnames. A name shared by several candidates becomes "[c1] or [c2]". */
export function maskNames(text: string, candidates: Candidate[]) {
  const tags = new Map<string, Set<string>>();
  const add = (name: string, id: string) => {
    const key = name.toLowerCase();
    tags.set(key, (tags.get(key) ?? new Set()).add(`[${id}]`));
  };
  for (const c of candidates) {
    add(c.name, c.id);
    // Parts under 3 letters ("Li", "J.") are skipped: they would match ordinary words.
    for (const part of c.name.split(/\s+/)) if (part.length >= 3) add(part, c.id);
  }
  if (tags.size === 0) return text;
  // One pass, longest first, so a full name wins over its parts and inserted tags are never re-matched.
  const names = [...tags.keys()].sort((a, b) => b.length - a.length).map(escape);
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}])(?:${names.join("|")})(?![\\p{L}\\p{N}])`, "giu");
  return text.replace(pattern, (match) => [...(tags.get(match.toLowerCase()) ?? [])].join(" or ") || match);
}

export function unmaskTags(text: string, candidates: Candidate[]) {
  const names = new Map(candidates.map((c) => [c.id, c.name]));
  return text.replace(/\[([\w-]+)\]/g, (whole, id: string) => names.get(id) ?? whole);
}
