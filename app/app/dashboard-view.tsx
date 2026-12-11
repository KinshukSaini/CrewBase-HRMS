"use client";

import { CalendarPlus, Clock, Plane, Users } from "lucide-react";
import { useState } from "react";
import { ApprovalsCard } from "@/components/dashboard/approvals-card";
import { AttendanceTrend } from "@/components/dashboard/attendance-trend";
import { ClockCard } from "@/components/dashboard/clock-card";
import { Celebrations, UpcomingHolidays, WhosOut } from "@/components/dashboard/side-cards";
import { useDemo, useMe, useNow } from "@/components/demo-provider";
import { ApplyLeaveDialog } from "@/components/leave/apply-leave";
import { LeaveBalances } from "@/components/leave/leave-balances";
import { LeaveRow } from "@/components/leave/leave-row";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Stat } from "@/components/ui/stat";
import { formatLongDate, greeting, toDay } from "@/lib/dates";
import { activeEmployees, dayStatus, myTeam } from "@/lib/logic";

export function DashboardView() {
  const state = useDemo();
  const { me, role } = useMe();
  const now = useNow();
  const [applying, setApplying] = useState(false);
  const today = toDay(now);

  const people = role === "admin" ? activeEmployees(state) : myTeam(state);
  const statuses = people.map((e) => dayStatus(state, e.id, today, now));
  const inCount = statuses.filter((s) => ["present", "late", "remote"].includes(s)).length;
  const lateCount = statuses.filter((s) => s === "late").length;
  const leaveCount = statuses.filter((s) => s === "on_leave").length;
  const absentCount = statuses.filter((s) => s === "absent").length;
  const joinedThisMonth = state.employees.filter((e) => e.joinDate.startsWith(today.slice(0, 7))).length;
  const myUpcoming = state.leaves.filter((l) => l.employeeId === me.id && l.to >= today && ["pending", "approved"].includes(l.status));

  return (
    <>
      <PageHeader
        title={`${greeting(now)}, ${me.name.split(" ")[0]}`}
        description={`${formatLongDate(now)} · ${state.settings.companyName}`}
        action={<Button onClick={() => setApplying(true)}><CalendarPlus className="size-4" /> Apply for leave</Button>}
      />

      {role === "employee" ? (
        <>
          <div className="grid gap-4 lg:grid-cols-4">
            <ClockCard />
            <div className="lg:col-span-3"><LeaveBalances employeeId={me.id} /></div>
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader title="My upcoming leave" />
              {myUpcoming.length === 0 ? <p className="px-5 pb-5 text-muted">No upcoming leave. Time for a break?</p> : (
                <ul className="divide-y divide-border border-t border-border">{myUpcoming.map((l) => <LeaveRow key={l.id} leave={l} mode="mine" />)}</ul>
              )}
            </Card>
            <div className="space-y-4"><UpcomingHolidays /><Celebrations /></div>
          </div>
        </>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <ClockCard />
            <Stat label={role === "admin" ? "Headcount" : "My team"} value={String(people.length)} hint={role === "admin" ? `${joinedThisMonth ? `+${joinedThisMonth}` : "No"} new joiners this month` : "Direct reports"} icon={Users} />
            <Stat label="In today" value={`${inCount}/${people.length}`} hint={lateCount ? `${lateCount} late ${lateCount === 1 ? "arrival" : "arrivals"}` : "No late arrivals"} icon={Clock} />
            <Stat label="Out today" value={String(leaveCount + absentCount)} hint={`${leaveCount} on leave, ${absentCount} absent`} icon={Plane} />
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <ApprovalsCard />
              <AttendanceTrend />
            </div>
            <div className="space-y-4">
              <WhosOut />
              <Celebrations />
              <UpcomingHolidays />
            </div>
          </div>
        </>
      )}
      <ApplyLeaveDialog open={applying} onClose={() => setApplying(false)} />
    </>
  );
}
