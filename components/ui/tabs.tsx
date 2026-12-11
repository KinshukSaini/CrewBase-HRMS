"use client";

import { cn } from "@/lib/utils";

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string; count?: number }[]; value: T; onChange: (id: T) => void }) {
  return (
    <div className="mb-4 flex gap-1 overflow-x-auto border-b border-border" role="tablist">
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={value === t.id}
          onClick={() => onChange(t.id)}
          className={cn(
            "-mb-px flex items-center gap-2 border-b-2 px-3 py-2.5 font-medium whitespace-nowrap transition-colors duration-150",
            value === t.id ? "border-primary text-foreground" : "border-transparent text-muted hover:text-foreground",
          )}
        >
          {t.label}
          {t.count ? <span className="rounded-full bg-primary-soft px-1.5 text-xs text-primary tabular-nums">{t.count}</span> : null}
        </button>
      ))}
    </div>
  );
}
