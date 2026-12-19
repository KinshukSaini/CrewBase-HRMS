"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { ToastProvider } from "@/components/ui/toast";
import { Skeleton } from "@/components/ui/skeleton";
import { employeeById } from "@/lib/logic";
import { DEMO_USERS } from "@/lib/seed";
import { useDemoState } from "@/lib/store";
import type { DemoState } from "@/lib/types";

const DemoContext = createContext<DemoState | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const rawState = useDemoState();
  const { user } = useAuth();

  const state = useMemo(() => {
    if (!rawState || !user) return rawState;
    // A signed-in user's role comes from the server (app_metadata), never from the browser-side demo switcher.
    const session = { role: user.role, userId: DEMO_USERS[user.role] };
    return {
      ...rawState,
      session,
      employees: rawState.employees.map((emp) =>
        emp.id === session.userId
          ? {
              ...emp,
              name: user.name,
              email: user.email || emp.email,
              phone: user.phone,
              title: user.title || "Team member",
              department: user.department || emp.department,
              location: user.location || "—",
              joinDate: user.joinDate,
              birthday: user.birthday,
              managerId: user.managerId,
              avatarUrl: user.avatarUrl,
            }
          : emp,
      ),
    };
  }, [rawState, user]);

  if (!state) return <PageSkeleton />;
  return (
    <DemoContext.Provider value={state}>
      <ToastProvider>{children}</ToastProvider>
    </DemoContext.Provider>
  );
}

export function useDemo(): DemoState {
  const s = useContext(DemoContext);
  if (!s) throw new Error("useDemo must be used inside DemoProvider");
  return s;
}

export function useMe() {
  const s = useDemo();
  const me = employeeById(s, s.session.userId);
  if (!me) throw new Error("Demo user missing");
  return { me, role: s.session.role };
}

/** Current time, refreshed every `ms` milliseconds (for live clocks). */
export function useNow(ms = 30000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

function PageSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-8 w-64" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-36" />)}
      </div>
      <Skeleton className="h-72" />
    </div>
  );
}
