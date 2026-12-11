"use client";

import { useState } from "react";
import { useDemo } from "@/components/demo-provider";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Select } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { addEmployee, updateEmployee, validateEmployee, type EmployeeInput } from "@/lib/actions";
import { toDay } from "@/lib/dates";
import type { Employee } from "@/lib/types";

const DEPARTMENTS = ["Engineering", "Design", "Sales", "Marketing", "Finance", "People", "Leadership"];
const LOCATIONS = ["Bengaluru", "Mumbai", "Pune", "Remote"];

function blank(): EmployeeInput {
  return { name: "", email: "", phone: "", title: "", department: "Engineering", location: "Bengaluru", managerId: null, joinDate: toDay(new Date()), birthday: "01-01" };
}

export function EmployeeFormDialog({ open, onClose, employee }: { open: boolean; onClose: () => void; employee?: Employee }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={employee ? `Edit ${employee.name}` : "Add employee"}
      description={employee ? "Update job and contact details." : "They'll get an invite email to set up their account."}
    >
      {open && <EmployeeForm employee={employee} onDone={onClose} />}
    </Dialog>
  );
}

function EmployeeForm({ employee, onDone }: { employee?: Employee; onDone: () => void }) {
  const state = useDemo();
  const toast = useToast();
  const [form, setForm] = useState<EmployeeInput>(() => (employee ? { ...employee } : blank()));
  const [errors, setErrors] = useState<ReturnType<typeof validateEmployee>>({});
  const set = <K extends keyof EmployeeInput>(key: K, value: EmployeeInput[K]) => setForm((f) => ({ ...f, [key]: value }));
  const managers = state.employees.filter((e) => e.status === "active" && e.id !== employee?.id);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validateEmployee(state, form, employee?.id);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    if (employee) {
      updateEmployee(employee.id, form);
      toast(`${form.name} updated`);
    } else {
      const created = addEmployee({ ...form, name: form.name.trim(), email: form.email.trim() });
      toast(`${created.name} added · invite sent to ${created.email}`);
    }
    onDone();
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" error={errors.name}>
          <Input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Riya Sharma" autoFocus />
        </Field>
        <Field label="Work email" error={errors.email}>
          <Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="riya@company.in" />
        </Field>
        <Field label="Job title" error={errors.title}>
          <Input value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="Frontend Engineer" />
        </Field>
        <Field label="Phone">
          <Input value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+91 98xxxxxxx" />
        </Field>
        <Field label="Department" error={errors.department}>
          <Select value={form.department} onChange={(e) => set("department", e.target.value)}>
            {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
          </Select>
        </Field>
        <Field label="Location">
          <Select value={form.location} onChange={(e) => set("location", e.target.value)}>
            {LOCATIONS.map((l) => <option key={l}>{l}</option>)}
          </Select>
        </Field>
        <Field label="Reports to">
          <Select value={form.managerId ?? ""} onChange={(e) => set("managerId", e.target.value || null)}>
            <option value="">No manager</option>
            {managers.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </Select>
        </Field>
        <Field label="Joining date" error={errors.joinDate}>
          <Input type="date" value={form.joinDate} onChange={(e) => set("joinDate", e.target.value)} />
        </Field>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onDone}>Cancel</Button>
        <Button type="submit">{employee ? "Save changes" : "Add employee"}</Button>
      </div>
    </form>
  );
}
