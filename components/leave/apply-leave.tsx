"use client";

import { useState } from "react";
import { useDemo, useMe } from "@/components/demo-provider";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Select, Textarea, Toggle } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { applyLeave, validateLeave, type LeaveInput } from "@/lib/actions";
import { addDays, toDay } from "@/lib/dates";
import { employeeById, isWorkday, leaveBalance } from "@/lib/logic";

export function ApplyLeaveDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} title="Apply for leave" description="Weekends and holidays aren't counted.">
      {open && <ApplyLeaveForm onDone={onClose} />}
    </Dialog>
  );
}

function ApplyLeaveForm({ onDone }: { onDone: () => void }) {
  const state = useDemo();
  const { me } = useMe();
  const toast = useToast();
  const [start] = useState(() => {
    let d = addDays(toDay(new Date()), 1);
    while (!isWorkday(d, state.settings, state.holidays)) d = addDays(d, 1);
    return d;
  });
  const [form, setForm] = useState<LeaveInput>({ employeeId: me.id, typeId: state.leaveTypes[0].id, from: start, to: start, halfDay: false, reason: "" });
  const [submitted, setSubmitted] = useState(false);
  const set = <K extends keyof LeaveInput>(k: K, v: LeaveInput[K]) => setForm((f) => ({ ...f, [k]: v }));

  const check = validateLeave(state, form);
  const bal = leaveBalance(state, me.id, form.typeId);
  const manager = employeeById(state, me.managerId);
  const showError = check.error && (submitted || !check.error.startsWith("Add a short reason"));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    const res = applyLeave(form);
    if (!res.ok) return;
    toast(`Leave request sent to ${manager?.name ?? "HR"}`);
    onDone();
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <Field label="Leave type" hint={`${bal.available} of ${bal.quota} days available`}>
        <Select value={form.typeId} onChange={(e) => set("typeId", e.target.value)}>
          {state.leaveTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </Select>
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="From">
          <Input type="date" value={form.from} onChange={(e) => { set("from", e.target.value); if (e.target.value > form.to) set("to", e.target.value); }} />
        </Field>
        <Field label="To">
          <Input type="date" value={form.to} min={form.from} onChange={(e) => set("to", e.target.value)} />
        </Field>
      </div>
      {form.from === form.to && <Toggle checked={form.halfDay} onChange={(v) => set("halfDay", v)} label="Half day" />}
      <Field label="Reason">
        <Textarea value={form.reason} onChange={(e) => set("reason", e.target.value)} placeholder="e.g. Family function in Jaipur" />
      </Field>
      <div className="flex items-center justify-between rounded-lg bg-subtle px-4 py-3">
        <span className="text-muted">Working days requested</span>
        <span className="text-lg font-semibold tabular-nums">{check.days}</span>
      </div>
      {showError && <p className="text-danger" role="alert">{check.error}</p>}
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onDone}>Cancel</Button>
        <Button type="submit" disabled={Boolean(check.error) && submitted}>Send request</Button>
      </div>
    </form>
  );
}
