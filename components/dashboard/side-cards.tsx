"use client";

import { Cake, CalendarDays, PartyPopper } from "lucide-react";
import Link from "next/link";
import { useDemo, useNow } from "@/components/demo-provider";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { addDays, formatDay, toDay } from "@/lib/dates";
import { activeEmployees, dayStatus } from "@/lib/logic";

export function WhosOut() {
  const state = useDemo();
  const now = useNow();
  const today = toDay(now);
  const out = activeEmployees(state)
    .map((e) => ({ e, st: dayStatus(state, e.id, today, now) }))
    .filter((x) => x.st === "on_leave" || x.st === "absent");
  return (
    <Card>
      <CardHeader title="Who's out today" />
      <CardBody>
        {out.length === 0 ? <p className="text-muted">Everyone&rsquo;s in today.</p> : (
          <ul className="space-y-3">
            {out.map(({ e, st }) => (
              <li key={e.id}>
                <Link href={`/app/people/${e.id}`} className="flex items-center gap-3">
                  <Avatar name={e.name} size="sm" />
                  <span className="flex-1 truncate font-medium">{e.name}</span>
                  <Badge tone={st === "absent" ? "danger" : "info"}>{st === "absent" ? "Absent" : "On leave"}</Badge>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardBody>
    </Card>
  );
}

export function Celebrations() {
  const state = useDemo();
  const now = useNow();
  const today = toDay(now);
  const window = Array.from({ length: 14 }, (_, i) => addDays(today, i));
  const items = activeEmployees(state).flatMap((e) => {
    const out: { e: typeof e; what: string; day: string; icon: "cake" | "party" }[] = [];
    const bday = e.birthday ? window.find((d) => d.slice(5) === e.birthday) : undefined;
    if (bday) out.push({ e, what: "Birthday", day: bday, icon: "cake" });
    const anniv = e.joinDate
      ? window.find((d) => d.slice(5) === e.joinDate.slice(5) && d.slice(0, 4) > e.joinDate.slice(0, 4))
      : undefined;
    if (anniv) out.push({ e, what: `${Number(anniv.slice(0, 4)) - Number(e.joinDate.slice(0, 4))} yr work anniversary`, day: anniv, icon: "party" });
    return out;
  }).sort((a, b) => a.day.localeCompare(b.day));

  return (
    <Card>
      <CardHeader title="Celebrations" description="Next 2 weeks" />
      <CardBody>
        {items.length === 0 ? <p className="text-muted">Nothing in the next two weeks.</p> : (
          <ul className="space-y-3">
            {items.map((c) => (
              <li key={c.e.id + c.what} className="flex items-center gap-3">
                <Avatar name={c.e.name} src={c.e.avatarUrl} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{c.e.name}</p>
                  <p className="text-xs text-muted">{c.what} · {c.day === today ? "Today" : formatDay(c.day, { weekday: "short", day: "numeric", month: "short" })}</p>
                </div>
                {c.icon === "cake" ? <Cake className="size-4 text-warning" /> : <PartyPopper className="size-4 text-primary" />}
              </li>
            ))}
          </ul>
        )}
      </CardBody>
    </Card>
  );
}

export function UpcomingHolidays() {
  const state = useDemo();
  const today = toDay(useNow());
  const next = state.holidays.filter((h) => h.date >= today).slice(0, 4);
  return (
    <Card>
      <CardHeader title="Upcoming holidays" />
      <CardBody>
        <ul className="space-y-3">
          {next.map((h) => (
            <li key={h.date} className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-lg bg-subtle"><CalendarDays className="size-4 text-muted" /></span>
              <div>
                <p className="font-medium">{h.name}</p>
                <p className="text-xs text-muted">{formatDay(h.date, { weekday: "long", day: "numeric", month: "long" })}</p>
              </div>
            </li>
          ))}
        </ul>
      </CardBody>
    </Card>
  );
}
