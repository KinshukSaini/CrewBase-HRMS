"use client";

import { Lock, Plus } from "lucide-react";
import { useState } from "react";
import { useMe } from "@/components/demo-provider";
import { AddResumeDialog } from "@/components/hiring/add-resume-dialog";
import { CandidatePool, type Scores } from "@/components/hiring/candidate-pool";
import { ChatPanel } from "@/components/hiring/chat-panel";
import { ResumeDialog } from "@/components/hiring/resume-dialog";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs } from "@/components/ui/tabs";
import { removeCandidate, useHiringState } from "@/lib/hiring-store";
import type { RankedCandidate } from "@/lib/hiring-types";
import { cn } from "@/lib/utils";

type Tab = "chat" | "pool";

export function HiringView() {
  const { role } = useMe();
  const hiring = useHiringState();
  const [tab, setTab] = useState<Tab>("chat");
  const [scores, setScores] = useState<Scores>({});
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  if (role === "employee") {
    return <Card><EmptyState icon={Lock} title="Hiring is for managers and admins" description="Switch to the Admin or Manager view in the sidebar to see this page." /></Card>;
  }
  if (!hiring) return <Skeleton className="h-96" />;

  const { candidates } = hiring;
  const open = candidates.find((c) => c.id === openId) ?? null;
  const onRanked = (ranked: RankedCandidate[]) =>
    setScores(Object.fromEntries(ranked.map((r) => [r.id, { score: r.score, verdict: r.verdict }])));

  return (
    <>
      <PageHeader
        title="Hiring"
        description="Screen resumes by chatting with an AI assistant. It shows its evidence; you make the call."
        action={<Button onClick={() => setAdding(true)}><Plus className="size-4" /> Add resume</Button>}
      />
      <div className="lg:hidden">
        <Tabs tabs={[{ id: "chat" as Tab, label: "Assistant" }, { id: "pool" as Tab, label: `Candidates (${candidates.length})` }]} value={tab} onChange={setTab} />
      </div>
      <div className="grid gap-4 lg:grid-cols-5">
        <div className={cn("lg:col-span-3", tab !== "chat" && "hidden lg:block")}>
          <ChatPanel candidates={candidates} onRanked={onRanked} onOpen={setOpenId} />
        </div>
        <div className={cn("lg:col-span-2", tab !== "pool" && "hidden lg:block")}>
          <CandidatePool candidates={candidates} scores={scores} onOpen={setOpenId} />
        </div>
      </div>
      <AddResumeDialog open={adding} onClose={() => setAdding(false)} />
      <ResumeDialog candidate={open} onClose={() => setOpenId(null)} onRemove={removeCandidate} />
    </>
  );
}
