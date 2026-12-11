import Link from "next/link";

/** Crewbase mark: a "C" for the crew, with one more person joining it. Source files in public/brand. */
export function LogoMark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <path d="M47.56 16.44A22 22 0 1 0 47.56 47.56" fill="none" strokeWidth="8" strokeLinecap="round" className="stroke-brand" />
      <circle cx="53" cy="32" r="6" className="fill-brand-dot" />
    </svg>
  );
}

export function Logo({ href = "/app" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2 font-semibold tracking-tight">
      <LogoMark />
      <span className="text-lg">Crewbase</span>
    </Link>
  );
}
