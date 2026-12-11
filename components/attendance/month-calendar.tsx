"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { useDemo, useNow } from "@/components/demo-provider";
import { formatTime, monthDays, parseDay, toDay } from "@/lib/dates";
import { dayStatus, isHoliday, recordOn } from "@/lib/logic";
import { dayStatusUi } from "@/lib/status-ui";
import type { DayStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const LEGEND: DayStatus[] = ["present", "late", "remote", "on_leave", "absent", "holiday"];

/** One employee's month at a glance. */
export function MonthCalendar({ employeeId }: { employeeId: string }) {
  const state = useDemo();
  const now = useNow();
  const [cursor, setCursor] = useState(() => ({ y: now.getFullYear(), m: now.getMonth() }));
  const days = monthDays(cursor.y, cursor.m);
  const lead = (parseDay(days[0]).getDay() + 6) % 7; // Monday-first grid
  const label = new Date(cursor.y, cursor.m, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  const move = (delta: number) => setCursor(({ y, m }) => ({ y: m + delta < 0 ? y - 1 : m + delta > 11 ? y + 1 : y, m: (m + delta + 12) % 12 }));
  const today = toDay(now);

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="font-medium">{label}</p>
        <div className="flex gap-1">
          <button onClick={() => move(-1)} className="rounded-lg p-1.5 text-muted hover:bg-subtle" aria-label="Previous month"><ChevronLeft className="size-4" /></button>
          <button onClick={() => move(1)} className="rounded-lg p-1.5 text-muted hover:bg-subtle" aria-label="Next month"><ChevronRight className="size-4" /></button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={i} className="pb-1">{d}</span>)}
        {Array.from({ length: lead }, (_, i) => <span key={`x${i}`} />)}
        {days.map((day) => {
          const st = dayStatus(state, employeeId, day, now);
          const rec = recordOn(state, employeeId, day);
          const title = `${day} · ${isHoliday(day, state.holidays)?.name ?? dayStatusUi[st].label}${rec ? ` · in ${formatTime(rec.clockIn)}` : ""}`;
          const filled = ["present", "late", "remote", "on_leave", "absent"].includes(st);
          return (
            <span
              key={day}
              title={title}
              className={cn(
                "flex aspect-square items-center justify-center rounded-md tabular-nums",
                filled ? cn(dayStatusUi[st].cell, "text-primary-foreground") : dayStatusUi[st].cell,
                day === today && "ring-2 ring-foreground ring-offset-1 ring-offset-surface",
              )}
            >
              {parseDay(day).getDate()}
            </span>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
        {LEGEND.map((s) => (
          <span key={s} className="flex items-center gap-1.5 text-xs text-muted">
            <span className={cn("size-2.5 rounded-sm", dayStatusUi[s].cell)} /> {dayStatusUi[s].label}
          </span>
        ))}
      </div>
    </div>
  );
}
