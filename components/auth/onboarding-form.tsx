"use client";

import { AlertCircle, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { BirthdayField } from "@/components/people/birthday-field";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Field, Select } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  DEPARTMENTS,
  validateProfileFields,
  type ProfileErrors,
  type ProfileFields,
} from "@/lib/auth/shared";
import { toDay } from "@/lib/dates";

export function OnboardingForm({ nextPath = "/app" }: { nextPath?: string }) {
  const router = useRouter();
  const { user, updateProfile, signOut, signingOut } = useAuth();

  const [form, setForm] = useState<ProfileFields>(() => ({
    name: user?.name ?? "",
    phone: user?.phone ?? "",
    title: user?.title ?? "",
    department: user?.department || DEPARTMENTS[0],
    location: user?.location ?? "",
    joinDate: user?.joinDate || toDay(new Date()),
    birthday: user?.birthday ?? "",
    managerId: user?.managerId ?? null,
  }));
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof ProfileFields>(key: K, value: ProfileFields[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);

    const validation = validateProfileFields(form);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSaving(true);
    const result = await updateProfile({
      ...form,
      name: form.name.trim(),
      phone: form.phone.trim(),
      title: form.title.trim(),
      location: form.location.trim(),
    });

    if (!result.ok) {
      setSubmitError(result.error);
      setSaving(false);
      return;
    }

    router.push(nextPath);
    router.refresh();
  }

  return (
    <Card className="w-full max-w-xl">
      <CardBody className="pt-6">
        <div className="flex items-center justify-between gap-4 border-b border-border pb-5">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar name={form.name || user?.name || "User"} src={user?.avatarUrl} size="lg" />
            <div className="min-w-0">
              <h1 className="text-xl font-semibold tracking-tight">Make your profile</h1>
              <p className="truncate text-muted">{user?.email}</p>
            </div>
          </div>
          <Button type="button" variant="ghost" size="sm" onClick={signOut} disabled={signingOut}>
            Switch account
          </Button>
        </div>

        <p className="mt-4 text-muted">
          Tell your team who you are so your directory card, attendance, and leave details show real information.
        </p>

        {submitError && (
          <div
            className="mt-4 flex items-start gap-2 rounded-lg bg-danger-soft px-3 py-2.5 text-xs text-danger"
            role="alert"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" error={errors.name}>
              <Input
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="Your full name"
                autoFocus
              />
            </Field>

            <Field label="Job title" error={errors.title}>
              <Input
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
                placeholder="e.g. Product Engineer"
              />
            </Field>

            <Field label="Department" error={errors.department}>
              <Select value={form.department} onChange={(e) => set("department", e.target.value)}>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Location" error={errors.location}>
              <Input
                value={form.location}
                onChange={(e) => set("location", e.target.value)}
                placeholder="e.g. Bengaluru or Remote"
              />
            </Field>

            <Field label="Phone number" hint="Optional">
              <Input
                type="tel"
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
                placeholder="+91 98xxxxxxx"
              />
            </Field>

            <Field label="Joining date" error={errors.joinDate}>
              <Input
                type="date"
                value={form.joinDate}
                onChange={(e) => set("joinDate", e.target.value)}
              />
            </Field>

            <div className="sm:col-span-2">
              <Field label="Birthday" error={errors.birthday} hint="Optional · shown as month and day only">
                <BirthdayField value={form.birthday} onChange={(v) => set("birthday", v)} />
              </Field>
            </div>
          </div>

          <div className="flex justify-end border-t border-border pt-4">
            <Button type="submit" disabled={saving}>
              {saving ? "Saving profile..." : "Save and continue"}
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}
