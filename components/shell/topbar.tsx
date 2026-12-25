"use client";

import { Bell, Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { useDemo } from "@/components/demo-provider";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { pendingApprovals } from "@/lib/logic";
import { GlobalSearch } from "./global-search";
import { SidebarContent } from "./sidebar";
import { ThemeToggle } from "./theme-toggle";

export function Topbar() {
  const [open, setOpen] = useState(false);
  const { user, isDemo } = useAuth();
  const pending = pendingApprovals(useDemo()).length;
  return (
    <>
      <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border bg-surface/90 px-4 backdrop-blur lg:px-6">
        <button data-tour="menu" className="rounded-lg p-2 hover:bg-subtle lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
          <Menu className="size-5" />
        </button>
        <GlobalSearch />
        <div className="ml-auto flex items-center gap-2">
          {!user && isDemo && (
            <>
              <span className="hidden sm:inline-flex">
                <Badge tone="neutral">Demo mode</Badge>
              </span>
              <Link href="/login" className={buttonClass("secondary", "sm")}>
                Sign in
              </Link>
            </>
          )}
          <ThemeToggle />
          <Link
            href="/app/leave"
            className="relative rounded-lg p-2 text-muted hover:bg-subtle hover:text-foreground"
            aria-label={pending ? `${pending} requests waiting for you` : "Notifications"}
            title={pending ? `${pending} requests waiting for you` : "You're all caught up"}
          >
            <Bell className="size-5" />
            {pending > 0 && <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-danger" />}
          </Link>
        </div>
      </header>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-overlay" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 bg-surface shadow-lg">
            <button className="absolute top-3 right-3 rounded-lg p-2 hover:bg-subtle" onClick={() => setOpen(false)} aria-label="Close menu">
              <X className="size-4" />
            </button>
            <SidebarContent onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}
    </>
  );
}
