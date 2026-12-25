"use client";

import { useAuth } from "@/components/auth/auth-provider";
import { useMe } from "@/components/demo-provider";
import { useToast } from "@/components/ui/toast";
import { switchRole } from "@/lib/actions";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";

const roles: { role: Role; label: string }[] = [
  { role: "admin", label: "Admin" },
  { role: "manager", label: "Manager" },
  { role: "employee", label: "Employee" },
];

/** Demo-only: lets a visitor see the product as each role. */
export function RoleSwitcher() {
  const { role } = useMe();
  const { user } = useAuth();
  const toast = useToast();
  if (user) {
    return (
      <p className="px-1 text-xs text-muted">
        Your role: <span className="font-medium text-foreground capitalize">{role}</span>
      </p>
    );
  }
  return (
    <div data-tour="roles">
      <p className="mb-1.5 px-1 text-xs text-muted">View as</p>
      <div className="grid grid-cols-3 gap-1 rounded-lg bg-subtle p-1" role="radiogroup" aria-label="View as role">
        {roles.map((r) => (
          <button
            key={r.role}
            role="radio"
            aria-checked={role === r.role}
            onClick={() => {
              switchRole(r.role);
              toast(`Now viewing as ${r.label.toLowerCase()}`);
            }}
            className={cn(
              "rounded-md py-1 text-xs font-medium transition-colors duration-150",
              role === r.role ? "bg-surface text-foreground shadow-xs" : "text-muted hover:text-foreground",
            )}
          >
            {r.label}
          </button>
        ))}
      </div>
    </div>
  );
}
