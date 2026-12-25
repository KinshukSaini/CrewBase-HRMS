"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { useMe } from "@/components/demo-provider";
import { tourSteps } from "@/lib/tour";
import { TourOverlay } from "./tour-overlay";

const SEEN_KEY = "crewbase-tour-seen";
const TourContext = createContext<() => void>(() => {});

function markSeen() {
  try {
    localStorage.setItem(SEEN_KEY, "1");
  } catch {
    // Storage blocked: the tour may start again next time.
  }
}

function wasSeen() {
  try {
    return localStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return true;
  }
}

/** Runs the product tour. It starts by itself once, for a new demo visitor on the home page. */
export function TourProvider({ children }: { children: ReactNode }) {
  const { user, isDemo } = useAuth();
  const { role } = useMe();
  const pathname = usePathname();
  const [index, setIndex] = useState<number | null>(null);
  const inDemo = isDemo && !user;
  const steps = useMemo(() => tourSteps(role, inDemo), [role, inDemo]);

  const start = useCallback(() => {
    markSeen();
    setIndex(0);
  }, []);

  useEffect(() => {
    if (!inDemo || pathname !== "/app" || wasSeen()) return;
    const t = setTimeout(start, 600);
    return () => clearTimeout(t);
  }, [inDemo, pathname, start]);

  return (
    <TourContext.Provider value={start}>
      {children}
      {index !== null && (
        <TourOverlay
          step={steps[index]}
          nextPath={steps[index + 1]?.path}
          index={index}
          total={steps.length}
          onBack={() => setIndex(Math.max(0, index - 1))}
          onNext={() => setIndex(index + 1 < steps.length ? index + 1 : null)}
          onClose={() => setIndex(null)}
        />
      )}
    </TourContext.Provider>
  );
}

/** Returns a function that starts the tour from the first step. */
export function useStartTour() {
  return useContext(TourContext);
}
