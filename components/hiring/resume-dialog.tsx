"use client";

import { Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import type { Candidate } from "@/lib/hiring-types";

export function ResumeDialog({ candidate, onClose, onRemove }: { candidate: Candidate | null; onClose: () => void; onRemove: (id: string) => void }) {
  return (
    <Dialog
      open={Boolean(candidate)}
      onClose={onClose}
      title={candidate?.name ?? ""}
      description={candidate ? `${candidate.profile.headline} · ${candidate.profile.yearsExperience} years` : undefined}
      footer={
        candidate && (
          <>
            <Button variant="ghost" onClick={() => { onRemove(candidate.id); onClose(); }}>
              <Trash2 className="size-4" /> Remove
            </Button>
            <Button variant="secondary" onClick={onClose}>Close</Button>
          </>
        )
      }
    >
      {candidate && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {candidate.profile.skills.map((s) => <Badge key={s} tone="primary">{s}</Badge>)}
          </div>
          <pre className="font-sans text-sm leading-6 whitespace-pre-wrap">{candidate.text}</pre>
        </div>
      )}
    </Dialog>
  );
}
