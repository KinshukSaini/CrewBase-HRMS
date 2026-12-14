import { CalendarDays, Clock, ShieldCheck, Users } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/shell/logo";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const features = [
  { icon: Users, title: "One people directory", text: "Profiles, documents and reporting lines. Import from a spreadsheet in minutes." },
  { icon: Clock, title: "Attendance without sheets", text: "Web and mobile clock-in, shifts, late marks and corrections with one-tap approval." },
  { icon: CalendarDays, title: "Leave that adds up", text: "Accruals, balances, holidays and a team calendar. No more month-end disputes." },
  { icon: ShieldCheck, title: "Built for India", text: "Indian leave norms and holidays by default, payroll with PF, ESI, PT and TDS next." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 lg:px-6">
        <Logo href="/" />
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Link href="/login" className={buttonClass("secondary", "sm")}>Sign in</Link>
        </div>
      </header>

      <section className="mx-auto max-w-3xl px-4 pt-16 pb-12 text-center lg:pt-24">
        <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-primary">For teams of 10 to 200</span>
        <h1 className="mt-5 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          HR that your team actually likes using
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base text-muted">
          People, attendance and leave for startups and growing businesses. Set up in an afternoon, not a quarter.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/login" className={buttonClass()}>Start free trial</Link>
          <Link href="/demo" className={buttonClass("secondary")}>See the demo</Link>
        </div>
        <p className="mt-3 text-xs text-muted">Free for up to 10 employees · No card needed</p>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 pb-24 sm:grid-cols-2 lg:grid-cols-4 lg:px-6">
        {features.map(({ icon: Icon, title, text }) => (
          <Card key={title} className="p-5">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <Icon className="size-4" />
            </span>
            <h2 className="mt-4 font-semibold">{title}</h2>
            <p className="mt-1 text-muted">{text}</p>
          </Card>
        ))}
      </section>
    </div>
  );
}
