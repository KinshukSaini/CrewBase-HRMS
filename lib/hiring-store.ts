"use client";

// Resume pool for the demo, kept in localStorage like the rest of the demo data.
import { useSyncExternalStore } from "react";
import { createHiringSeed, HIRING_VERSION } from "./hiring-seed";
import type { Candidate, HiringState } from "./hiring-types";

const KEY = "crewbase-hiring";
let state: HiringState | null = null;
const listeners = new Set<() => void>();

function load(): HiringState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as HiringState;
      if (parsed.version === HIRING_VERSION && Array.isArray(parsed.candidates)) return parsed;
    }
  } catch {
    // Corrupt or blocked storage: start from the sample candidates.
  }
  return createHiringSeed();
}

function getState(): HiringState {
  if (!state) state = load();
  return state;
}

function commit(next: HiringState) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: keep working in memory.
  }
  listeners.forEach((l) => l());
}

export function addCandidate(c: Omit<Candidate, "id" | "addedAt">): Candidate {
  const candidate: Candidate = { ...c, id: `u-${crypto.randomUUID().slice(0, 6)}`, addedAt: new Date().toISOString() };
  commit({ ...getState(), candidates: [candidate, ...getState().candidates] });
  return candidate;
}

export function removeCandidate(id: string) {
  commit({ ...getState(), candidates: getState().candidates.filter((c) => c.id !== id) });
}

export function resetHiring() {
  commit(createHiringSeed());
}

/** null during server render; the real state once the browser has loaded. */
export function useHiringState(): HiringState | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    getState,
    () => null,
  );
}
