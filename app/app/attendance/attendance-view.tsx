"use client";

import { Clock, Timer, TriangleAlert, CalendarCheck } from "lucide-react";
import { useState } from "react";
import { MonthCalendar } from "@/components/attendance/month-calendar";
import { Register } from "@/components/attendance/register";
import { TeamToday } from "@/components/attendance/team-today";
import { ClockCard } from "@/components/dashboard/clock-card";
import { useDemo, useMe, useNow } from "@/components/demo-provider";
import { PageHeader } from "@/components/shell/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Stat } from "@/components/ui/stat";
import { Tabs } from "@/components/ui/tabs";
import { formatDay, formatDuration, formatTime, toDay } from "@/lib/dates";
import { dayStatus, minutesFmt, workedMs } from "@/lib/logic";
import { dayStatusUi } from "@/lib/status-ui";

type Tab = "mine" | "team" | "register";

export function AttendanceView() {
  const state = useDemo();
  const { me, role } = useMe();
  const now = useNow();
  const [tab, setTab] = useState<Tab>("mine");
  const tabs: { id: Tab; label: string }[] = [{ id: "mine", label: "My attendance" }];
  if (role !== "employee") tabs.push({ id: "team", label: "Team today" }, { id: "register", label: "Monthly register" });
  const active: Tab = tabs.some((t) => t.id === tab) ? tab : "mine";

  const monthPrefix = toDay(now).slice(0, 7);
  const records = state.attendance.filter((a) => a.employeeId === me.id).sort((a, b) => b.date.localeCompare(a.date));
  const thisMonth = records.filter((r) => r.date.startsWith(monthPrefix));
  const late = thisMonth.filter((r) => dayStatus(state, me.id, r.date, now) === "late").length;
  const totalMs = thisMonth.reduce((s, r) => s + workedMs(r.clockIn, r.clockOut, now), 0);
  const avgIn = thisMonth.length
    ? Math.round(thisMonth.reduce((s, r) => s + new Date(r.clockIn).getHours() * 60 + new Date(r.clockIn).getMinutes(), 0) / thisMonth.length)
    : 0;

  return (
    <>
      <PageHeader title="Attendance" description={`Shift ${state.settings.shiftStart}–${state.settings.shiftEnd} · ${state.settings.graceMinutes} min grace`} />
      {tabs.length > 1 && <div data-tour="attendance"><Tabs tabs={tabs} value={active} onChange={setTab} /></div>}

      {active === "mine" && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <ClockCard />
            <Stat label="Hours this month" value={formatDuration(totalMs)} hint={`${thisMonth.length} days recorded`} icon={Timer} />
            <Stat label="Avg. clock-in" value={thisMonth.length ? minutesFmt(avgIn) : "—"} hint={`Shift starts ${state.settings.shiftStart}`} icon={Clock} />
            <Stat label="Late days" value={String(late)} hint="This month" icon={TriangleAlert} />
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-5">
            <Card className="lg:col-span-2">
              <CardHeader title="Calendar" />
              <CardBody><MonthCalendar employeeId={me.id} /></CardBody>
            </Card>
            <Card className="lg:col-span-3">
              <CardHeader title="Recent days" action={<CalendarCheck className="size-4 text-muted" />} />
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-subtle text-xs text-muted">
                    <tr>
                      <th className="px-5 py-2.5 font-medium">Day</th>
                      <th className="px-5 py-2.5 font-medium">In</th>
                      <th className="px-5 py-2.5 font-medium">Out</th>
                      <th className="hidden px-5 py-2.5 text-right font-medium sm:table-cell">Worked</th>
                      <th className="px-5 py-2.5 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border tabular-nums">
                    {records.slice(0, 8).map((r) => {
                      const st = dayStatusUi[dayStatus(state, me.id, r.date, now)];
                      return (
                        <tr key={r.id}>
                          <td className="px-5 py-3 font-medium">{formatDay(r.date, { weekday: "short", day: "2-digit", month: "short" })}</td>
                          <td className="px-5 py-3">{formatTime(r.clockIn)}</td>
                          <td className="px-5 py-3 text-muted">{r.clockOut ? formatTime(r.clockOut) : "Working"}</td>
                          <td className="hidden px-5 py-3 text-right sm:table-cell">{formatDuration(workedMs(r.clockIn, r.clockOut, now))}</td>
                          <td className="px-5 py-3"><Badge tone={st.tone} dot>{st.label}</Badge></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </>
      )}
      {active === "team" && <TeamToday />}
      {active === "register" && <Register />}
    </>
  );
}
