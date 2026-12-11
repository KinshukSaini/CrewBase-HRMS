"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useDemo, useNow } from "@/components/demo-provider";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { addHoliday, removeHoliday } from "@/lib/actions";
import { formatDay, toDay } from "@/lib/dates";

export function HolidaysCard() {
  const state = useDemo();
  const toast = useToast();
  const today = toDay(useNow());
  const [date, setDate] = useState("");
  const [name, setName] = useState("");
  const upcoming = state.holidays.filter((h) => h.date >= today);

  function add(e: React.FormEvent) {
    e.preventDefault();
    if (!date || !name.trim()) return toast("Add a date and a name", "error");
    addHoliday({ date, name: name.trim() });
    toast(`${name.trim()} added to the holiday calendar`);
    setDate("");
    setName("");
  }

  return (
    <Card>
      <CardHeader title="Holiday calendar" description={`${upcoming.length} upcoming`} />
      <form onSubmit={add} className="flex gap-2 px-5 pb-4">
        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Holiday date" className="w-40" />
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Diwali" aria-label="Holiday name" className="flex-1" />
        <Button type="submit" variant="secondary" aria-label="Add holiday"><Plus className="size-4" /></Button>
      </form>
      <ul className="max-h-72 divide-y divide-border overflow-y-auto border-t border-border">
        {upcoming.map((h) => (
          <li key={h.date} className="flex items-center justify-between px-5 py-2.5">
            <div>
              <p className="font-medium">{h.name}</p>
              <p className="text-xs text-muted">{formatDay(h.date, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</p>
            </div>
            <button onClick={() => { removeHoliday(h.date); toast(`${h.name} removed`); }} className="rounded-lg p-2 text-muted hover:bg-subtle hover:text-danger" aria-label={`Remove ${h.name}`}>
              <Trash2 className="size-4" />
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
