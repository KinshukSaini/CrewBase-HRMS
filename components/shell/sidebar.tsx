"use client";

import { CircleHelp, LogIn, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/auth/auth-provider";
import { useDemo, useMe } from "@/components/demo-provider";
import { useStartTour } from "@/components/tour/tour-provider";
import { Avatar } from "@/components/ui/avatar";
import { pendingApprovals } from "@/lib/logic";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { navItems } from "./nav";
import { RoleSwitcher } from "./role-switcher";

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const state = useDemo();
  const { me, role } = useMe();
  const { user, signingOut, signOut } = useAuth();
  const startTour = useStartTour();
  const pending = pendingApprovals(state).length;
  const displayName = user?.name ?? me.name;
  const displaySubtitle = user?.email || me.title;

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center px-5">
        <Logo />
      </div>
      <div className="mx-3 mb-4 rounded-lg border border-border bg-subtle px-3 py-2">
        <p className="text-xs text-muted">Workspace</p>
        <p className="truncate font-medium">{state.settings.companyName}</p>
      </div>
      <nav className="flex-1 space-y-0.5 px-3" aria-label="Main">
        {navItems
          .filter((item) => (!("adminOnly" in item) || role === "admin") && (!("staffOnly" in item) || role !== "employee"))
          .map(({ href, label, icon: Icon, ...rest }) => {
            const active = href === "/app" ? pathname === "/app" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 font-medium transition-colors duration-150",
                  active ? "bg-primary-soft text-primary" : "text-muted hover:bg-subtle hover:text-foreground",
                )}
              >
                <Icon className="size-4" />
                <span className="flex-1">{label}</span>
                {"soon" in rest && <span className="rounded-full bg-subtle px-2 py-0.5 text-xs text-muted">Soon</span>}
                {href === "/app/leave" && pending > 0 && (
                  <span className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground tabular-nums">{pending}</span>
                )}
              </Link>
            );
          })}
      </nav>
      <div className="px-3 pb-3">
        <button
          type="button"
          data-tour="tour"
          onClick={() => { onNavigate?.(); startTour(); }}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 font-medium text-muted transition-colors duration-150 hover:bg-subtle hover:text-foreground"
        >
          <CircleHelp className="size-4" /> Take the tour
        </button>
      </div>
      <div className="border-t border-border p-3">
        <RoleSwitcher />
        <div className="mt-2 flex items-center gap-2 rounded-lg p-2">
          <Link href={`/app/people/${me.id}`} onClick={onNavigate} className="flex min-w-0 flex-1 items-center gap-3 rounded-md hover:opacity-85">
            <Avatar name={displayName} src={me.avatarUrl ?? user?.avatarUrl} size="sm" />
            <div className="min-w-0">
              <p className="truncate font-medium">{displayName}</p>
              <p className="truncate text-xs text-muted">{displaySubtitle}</p>
            </div>
          </Link>
          {user ? (
            <button
              type="button"
              onClick={signOut}
              disabled={signingOut}
              title="Sign out"
              aria-label="Sign out"
              className="rounded-lg p-1.5 text-muted hover:bg-subtle hover:text-foreground disabled:opacity-50"
            >
              <LogOut className="size-4" />
            </button>
          ) : (
            <Link
              href="/login"
              onClick={onNavigate}
              title="Sign in with Google"
              aria-label="Sign in with Google"
              className="rounded-lg p-1.5 text-muted hover:bg-subtle hover:text-foreground"
            >
              <LogIn className="size-4" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-10 hidden w-60 border-r border-border bg-surface lg:block">
      <SidebarContent />
    </aside>
  );
}
