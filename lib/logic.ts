// Business rules shared by every screen. Pure functions over DemoState.
import { addDays, eachDay, hhmmToMinutes, minutesOfDay, parseDay, toDay } from "./dates";
import type { DayStatus, DemoState, Employee, Holiday, LeaveRequest, Role, Settings } from "./types";

export function isHoliday(day: string, holidays: Holiday[]) {
  return holidays.find((h) => h.date === day);
}

export function isWorkday(day: string, settings: Settings, holidays: Holiday[]) {
  return settings.workDays.includes(parseDay(day).getDay()) && !isHoliday(day, holidays);
}

export function countLeaveDays(from: string, to: string, halfDay: boolean, settings: Settings, holidays: Holiday[]) {
  if (to < from) return 0;
  const days = eachDay(from, to).filter((d) => isWorkday(d, settings, holidays)).length;
  return halfDay && days === 1 ? 0.5 : days;
}

export function leaveOn(state: DemoState, employeeId: string, day: string, statuses: LeaveRequest["status"][] = ["approved"]) {
  return state.leaves.find((l) => l.employeeId === employeeId && statuses.includes(l.status) && l.from <= day && l.to >= day);
}

export function recordOn(state: DemoState, employeeId: string, day: string) {
  return state.attendance.find((a) => a.employeeId === employeeId && a.date === day);
}

export function isLate(clockIn: string, settings: Settings) {
  return minutesOfDay(clockIn) > hhmmToMinutes(settings.shiftStart) + settings.graceMinutes;
}

export function dayStatus(state: DemoState, employeeId: string, day: string, now: Date): DayStatus {
  const today = toDay(now);
  if (!state.settings.workDays.includes(parseDay(day).getDay())) return "weekend";
  if (isHoliday(day, state.holidays)) return "holiday";
  if (leaveOn(state, employeeId, day)) return "on_leave";
  const rec = recordOn(state, employeeId, day);
  if (rec) return rec.mode === "remote" ? "remote" : isLate(rec.clockIn, state.settings) ? "late" : "present";
  if (day > today) return "upcoming";
  // Absence is only final once the day is over.
  if (day === today) return "not_in";
  return "absent";
}

export function leaveBalance(state: DemoState, employeeId: string, typeId: string) {
  const type = state.leaveTypes.find((t) => t.id === typeId);
  const mine = state.leaves.filter((l) => l.employeeId === employeeId && l.typeId === typeId);
  const used = mine.filter((l) => l.status === "approved").reduce((s, l) => s + l.days, 0);
  const pending = mine.filter((l) => l.status === "pending").reduce((s, l) => s + l.days, 0);
  const quota = type?.quota ?? 0;
  return { quota, used, pending, available: quota - used - pending };
}

export function activeEmployees(state: DemoState) {
  return state.employees.filter((e) => e.status === "active");
}

export function directReports(state: DemoState, managerId: string) {
  return state.employees.filter((e) => e.managerId === managerId && e.status === "active");
}

/** Whose requests can the current user approve? Admin: everyone. Manager: direct reports. */
export function canApproveFor(state: DemoState, role: Role, userId: string, employee: Employee) {
  if (employee.id === userId) return false;
  if (role === "admin") return true;
  return role === "manager" && employee.managerId === userId;
}

/** Phone, attendance and leave balances: visible to the person, their direct manager, and admins. */
export function canViewPrivate(role: Role, userId: string, employee: Employee) {
  if (employee.id === userId || role === "admin") return true;
  return role === "manager" && employee.managerId === userId;
}

export function pendingApprovals(state: DemoState) {
  const { role, userId } = state.session;
  return state.leaves
    .filter((l) => l.status === "pending")
    .filter((l) => {
      const emp = state.employees.find((e) => e.id === l.employeeId);
      return emp ? canApproveFor(state, role, userId, emp) : false;
    })
    .sort((a, b) => a.from.localeCompare(b.from));
}

export function employeeById(state: DemoState, id: string | null | undefined) {
  return state.employees.find((e) => e.id === id);
}

export function lastWorkdays(state: DemoState, endDay: string, count: number) {
  const days: string[] = [];
  for (let d = endDay; days.length < count; d = addDays(d, -1)) {
    if (isWorkday(d, state.settings, state.holidays)) days.unshift(d);
  }
  return days;
}

export function minutesFmt(mins: number) {
  return `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
}

/** People the current user manages: everyone for admin, direct reports for a manager. */
export function myTeam(state: DemoState) {
  const { role, userId } = state.session;
  if (role === "admin") return activeEmployees(state);
  if (role === "manager") return directReports(state, userId);
  return [];
}

export function workedMs(clockIn: string, clockOut: string | null, now: Date) {
  return (clockOut ? new Date(clockOut).getTime() : now.getTime()) - new Date(clockIn).getTime();
}
