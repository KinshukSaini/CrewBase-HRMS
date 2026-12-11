"use client";

import { Lock, RotateCcw } from "lucide-react";
import { useState } from "react";
import { useDemo, useMe } from "@/components/demo-provider";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { setLeaveQuota, updateSettings } from "@/lib/actions";
import { resetDemo } from "@/lib/store";
import { cn } from "@/lib/utils";
import { HolidaysCard } from "./holidays-card";

const WEEK = [{ d: 1, l: "Mon" }, { d: 2, l: "Tue" }, { d: 3, l: "Wed" }, { d: 4, l: "Thu" }, { d: 5, l: "Fri" }, { d: 6, l: "Sat" }, { d: 0, l: "Sun" }];

export function SettingsView() {
  const state = useDemo();
  const { role } = useMe();
  const toast = useToast();
  const [form, setForm] = useState(state.settings);
  const [quotas, setQuotas] = useState(() => Object.fromEntries(state.leaveTypes.map((t) => [t.id, String(t.quota)])));
  const [confirmReset, setConfirmReset] = useState(false);

  if (role !== "admin") {
    return <Card><EmptyState icon={Lock} title="Only admins can change settings" description="Switch to the Admin view in the sidebar to see this page." /></Card>;
  }

  function saveCompany(e: React.FormEvent) {
    e.preventDefault();
    if (!form.companyName.trim()) return toast("Company name can't be empty", "error");
    if (form.shiftEnd <= form.shiftStart) return toast("Shift must end after it starts", "error");
    if (form.workDays.length === 0) return toast("Pick at least one working day", "error");
    updateSettings({ ...form, companyName: form.companyName.trim() });
    toast("Company settings saved");
  }

  function saveQuotas(e: React.FormEvent) {
    e.preventDefault();
    for (const t of state.leaveTypes) {
      const n = Number(quotas[t.id]);
      if (!Number.isInteger(n) || n < 0 || n > 60) return toast(`${t.name}: enter a whole number from 0 to 60`, "error");
    }
    state.leaveTypes.forEach((t) => setLeaveQuota(t.id, Number(quotas[t.id])));
    toast("Leave policy saved");
  }

  return (
    <>
      <PageHeader title="Settings" description="Company details and policies. Every setting starts with a sensible default." />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Company and shift" />
          <CardBody>
            <form onSubmit={saveCompany} className="space-y-4">
              <Field label="Company name"><Input value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} /></Field>
              <div className="grid grid-cols-3 gap-3">
                <Field label="Shift starts"><Input type="time" value={form.shiftStart} onChange={(e) => setForm({ ...form, shiftStart: e.target.value })} /></Field>
                <Field label="Shift ends"><Input type="time" value={form.shiftEnd} onChange={(e) => setForm({ ...form, shiftEnd: e.target.value })} /></Field>
                <Field label="Grace (min)"><Input type="number" min={0} max={120} value={form.graceMinutes} onChange={(e) => setForm({ ...form, graceMinutes: Number(e.target.value) })} /></Field>
              </div>
              <div>
                <p className="mb-1.5 text-xs font-medium text-muted">Working days</p>
                <div className="flex flex-wrap gap-1.5">
                  {WEEK.map(({ d, l }) => {
                    const on = form.workDays.includes(d);
                    return (
                      <button key={d} type="button" aria-pressed={on}
                        onClick={() => setForm({ ...form, workDays: on ? form.workDays.filter((x) => x !== d) : [...form.workDays, d] })}
                        className={cn("h-8 w-11 rounded-lg border text-xs font-medium transition-colors duration-150", on ? "border-primary bg-primary-soft text-primary" : "border-border text-muted hover:bg-subtle")}>
                        {l}
                      </button>
                    );
                  })}
                </div>
              </div>
              <Button type="submit">Save changes</Button>
            </form>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Leave policy" description="Days per year for each leave type" />
          <CardBody>
            <form onSubmit={saveQuotas} className="space-y-4">
              {state.leaveTypes.map((t) => (
                <Field key={t.id} label={t.name}>
                  <Input type="number" min={0} max={60} value={quotas[t.id]} onChange={(e) => setQuotas({ ...quotas, [t.id]: e.target.value })} />
                </Field>
              ))}
              <Button type="submit">Save policy</Button>
            </form>
          </CardBody>
        </Card>

        <HolidaysCard />

        <Card>
          <CardHeader title="Demo data" description="Everything here is saved in this browser only." />
          <CardBody>
            <Button variant="secondary" onClick={() => setConfirmReset(true)}><RotateCcw className="size-4" /> Reset demo data</Button>
          </CardBody>
        </Card>
      </div>

      <Dialog open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset demo data?"
        description="All employees, clock-ins and leave requests go back to the sample company. This can't be undone."
        footer={<>
          <Button variant="secondary" onClick={() => setConfirmReset(false)}>Cancel</Button>
          <Button variant="danger" onClick={() => { resetDemo(); setConfirmReset(false); toast("Demo data reset"); }}>Reset</Button>
        </>}>
        <p className="text-muted">Useful before showing the demo to someone new.</p>
      </Dialog>
    </>
  );
}
