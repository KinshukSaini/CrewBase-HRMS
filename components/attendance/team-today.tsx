"use client";

import Link from "next/link";
import { useDemo, useNow } from "@/components/demo-provider";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { formatDuration, formatTime, toDay } from "@/lib/dates";
import { dayStatus, myTeam, recordOn, workedMs } from "@/lib/logic";
import { dayStatusUi } from "@/lib/status-ui";
import type { DayStatus } from "@/lib/types";

const ORDER: DayStatus[] = ["absent", "not_in", "late", "on_leave", "remote", "present"];

export function TeamToday() {
  const state = useDemo();
  const now = useNow();
  const today = toDay(now);
  const rows = myTeam(state)
    .map((e) => ({ e, st: dayStatus(state, e.id, today, now), rec: recordOn(state, e.id, today) }))
    .sort((a, b) => ORDER.indexOf(a.st) - ORDER.indexOf(b.st));

  const counts = ORDER.map((s) => ({ s, n: rows.filter((r) => r.st === s).length })).filter((c) => c.n);

  return (
    <Card>
      <CardHeader title="Team today" description={`${rows.filter((r) => r.rec).length} of ${rows.length} clocked in`} />
      <div className="flex flex-wrap gap-2 px-5 pb-4">
        {counts.map(({ s, n }) => <Badge key={s} tone={dayStatusUi[s].tone} dot>{n} {dayStatusUi[s].label.toLowerCase()}</Badge>)}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-subtle text-xs text-muted">
            <tr>
              <th className="px-5 py-2.5 font-medium">Employee</th>
              <th className="px-5 py-2.5 font-medium">Status</th>
              <th className="px-5 py-2.5 font-medium">In</th>
              <th className="hidden px-5 py-2.5 font-medium sm:table-cell">Out</th>
              <th className="hidden px-5 py-2.5 text-right font-medium sm:table-cell">Worked</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border tabular-nums">
            {rows.map(({ e, st, rec }) => (
              <tr key={e.id} className="hover:bg-subtle/60">
                <td className="px-5 py-3">
                  <Link href={`/app/people/${e.id}`} className="flex items-center gap-3">
                    <Avatar name={e.name} size="sm" />
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{e.name}</span>
                      <span className="block truncate text-xs text-muted">{e.department}</span>
                    </span>
                  </Link>
                </td>
                <td className="px-5 py-3"><Badge tone={dayStatusUi[st].tone} dot>{dayStatusUi[st].label}</Badge></td>
                <td className="px-5 py-3">{rec ? formatTime(rec.clockIn) : "—"}</td>
                <td className="hidden px-5 py-3 text-muted sm:table-cell">{rec?.clockOut ? formatTime(rec.clockOut) : rec ? "Working" : "—"}</td>
                <td className="hidden px-5 py-3 text-right sm:table-cell">{rec ? formatDuration(workedMs(rec.clockIn, rec.clockOut, now)) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
