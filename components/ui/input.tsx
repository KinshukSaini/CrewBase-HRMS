import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Input({ className, icon, ...props }: InputHTMLAttributes<HTMLInputElement> & { icon?: ReactNode }) {
  return (
    <div className={cn("relative", className)}>
      {icon && <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted">{icon}</span>}
      <input
        className={cn(
          "h-9 w-full rounded-lg border border-border bg-surface px-3 text-sm placeholder:text-muted",
          "focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary",
          Boolean(icon) && "pl-9",
        )}
        {...props}
      />
    </div>
  );
}
