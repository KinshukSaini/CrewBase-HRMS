"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { placePopup, type Box, type TourStep } from "@/lib/tour";
import { cn } from "@/lib/utils";

const PADDING = 6;
/** If the highlighted thing hasn't appeared by now, show the step without a highlight. */
const GIVE_UP_MS = 4000;

type Layout = { stepId: string; target: Box | null; top: number; left: number };

function findTarget(names: string[]): HTMLElement | null {
  for (const name of names) {
    // The same name can exist twice (sidebar and mobile menu, or a page kept hidden by the router).
    const visible = [...document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`)].find((el) => el.getClientRects().length > 0);
    if (visible) return visible;
  }
  return null;
}

type Props = { step: TourStep; nextPath?: string; index: number; total: number; onBack: () => void; onNext: () => void; onClose: () => void };

/** Dims the page, highlights one area and explains it. A native <dialog> keeps focus inside and handles Esc. */
export function TourOverlay({ step, nextPath, index, total, onBack, onNext, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<Layout | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const ready = layout?.stepId === step.id;
  const last = index === total - 1;

  useEffect(() => {
    const el = dialogRef.current;
    if (el && !el.open) {
      el.showModal();
      // showModal focuses the first button (Skip); Enter should move the tour forward instead.
      el.querySelector<HTMLElement>("[data-tour-next]")?.focus();
    }
    return () => el?.close();
  }, []);

  useEffect(() => {
    if (pathname !== step.path) router.push(step.path);
  }, [pathname, step.path, router]);

  useEffect(() => {
    if (nextPath) router.prefetch(nextPath);
  }, [nextPath, router]);

  // Follows the target every frame, so the highlight stays put while the page loads, scrolls or resizes.
  useEffect(() => {
    if (pathname !== step.path) return;
    const startedAt = performance.now();
    let scrolled = false;
    let frame = 0;
    let previous = "";

    const tick = () => {
      frame = requestAnimationFrame(tick);
      const popup = popupRef.current;
      const el = findTarget(step.targets);
      if (!popup || (!el && step.targets.length > 0 && performance.now() - startedAt < GIVE_UP_MS)) return;
      if (el && !scrolled) {
        scrolled = true;
        el.scrollIntoView({ block: "center" });
      }
      const r = el?.getBoundingClientRect();
      const target = r ? { top: r.top - PADDING, left: r.left - PADDING, width: r.width + PADDING * 2, height: r.height + PADDING * 2 } : null;
      const spot = placePopup(target, { width: popup.offsetWidth, height: popup.offsetHeight }, { width: window.innerWidth, height: window.innerHeight });
      const next: Layout = { stepId: step.id, target, ...spot };
      const key = JSON.stringify(next);
      if (key === previous) return;
      previous = key;
      setLayout(next);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [pathname, step]);

  function go(move: () => void) {
    if (ready) move();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="tour-title"
      aria-describedby="tour-body"
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" && !last) go(onNext);
        if (e.key === "ArrowLeft" && index > 0) go(onBack);
      }}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden bg-transparent p-0 text-foreground backdrop:bg-transparent"
    >
      {ready && layout.target ? (
        <div key="spotlight" className="tour-spotlight absolute rounded-xl transition-all duration-150 ease-out motion-reduce:transition-none" style={layout.target} />
      ) : (
        <div key="dim" className="tour-dim absolute inset-0" />
      )}
      <div
        ref={popupRef}
        style={layout ? { top: layout.top, left: layout.left } : undefined}
        className={cn("absolute w-80 rounded-xl border border-border bg-surface p-5 shadow-lg transition-opacity duration-150 motion-reduce:transition-none", !ready && "opacity-0")}
      >
        <div aria-live="polite">
          <p className="text-xs font-medium text-muted tabular-nums">{index + 1} of {total}</p>
          <h2 id="tour-title" className="mt-1 text-base font-semibold">{step.title}</h2>
          <p id="tour-body" className="mt-1 text-sm text-muted">{step.body}</p>
        </div>
        <div className="mt-4 flex items-center gap-2">
          {!last && <Button variant="ghost" size="sm" onClick={onClose}>Skip</Button>}
          <div className="ml-auto flex gap-2">
            {index > 0 && <Button variant="secondary" size="sm" onClick={() => go(onBack)}>Back</Button>}
            <Button size="sm" data-tour-next="" onClick={() => go(onNext)}>{last ? "Done" : "Next"}</Button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
