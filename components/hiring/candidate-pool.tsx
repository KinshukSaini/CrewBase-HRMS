"use client";

import { Users } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import type { Candidate, Verdict } from "@/lib/hiring-types";
import { verdictUi } from "./shortlist-card";

export type Scores = Record<string, { score: number; verdict: Verdict }>;

export function CandidatePool({ candidates, scores, onOpen }: { candidates: Candidate[]; scores: Scores; onOpen: (id: string) => void }) {
  const hasScores = Object.keys(scores).length > 0;
  const sorted = hasScores ? [...candidates].sort((a, b) => (scores[b.id]?.score ?? -1) - (scores[a.id]?.score ?? -1)) : candidates;
  return (
    <Card>
      <CardHeader title="Candidates" description={hasScores ? "Sorted by the latest ranking" : `${candidates.length} resumes in this pool`} />
      {candidates.length === 0 ? (
        <EmptyState icon={Users} title="No resumes yet" description="Add a resume and the assistant can start screening." />
      ) : (
        <ul className="max-h-160 divide-y divide-border overflow-y-auto border-t border-border">
          {sorted.map((c) => {
            const s = scores[c.id];
            return (
              <li key={c.id}>
                <button onClick={() => onOpen(c.id)} className="flex w-full items-center gap-3 px-5 py-3 text-left transition-colors duration-150 hover:bg-subtle">
                  <Avatar name={c.name} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{c.name}</span>
                    <span className="block truncate text-xs text-muted">
                      {c.profile.headline} · {c.profile.yearsExperience} yrs
                    </span>
                  </span>
                  {s && <Badge tone={verdictUi[s.verdict].tone}>{s.score}</Badge>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
