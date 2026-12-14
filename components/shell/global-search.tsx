"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useDemo } from "@/components/demo-provider";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export function GlobalSearch() {
  const state = useDemo();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const q = query.trim().toLowerCase();
  const results = q
    ? state.employees.filter((e) => [e.name, e.title, e.department, e.code].some((f) => f.toLowerCase().includes(q))).slice(0, 6)
    : [];

  function go(id: string) {
    router.push(`/app/people/${id}`);
    setQuery("");
    setOpen(false);
    inputRef.current?.blur();
  }

  return (
    <div className="relative w-full max-w-sm">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
      <input
        ref={inputRef}
        value={query}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); setActive(0); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
          if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
          if (e.key === "Enter" && results[active]) go(results[active].id);
          if (e.key === "Escape") inputRef.current?.blur();
        }}
        placeholder="Search people"
        aria-label="Search people"
        className="h-9 w-full rounded-lg border border-border bg-surface pr-14 pl-9 text-sm placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/30 focus:outline-none"
      />
      <kbd className="pointer-events-none absolute top-1/2 right-2 hidden -translate-y-1/2 rounded border border-border px-1.5 text-xs text-muted sm:block">
        Ctrl K
      </kbd>
      {open && q && (
        <div className="absolute top-11 right-0 left-0 z-30 overflow-hidden rounded-xl border border-border bg-surface shadow-lg">
          {results.length === 0 ? (
            <p className="px-4 py-3 text-muted">No one matches “{query}”.</p>
          ) : (
            results.map((e, i) => (
              <button
                key={e.id}
                onMouseDown={() => go(e.id)}
                onMouseEnter={() => setActive(i)}
                className={cn("flex w-full items-center gap-3 px-3 py-2 text-left", i === active && "bg-subtle")}
              >
                <Avatar name={e.name} src={e.avatarUrl} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{e.name}</span>
                  <span className="block truncate text-xs text-muted">{e.title} · {e.department}</span>
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
