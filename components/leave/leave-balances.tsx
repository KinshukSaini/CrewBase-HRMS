"use client";

import { useDemo } from "@/components/demo-provider";
import { Card } from "@/components/ui/card";
import { leaveBalance } from "@/lib/logic";

export function LeaveBalances({ employeeId }: { employeeId: string }) {
  const state = useDemo();
  return (
    <div data-tour="leave-balances" className="grid gap-4 sm:grid-cols-3">
      {state.leaveTypes.map((t) => {
        const b = leaveBalance(state, employeeId, t.id);
        const pct = b.quota ? Math.max(0, (b.available / b.quota) * 100) : 0;
        return (
          <Card key={t.id} className="p-5">
            <p className="text-muted">{t.name}</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums">
              {b.available}
              <span className="text-base font-normal text-muted"> / {b.quota} left</span>
            </p>
            <div className="mt-4 h-2 rounded-full bg-subtle">
              <div className="h-2 rounded-full bg-primary transition-all duration-150" style={{ width: `${pct}%` }} />
            </div>
            <p className="mt-2 text-xs text-muted">
              {b.used} used{b.pending ? ` · ${b.pending} pending` : ""}
            </p>
          </Card>
        );
      })}
    </div>
  );
}
