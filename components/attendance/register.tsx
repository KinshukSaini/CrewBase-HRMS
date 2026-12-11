"use client";

import { ChevronLeft, ChevronRight, Download } from "lucide-react";
import { useState } from "react";
import { useDemo, useNow } from "@/components/demo-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { downloadCsv } from "@/lib/csv";
import { monthDays, parseDay } from "@/lib/dates";
import { dayStatus, myTeam } from "@/lib/logic";
import { dayStatusUi } from "@/lib/status-ui";
import type { DayStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const CODE: Record<DayStatus, string> = { present: "P", late: "L", remote: "R", on_leave: "LV", absent: "A", not_in: "", weekend: "WO", holiday: "H", upcoming: "" };

/** The month view HR sends to the CA for payroll. */
export function Register() {
  const state = useDemo();
  const now = useNow();
  const toast = useToast();
  const [cursor, setCursor] = useState(() => ({ y: now.getFullYear(), m: now.getMonth() }));
  const days = monthDays(cursor.y, cursor.m);
  const team = myTeam(state);
  const label = new Date(cursor.y, cursor.m, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  const move = (d: number) => setCursor(({ y, m }) => ({ y: m + d < 0 ? y - 1 : m + d > 11 ? y + 1 : y, m: (m + d + 12) % 12 }));

  const grid = team.map((e) => {
    const sts = days.map((d) => dayStatus(state, e.id, d, now));
    const worked = sts.filter((s) => s === "present" || s === "late" || s === "remote").length;
    return { e, sts, worked, leave: sts.filter((s) => s === "on_leave").length, absent: sts.filter((s) => s === "absent").length, late: sts.filter((s) => s === "late").length };
  });

  function exportCsv() {
    downloadCsv(`attendance-${cursor.y}-${String(cursor.m + 1).padStart(2, "0")}.csv`, [
      ["Code", "Name", ...days.map((d) => String(parseDay(d).getDate())), "Worked", "Late", "Leave", "Absent (LOP)"],
      ...grid.map((r) => [r.e.code, r.e.name, ...r.sts.map((s) => CODE[s]), r.worked, r.late, r.leave, r.absent]),
    ]);
    toast(`${label} register exported`);
  }

  return (
    <Card>
      <div className="flex flex-wrap items-center gap-3 border-b border-border p-4">
        <div className="flex items-center gap-1">
          <button onClick={() => move(-1)} className="rounded-lg p-1.5 text-muted hover:bg-subtle" aria-label="Previous month"><ChevronLeft className="size-4" /></button>
          <p className="w-36 text-center font-medium">{label}</p>
          <button onClick={() => move(1)} className="rounded-lg p-1.5 text-muted hover:bg-subtle" aria-label="Next month"><ChevronRight className="size-4" /></button>
        </div>
        <div className="flex flex-1 flex-wrap gap-x-3 gap-y-1">
          {(["present", "late", "remote", "on_leave", "absent", "holiday"] as DayStatus[]).map((s) => (
            <span key={s} className="flex items-center gap-1.5 text-xs text-muted"><span className={cn("size-2.5 rounded-sm", dayStatusUi[s].cell)} /> {dayStatusUi[s].label}</span>
          ))}
        </div>
        <Button variant="secondary" size="sm" onClick={exportCsv}><Download className="size-3.5" /> Export for payroll</Button>
      </div>
      <div className="overflow-x-auto">
        <table className="text-xs">
          <thead className="text-muted">
            <tr>
              <th className="sticky left-0 z-10 bg-surface px-4 py-2 text-left font-medium">Employee</th>
              {days.map((d) => (
                <th key={d} className="px-0.5 py-2 text-center font-medium tabular-nums">{parseDay(d).getDate()}</th>
              ))}
              <th className="px-3 py-2 text-right font-medium">Worked</th>
              <th className="px-3 py-2 text-right font-medium">Leave</th>
              <th className="px-3 py-2 text-right font-medium">Absent</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {grid.map(({ e, sts, worked, leave, absent }) => (
              <tr key={e.id} className="border-t border-border">
                <td className="sticky left-0 z-10 bg-surface px-4 py-2 font-medium whitespace-nowrap">{e.name}</td>
                {sts.map((s, i) => (
                  <td key={i} className="px-0.5 py-2">
                    <span title={`${days[i]} · ${dayStatusUi[s].label}`} className={cn("mx-auto block size-4 rounded-sm", dayStatusUi[s].cell)} />
                  </td>
                ))}
                <td className="px-3 py-2 text-right">{worked}</td>
                <td className="px-3 py-2 text-right">{leave}</td>
                <td className={cn("px-3 py-2 text-right", absent > 0 && "font-semibold text-danger")}>{absent}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
