"use client";

import { Check, Minus, Quote, X } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { isQuoted } from "@/lib/hiring-text";
import type { Candidate, RankedCandidate, Verdict } from "@/lib/hiring-types";
import { cn } from "@/lib/utils";

export const verdictUi: Record<Verdict, { label: string; tone: BadgeTone; bar: string }> = {
  strong: { label: "Strong match", tone: "success", bar: "bg-success" },
  possible: { label: "Possible", tone: "warning", bar: "bg-warning" },
  weak: { label: "Weak match", tone: "neutral", bar: "bg-muted" },
};

export function ShortlistCard({ rank, candidate, item, onOpen }: { rank: number; candidate: Candidate; item: RankedCandidate; onOpen: () => void }) {
  const ui = verdictUi[item.verdict];
  const verified = item.evidence ? isQuoted(candidate.text, item.evidence) : false;
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="flex items-start gap-3">
        <span className="mt-1 flex size-6 shrink-0 items-center justify-center rounded-full bg-subtle text-xs font-semibold tabular-nums">{rank}</span>
        <Avatar name={candidate.name} />
        <div className="min-w-0 flex-1">
          <p className="font-medium">{candidate.name}</p>
          <p className="truncate text-xs text-muted">
            {candidate.profile.headline} · {candidate.profile.yearsExperience} yrs
          </p>
        </div>
        <div className="text-right">
          <p className="text-xl leading-6 font-semibold tabular-nums">{item.score}</p>
          <Badge tone={ui.tone}>{ui.label}</Badge>
        </div>
      </div>

      <div className="mt-3 h-1.5 rounded-full bg-subtle" role="img" aria-label={`Match score ${item.score} out of 100`}>
        <div className={cn("h-1.5 rounded-full transition-all duration-150", ui.bar)} style={{ width: `${item.score}%` }} />
      </div>

      {item.matched.length + item.partial.length + item.missing.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {item.matched.map((m) => (
            <span key={`m-${m}`} className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-xs text-success">
              <Check className="size-3" /> {m}
            </span>
          ))}
          {item.partial.map((m) => (
            <span key={`p-${m}`} className="inline-flex items-center gap-1 rounded-full bg-warning-soft px-2 py-0.5 text-xs text-warning">
              <Minus className="size-3" /> {m} (partly)
            </span>
          ))}
          {item.missing.map((m) => (
            <span key={`x-${m}`} className="inline-flex items-center gap-1 rounded-full bg-danger-soft px-2 py-0.5 text-xs text-danger">
              <X className="size-3" /> {m}
            </span>
          ))}
        </div>
      )}

      {item.evidence && (
        <p className="mt-3 flex gap-2 text-xs text-muted">
          <Quote className="mt-0.5 size-3.5 shrink-0" />
          <span>
            <span className="italic">“{item.evidence}”</span>{" "}
            <span className={verified ? "text-success" : "text-warning"}>{verified ? "· found in resume" : "· paraphrased, check the resume"}</span>
          </span>
        </p>
      )}

      <div className="mt-3">
        <Button size="sm" variant="secondary" onClick={onOpen}>View resume</Button>
      </div>
    </div>
  );
}
