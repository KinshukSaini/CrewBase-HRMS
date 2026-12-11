"use client";

import { toDay } from "./dates";
import { countLeaveDays, leaveBalance, leaveOn, recordOn } from "./logic";
import { DEMO_USERS } from "./seed";
import { getState, update } from "./store";
import type { DemoState, Employee, Holiday, LeaveRequest, Role, Settings, WorkMode } from "./types";

const uid = (prefix: string) => `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
type Result = { ok: true } | { ok: false; error: string };

export function switchRole(role: Role) {
  update((s) => ({ ...s, session: { role, userId: DEMO_USERS[role] } }));
}

export function clockIn(employeeId: string, mode: WorkMode): Result {
  const now = new Date();
  const day = toDay(now);
  const s = getState();
  if (recordOn(s, employeeId, day)) return { ok: false, error: "You've already clocked in today." };
  if (leaveOn(s, employeeId, day)) return { ok: false, error: "You're on approved leave today." };
  update((st) => ({
    ...st,
    attendance: [...st.attendance, { id: uid("a"), employeeId, date: day, clockIn: now.toISOString(), clockOut: null, mode }],
  }));
  return { ok: true };
}

export function clockOut(employeeId: string): Result {
  const day = toDay(new Date());
  const rec = recordOn(getState(), employeeId, day);
  if (!rec || rec.clockOut) return { ok: false, error: "No open clock-in for today." };
  update((s) => ({
    ...s,
    attendance: s.attendance.map((a) => (a.id === rec.id ? { ...a, clockOut: new Date().toISOString() } : a)),
  }));
  return { ok: true };
}

export type LeaveInput = { employeeId: string; typeId: string; from: string; to: string; halfDay: boolean; reason: string };

export function validateLeave(s: DemoState, input: LeaveInput): { days: number; error?: string } {
  if (!input.from || !input.to) return { days: 0, error: "Pick the dates." };
  if (input.to < input.from) return { days: 0, error: "End date is before start date." };
  const days = countLeaveDays(input.from, input.to, input.halfDay, s.settings, s.holidays);
  if (days === 0) return { days, error: "Those dates are all weekends or holidays." };
  const clash = s.leaves.find(
    (l) => l.employeeId === input.employeeId && ["pending", "approved"].includes(l.status) && l.from <= input.to && l.to >= input.from,
  );
  if (clash) return { days, error: "You already have leave on some of these dates." };
  const bal = leaveBalance(s, input.employeeId, input.typeId);
  if (days > bal.available) return { days, error: `Only ${bal.available} days available for this leave type.` };
  if (!input.reason.trim()) return { days, error: "Add a short reason for your manager." };
  return { days };
}

export function applyLeave(input: LeaveInput): Result {
  const { days, error } = validateLeave(getState(), input);
  if (error) return { ok: false, error };
  const req: LeaveRequest = { ...input, id: uid("l"), days, reason: input.reason.trim(), status: "pending", appliedAt: new Date().toISOString() };
  update((s) => ({ ...s, leaves: [req, ...s.leaves] }));
  return { ok: true };
}

export function decideLeave(id: string, status: "approved" | "rejected") {
  update((s) => ({ ...s, leaves: s.leaves.map((l) => (l.id === id ? { ...l, status, decidedBy: s.session.userId } : l)) }));
}

export function cancelLeave(id: string) {
  update((s) => ({ ...s, leaves: s.leaves.map((l) => (l.id === id ? { ...l, status: "cancelled" } : l)) }));
}

export type EmployeeInput = Omit<Employee, "id" | "code" | "status">;

export function validateEmployee(s: DemoState, input: EmployeeInput, editingId?: string) {
  const errors: Partial<Record<keyof EmployeeInput, string>> = {};
  if (input.name.trim().length < 2) errors.name = "Enter the full name.";
  if (!/^\S+@\S+\.\S+$/.test(input.email)) errors.email = "Enter a valid email.";
  else if (s.employees.some((e) => e.email.toLowerCase() === input.email.toLowerCase() && e.id !== editingId))
    errors.email = "Someone already uses this email.";
  if (!input.title.trim()) errors.title = "Enter a job title.";
  if (!input.department.trim()) errors.department = "Pick a department.";
  if (!input.joinDate) errors.joinDate = "Pick a joining date.";
  return errors;
}

export function addEmployee(input: EmployeeInput): Employee {
  const s = getState();
  const next = Math.max(...s.employees.map((e) => Number(e.code.split("-")[1]))) + 1;
  const emp: Employee = { ...input, id: uid("e"), code: `BL-${String(next).padStart(3, "0")}`, status: "active" };
  update((st) => ({ ...st, employees: [...st.employees, emp] }));
  return emp;
}

export function updateEmployee(id: string, patch: Partial<Employee>) {
  update((s) => ({ ...s, employees: s.employees.map((e) => (e.id === id ? { ...e, ...patch } : e)) }));
}

export function updateSettings(patch: Partial<Settings>) {
  update((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
}

export function setLeaveQuota(typeId: string, quota: number) {
  update((s) => ({ ...s, leaveTypes: s.leaveTypes.map((t) => (t.id === typeId ? { ...t, quota } : t)) }));
}

export function addHoliday(h: Holiday) {
  update((s) => ({ ...s, holidays: [...s.holidays.filter((x) => x.date !== h.date), h].sort((a, b) => a.date.localeCompare(b.date)) }));
}

export function removeHoliday(date: string) {
  update((s) => ({ ...s, holidays: s.holidays.filter((h) => h.date !== date) }));
}
