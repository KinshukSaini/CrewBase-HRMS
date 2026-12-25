"use client";

import { CalendarCheck, CalendarDays, Inbox, Plus } from "lucide-react";
import { useState } from "react";
import { useDemo, useMe, useNow } from "@/components/demo-provider";
import { ApplyLeaveDialog } from "@/components/leave/apply-leave";
import { LeaveBalances } from "@/components/leave/leave-balances";
import { LeaveRow } from "@/components/leave/leave-row";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Tabs } from "@/components/ui/tabs";
import { addDays, toDay } from "@/lib/dates";
import { canApproveFor, employeeById, pendingApprovals } from "@/lib/logic";

type Tab = "mine" | "approvals" | "team";

export function LeaveView() {
  const state = useDemo();
  const { me, role } = useMe();
  const now = useNow();
  const pending = pendingApprovals(state);
  const [tab, setTab] = useState<Tab>(pending.length && role !== "employee" ? "approvals" : "mine");
  const [applying, setApplying] = useState(false);
  const today = toDay(now);

  const mine = state.leaves.filter((l) => l.employeeId === me.id).sort((a, b) => b.from.localeCompare(a.from));
  const team = state.leaves
    .filter((l) => {
      const emp = employeeById(state, l.employeeId);
      return emp && canApproveFor(state, role, me.id, emp) && l.status !== "pending" && l.to >= addDays(today, -30);
    })
    .sort((a, b) => b.from.localeCompare(a.from));

  const tabs: { id: Tab; label: string; count?: number }[] = [{ id: "mine", label: "My leave" }];
  if (role !== "employee") tabs.push({ id: "approvals", label: "Approvals", count: pending.length }, { id: "team", label: "Team history" });

  const active: Tab = tabs.some((t) => t.id === tab) ? tab : "mine";

  return (
    <>
      <PageHeader
        title="Leave"
        description="Balances, requests and approvals."
        action={<Button onClick={() => setApplying(true)}><Plus className="size-4" /> Apply for leave</Button>}
      />
      {tabs.length > 1 && <div data-tour="leave"><Tabs tabs={tabs} value={active} onChange={setTab} /></div>}

      {active === "mine" && (
        <>
          <LeaveBalances employeeId={me.id} />
          <Card className="mt-4">
            <CardHeader title="My requests" />
            {mine.length === 0 ? (
              <EmptyState icon={CalendarDays} title="No leave taken yet" description="Planning time off? Apply and your manager gets notified."
                action={<Button size="sm" onClick={() => setApplying(true)}>Apply for leave</Button>} />
            ) : (
              <ul className="divide-y divide-border border-t border-border">
                {mine.map((l) => <LeaveRow key={l.id} leave={l} mode="mine" />)}
              </ul>
            )}
          </Card>
        </>
      )}

      {active === "approvals" && (
        <Card>
          <CardHeader title="Waiting for your decision" description={role === "admin" ? "Requests from everyone in the company" : "Requests from your direct reports"} />
          {pending.length === 0 ? (
            <EmptyState icon={Inbox} title="All caught up" description="New leave requests will appear here." />
          ) : (
            <ul className="divide-y divide-border border-t border-border">
              {pending.map((l) => <LeaveRow key={l.id} leave={l} mode="approve" />)}
            </ul>
          )}
        </Card>
      )}

      {active === "team" && (
        <Card>
          <CardHeader title="Recent decisions" description="Last 30 days and upcoming" />
          {team.length === 0 ? (
            <EmptyState icon={CalendarCheck} title="Nothing yet" description="Approved and rejected requests show up here." />
          ) : (
            <ul className="divide-y divide-border border-t border-border">
              {team.map((l) => <LeaveRow key={l.id} leave={l} mode="view" />)}
            </ul>
          )}
        </Card>
      )}
      <ApplyLeaveDialog open={applying} onClose={() => setApplying(false)} />
    </>
  );
}
