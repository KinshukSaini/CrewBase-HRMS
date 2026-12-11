"use client";

import { useDemo, useNow } from "@/components/demo-provider";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { formatDay, toDay } from "@/lib/dates";
import { activeEmployees, dayStatus, lastWorkdays } from "@/lib/logic";

export function AttendanceTrend() {
  const state = useDemo();
  const now = useNow();
  const team = activeEmployees(state);
  const days = lastWorkdays(state, toDay(now), 10);
  const data = days.map((d) => {
    const present = team.filter((e) => ["present", "late", "remote"].includes(dayStatus(state, e.id, d, now))).length;
    return { d, pct: team.length ? Math.round((present / team.length) * 100) : 0 };
  });
  const avg = Math.round(data.reduce((s, x) => s + x.pct, 0) / (data.length || 1));

  return (
    <Card>
      <CardHeader title="Attendance" description={`Share of team in, last 10 working days · avg ${avg}%`} />
      <CardBody>
        <div className="flex h-44 items-end gap-2">
          {data.map((x, i) => (
            <div key={x.d} className="group flex flex-1 flex-col items-center gap-2">
              <span className="text-xs text-muted tabular-nums">{x.pct}%</span>
              <div className="flex h-28 w-full items-end rounded-md bg-subtle">
                <div
                  className={i === data.length - 1 ? "w-full rounded-md bg-primary" : "w-full rounded-md bg-primary/40 transition-colors duration-150 group-hover:bg-primary/70"}
                  style={{ height: `${x.pct}%` }}
                  title={`${formatDay(x.d, { weekday: "short", day: "numeric", month: "short" })}: ${x.pct}%`}
                />
              </div>
              <span className="text-xs text-muted">{i === data.length - 1 ? "Today" : formatDay(x.d, { weekday: "short" })}</span>
            </div>
          ))}
        </div>
      </CardBody>
    </Card>
  );
}
