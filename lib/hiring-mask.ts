// Candidate names never go to the AI. Names in the user's question become [id] tags before sending,
// and [id] tags in the AI's answer become names again for display.
import type { Candidate } from "./hiring-types";

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function maskNames(text: string, candidates: Candidate[]) {
  let out = text;
  const byLength = [...candidates].sort((a, b) => b.name.length - a.name.length);
  for (const c of byLength) {
    out = out.replace(new RegExp(`\\b${escape(c.name)}\\b`, "gi"), `[${c.id}]`);
  }
  for (const c of byLength) {
    const first = c.name.split(" ")[0];
    if (first.length >= 3) out = out.replace(new RegExp(`\\b${escape(first)}\\b`, "gi"), `[${c.id}]`);
  }
  return out;
}

export function unmaskTags(text: string, candidates: Candidate[]) {
  const names = new Map(candidates.map((c) => [c.id, c.name]));
  return text.replace(/\[([\w-]+)\]/g, (whole, id: string) => names.get(id) ?? whole);
}
