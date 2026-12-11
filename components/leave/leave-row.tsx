"use client";

import { Check, X } from "lucide-react";
import Link from "next/link";
import { useDemo } from "@/components/demo-provider";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { cancelLeave, decideLeave } from "@/lib/actions";
import { formatDay } from "@/lib/dates";
import { employeeById, leaveBalance } from "@/lib/logic";
import { leaveStatusUi } from "@/lib/status-ui";
import type { LeaveRequest } from "@/lib/types";

export function dateRange(l: LeaveRequest) {
  return l.from === l.to ? formatDay(l.from, { weekday: "short", day: "2-digit", month: "short" }) : `${formatDay(l.from)} – ${formatDay(l.to)}`;
}

export function LeaveRow({ leave, mode }: { leave: LeaveRequest; mode: "approve" | "mine" | "view" }) {
  const state = useDemo();
  const toast = useToast();
  const emp = employeeById(state, leave.employeeId);
  const type = state.leaveTypes.find((t) => t.id === leave.typeId);
  const bal = leaveBalance(state, leave.employeeId, leave.typeId);
  const days = leave.halfDay ? "Half day" : `${leave.days} ${leave.days === 1 ? "day" : "days"}`;
  const ui = leaveStatusUi[leave.status];

  function decide(status: "approved" | "rejected") {
    decideLeave(leave.id, status);
    toast(`${emp?.name}'s leave ${status}`);
  }

  return (
    <li className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {mode !== "mine" && emp && (
          <Link href={`/app/people/${emp.id}`}><Avatar name={emp.name} /></Link>
        )}
        <div className="min-w-0">
          <p className="font-medium">
            {mode === "mine" ? type?.name : emp?.name}
            {mode !== "mine" && <span className="font-normal text-muted"> · {type?.name}</span>}
          </p>
          <p className="truncate text-muted">{dateRange(leave)} · {days} · “{leave.reason}”</p>
          {mode === "approve" && <p className="mt-0.5 text-xs text-muted">{type?.name} left after this: {bal.available} of {bal.quota} days</p>}
        </div>
      </div>
      {mode === "approve" && leave.status === "pending" ? (
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => decide("rejected")}><X className="size-3.5" /> Reject</Button>
          <Button size="sm" onClick={() => decide("approved")}><Check className="size-3.5" /> Approve</Button>
        </div>
      ) : (
        <div className="flex items-center gap-2 self-start sm:self-auto">
          {mode === "mine" && leave.status === "pending" && (
            <Button size="sm" variant="ghost" onClick={() => { cancelLeave(leave.id); toast("Leave request cancelled"); }}>Cancel</Button>
          )}
          <Badge tone={ui.tone}>{ui.label}</Badge>
        </div>
      )}
    </li>
  );
}
