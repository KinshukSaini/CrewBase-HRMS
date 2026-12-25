"use client";

import { Building2, House, LogIn, LogOut } from "lucide-react";
import { useState } from "react";
import { useDemo, useMe, useNow } from "@/components/demo-provider";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { clockIn, clockOut } from "@/lib/actions";
import { formatDuration, formatTime, toDay } from "@/lib/dates";
import { isLate, isWorkday, leaveOn, recordOn, workedMs } from "@/lib/logic";
import type { WorkMode } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ClockCard() {
  const state = useDemo();
  const { me } = useMe();
  const now = useNow(1000);
  const toast = useToast();
  const [mode, setMode] = useState<WorkMode>(me.location === "Remote" ? "remote" : "office");
  const today = toDay(now);
  const rec = recordOn(state, me.id, today);
  const onLeave = leaveOn(state, me.id, today);
  const workday = isWorkday(today, state.settings, state.holidays);

  function onClockIn() {
    const res = clockIn(me.id, mode);
    if (!res.ok) return toast(res.error, "error");
    const late = isLate(new Date().toISOString(), state.settings);
    toast(late ? "Clocked in · marked late" : "Clocked in · have a good day");
  }

  function onClockOut() {
    const res = clockOut(me.id);
    toast(res.ok ? "Clocked out · see you tomorrow" : res.error, res.ok ? "success" : "error");
  }

  const clock = now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });

  return (
    <div data-tour="clock" className="flex flex-col justify-between rounded-xl bg-primary p-5 text-primary-foreground shadow-xs">
      <div>
        <div className="flex items-center justify-between">
          <p className="text-primary-foreground/80">{rec ? (rec.clockOut ? "Day complete" : "Working") : "Today"}</p>
          <span className="text-xs text-primary-foreground/70 tabular-nums">{clock}</span>
        </div>
        <p className="mt-1 text-3xl font-semibold tabular-nums">
          {rec ? formatDuration(workedMs(rec.clockIn, rec.clockOut, now)) : "0h 00m"}
        </p>
        <p className="mt-1 text-primary-foreground/80">
          {rec
            ? `In at ${formatTime(rec.clockIn)}${rec.clockOut ? ` · out at ${formatTime(rec.clockOut)}` : ` · ${rec.mode === "remote" ? "remote" : "office"}`}`
            : onLeave ? "You're on leave today. Enjoy." : !workday ? "Not a working day" : `Shift ${state.settings.shiftStart}–${state.settings.shiftEnd}`}
        </p>
      </div>

      {!rec && !onLeave && (
        <div className="mt-4 grid grid-cols-2 gap-1 rounded-lg bg-primary-foreground/10 p-1 text-xs font-medium">
          {(["office", "remote"] as const).map((m) => (
            <button key={m} onClick={() => setMode(m)} className={cn("flex items-center justify-center gap-1.5 rounded-md py-1.5 transition-colors duration-150", mode === m ? "bg-surface text-foreground" : "text-primary-foreground/80")}>
              {m === "office" ? <Building2 className="size-3.5" /> : <House className="size-3.5" />}
              {m === "office" ? "Office" : "Remote"}
            </button>
          ))}
        </div>
      )}

      {!onLeave && (!rec || !rec.clockOut) && (
        <Button variant="secondary" className="mt-3 w-full border-transparent" onClick={rec ? onClockOut : onClockIn}>
          {rec ? <LogOut className="size-4" /> : <LogIn className="size-4" />}
          {rec ? "Clock out" : "Clock in"}
        </Button>
      )}
    </div>
  );
}
