import Link from "next/link";

export function Logo({ href = "/app" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2 font-semibold tracking-tight">
      <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
          <circle cx="8" cy="9" r="3" />
          <circle cx="16" cy="9" r="3" />
          <path d="M3 19c1-3 3-4.5 5-4.5s4 1.5 4 1.5 2-1.5 4-1.5 4 1.5 5 4.5" strokeLinecap="round" />
        </svg>
      </span>
      <span className="text-base">Crewbase</span>
    </Link>
  );
}
