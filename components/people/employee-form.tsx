"use client";

import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { useDemo, useMe } from "@/components/demo-provider";
import { BirthdayField } from "@/components/people/birthday-field";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Select } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { addEmployee, updateEmployee, validateEmployee, type EmployeeInput } from "@/lib/actions";
import { DEPARTMENTS, validateProfileFields } from "@/lib/auth/shared";
import { toDay } from "@/lib/dates";
import type { Employee } from "@/lib/types";

function blank(): EmployeeInput {
  return {
    name: "",
    email: "",
    phone: "",
    title: "",
    department: DEPARTMENTS[0],
    location: "Bengaluru",
    managerId: null,
    joinDate: toDay(new Date()),
    birthday: "",
  };
}

export function EmployeeFormDialog({
  open,
  onClose,
  employee,
}: {
  open: boolean;
  onClose: () => void;
  employee?: Employee;
}) {
  const { user } = useAuth();
  const { me } = useMe();
  const isSelf = Boolean(employee && employee.id === me.id);
  const title = isSelf ? "Edit your profile" : employee ? `Edit ${employee.name}` : "Add employee";
  const description =
    isSelf && user
      ? "Changes save to your Crewbase account."
      : employee
        ? "Update job and contact details."
        : "They'll get an invite email to set up their account.";

  return (
    <Dialog open={open} onClose={onClose} title={title} description={description}>
      {open && <EmployeeForm employee={employee} onDone={onClose} />}
    </Dialog>
  );
}

function EmployeeForm({ employee, onDone }: { employee?: Employee; onDone: () => void }) {
  const state = useDemo();
  const { me } = useMe();
  const { user, updateProfile } = useAuth();
  const toast = useToast();
  const isSelfGoogleProfile = Boolean(user && employee && employee.id === me.id);
  // HR owns job details once onboarding is done (the server enforces this too).
  const hrLocked = isSelfGoogleProfile && user?.profileCompleted === true && user.role !== "admin";
  const hrHint = hrLocked ? "Set by HR" : undefined;

  const [form, setForm] = useState<EmployeeInput>(() =>
    employee ? { ...employee, location: employee.location === "—" ? "" : employee.location } : blank(),
  );
  const [errors, setErrors] = useState<ReturnType<typeof validateEmployee>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof EmployeeInput>(key: K, value: EmployeeInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const managers = state.employees.filter((e) => e.status === "active" && e.id !== employee?.id);
  const departmentOptions = DEPARTMENTS.includes(form.department as (typeof DEPARTMENTS)[number])
    ? [...DEPARTMENTS]
    : [form.department, ...DEPARTMENTS].filter(Boolean);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);

    if (isSelfGoogleProfile) {
      const profileInput = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        title: form.title.trim(),
        department: form.department.trim(),
        location: form.location.trim(),
        joinDate: form.joinDate,
        birthday: form.birthday,
        managerId: form.managerId,
      };
      const errs = validateProfileFields(profileInput);
      setErrors(errs);
      if (Object.keys(errs).length > 0) return;

      setSaving(true);
      const res = await updateProfile(profileInput);
      setSaving(false);
      if (!res.ok) {
        setSubmitError(res.error);
        return;
      }
      toast("Profile updated");
      onDone();
      return;
    }

    const errs = validateEmployee(state, form, employee?.id);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    if (employee) {
      updateEmployee(employee.id, {
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        title: form.title.trim(),
        location: form.location.trim(),
      });
      toast(`${form.name.trim()} updated`);
    } else {
      const created = addEmployee({
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        title: form.title.trim(),
        location: form.location.trim(),
      });
      toast(`${created.name} added · invite sent to ${created.email}`);
    }
    onDone();
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      {submitError && (
        <p className="rounded-lg bg-danger-soft px-3 py-2 text-xs text-danger" role="alert">
          {submitError}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" error={errors.name}>
          <Input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Riya Sharma" autoFocus />
        </Field>
        <Field
          label="Work email"
          error={errors.email}
          hint={isSelfGoogleProfile ? "Managed by your Google account" : undefined}
        >
          <Input
            type="email"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            placeholder="riya@company.in"
            disabled={isSelfGoogleProfile}
            className={isSelfGoogleProfile ? "opacity-70" : undefined}
          />
        </Field>
        <Field label="Job title" error={errors.title} hint={hrHint}>
          <Input value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="Frontend Engineer" disabled={hrLocked} />
        </Field>
        <Field label="Phone">
          <Input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+91 98xxxxxxx" />
        </Field>
        <Field label="Department" error={errors.department} hint={hrHint}>
          <Select value={form.department} onChange={(e) => set("department", e.target.value)} disabled={hrLocked}>
            {departmentOptions.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Location">
          <Input
            value={form.location}
            onChange={(e) => set("location", e.target.value)}
            placeholder="Bengaluru or Remote"
          />
        </Field>
        <Field label="Reports to" hint={hrHint}>
          <Select value={form.managerId ?? ""} onChange={(e) => set("managerId", e.target.value || null)} disabled={hrLocked}>
            <option value="">No manager</option>
            {managers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Joining date" error={errors.joinDate} hint={hrHint}>
          <Input type="date" value={form.joinDate} onChange={(e) => set("joinDate", e.target.value)} disabled={hrLocked} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Birthday" error={errors.birthday}>
            <BirthdayField value={form.birthday} onChange={(v) => set("birthday", v)} />
          </Field>
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onDone} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : employee ? "Save changes" : "Add employee"}
        </Button>
      </div>
    </form>
  );
}
