"use client";

// In-browser data store for the demo (localStorage). Swap for a real API later:
// screens only use useDemo() and the functions in lib/actions.ts.
import { useSyncExternalStore } from "react";
import { createSeed, DEMO_VERSION } from "./seed";
import type { DemoState } from "./types";

const KEY = "crewbase-demo";
let state: DemoState | null = null;
const listeners = new Set<() => void>();

function load(): DemoState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState;
      if (parsed.version === DEMO_VERSION) return parsed;
    }
  } catch {
    // Corrupt or unavailable storage: fall back to fresh demo data.
  }
  return createSeed(new Date());
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked: keep working in memory.
  }
}

export function getState(): DemoState {
  if (!state) state = load();
  return state;
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function update(updater: (s: DemoState) => DemoState) {
  state = updater(getState());
  persist();
  listeners.forEach((l) => l());
}

export function resetDemo() {
  state = createSeed(new Date());
  persist();
  listeners.forEach((l) => l());
}

/** null during server render; the real state once the browser has loaded. */
export function useDemoState(): DemoState | null {
  return useSyncExternalStore(subscribe, getState, () => null);
}
