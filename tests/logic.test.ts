import { describe, expect, it } from "vitest";
import { atTime } from "@/lib/dates";
import { canApproveFor, canViewPrivate, countLeaveDays, dayStatus, isLate, leaveBalance, myTeam, pendingApprovals } from "@/lib/logic";
import type { AttendanceRecord } from "@/lib/types";
import { company, employee, leave } from "./fixtures";

const { settings, holidays } = company();
const count = (from: string, to: string, half = false) => countLeaveDays(from, to, half, settings, holidays);

describe("countLeaveDays", () => {
  it("skips weekends and holidays", () => expect(count("2026-12-24", "2026-12-29")).toBe(3));
  it("counts a single day as 1 and a half day as 0.5", () => {
    expect(count("2026-12-21", "2026-12-21")).toBe(1);
    expect(count("2026-12-21", "2026-12-21", true)).toBe(0.5);
  });
  it("ignores half day when the request covers several days", () => expect(count("2026-12-21", "2026-12-22", true)).toBe(2));
  it("is 0 for a weekend, a holiday, or an end before the start", () => {
    expect(count("2026-12-26", "2026-12-27")).toBe(0);
    expect(count("2026-12-25", "2026-12-25", true)).toBe(0);
    expect(count("2026-12-29", "2026-12-24")).toBe(0);
  });
  it("works across a new year", () => expect(count("2026-12-31", "2027-01-04")).toBe(3));
  it("follows the company's own work week", () => {
    expect(countLeaveDays("2026-12-26", "2026-12-26", false, { ...settings, workDays: [1, 2, 3, 4, 5, 6] }, holidays)).toBe(1);
  });
});

describe("leaveBalance", () => {
  it("holds back approved and pending days, but not rejected or cancelled ones", () => {
    const state = company({
      leaves: [
        leave({ id: "a", days: 2 }),
        leave({ id: "b", days: 0.5, status: "pending" }),
        leave({ id: "c", days: 5, status: "rejected" }),
        leave({ id: "d", days: 5, status: "cancelled" }),
      ],
    });
    expect(leaveBalance(state, "emp", "cl")).toEqual({ quota: 12, used: 2, pending: 0.5, available: 9.5 });
  });
  it("keeps leave types and people separate", () => {
    const state = company({ leaves: [leave({ typeId: "sl" }), leave({ id: "x", employeeId: "other" })] });
    expect(leaveBalance(state, "emp", "cl").available).toBe(12);
  });
});

describe("attendance status", () => {
  const monday = "2026-12-21";
  const evening = atTime(monday, "20:00");
  const clockedIn = (time: string, mode: AttendanceRecord["mode"] = "office") =>
    company({ attendance: [{ id: "a", employeeId: "emp", date: monday, clockIn: atTime(monday, time).toISOString(), clockOut: null, mode }] });

  it("allows the full grace period, then marks late", () => {
    expect(isLate(atTime(monday, "09:45").toISOString(), settings)).toBe(false);
    expect(isLate(atTime(monday, "09:46").toISOString(), settings)).toBe(true);
  });
  it("shows present, late and remote", () => {
    expect(dayStatus(clockedIn("09:30"), "emp", monday, evening)).toBe("present");
    expect(dayStatus(clockedIn("10:30"), "emp", monday, evening)).toBe("late");
    expect(dayStatus(clockedIn("09:30", "remote"), "emp", monday, evening)).toBe("remote");
  });
  it("only marks someone absent once the day is over", () => {
    expect(dayStatus(company(), "emp", monday, evening)).toBe("not_in");
    expect(dayStatus(company(), "emp", monday, atTime("2026-12-22", "09:00"))).toBe("absent");
  });
  it("shows weekends, holidays and future days", () => {
    expect(dayStatus(company(), "emp", "2026-12-26", evening)).toBe("weekend");
    expect(dayStatus(company(), "emp", "2026-12-25", evening)).toBe("holiday");
    expect(dayStatus(company(), "emp", "2026-12-23", evening)).toBe("upcoming");
  });
  it("shows approved leave, but not pending leave", () => {
    const at = atTime("2026-12-23", "09:00");
    expect(dayStatus(company({ leaves: [leave()] }), "emp", monday, at)).toBe("on_leave");
    expect(dayStatus(company({ leaves: [leave({ status: "pending" })] }), "emp", monday, at)).toBe("absent");
  });
});

describe("permissions", () => {
  const report = employee("emp", "mgr");
  const outsider = employee("other", "admin");

  it("lets managers approve only their own reports, and employees approve nobody", () => {
    expect(canApproveFor(company(), "manager", "mgr", report)).toBe(true);
    expect(canApproveFor(company(), "manager", "mgr", outsider)).toBe(false);
    expect(canApproveFor(company(), "employee", "emp", outsider)).toBe(false);
  });
  it("never lets anyone approve their own leave, not even an admin", () => {
    expect(canApproveFor(company(), "admin", "admin", employee("admin"))).toBe(false);
    expect(canApproveFor(company(), "manager", "mgr", employee("mgr", "mgr"))).toBe(false);
  });
  it("shows private details to the person, their manager and admins only", () => {
    expect(canViewPrivate("employee", "emp", report)).toBe(true);
    expect(canViewPrivate("manager", "mgr", report)).toBe(true);
    expect(canViewPrivate("admin", "admin", report)).toBe(true);
    expect(canViewPrivate("manager", "mgr", outsider)).toBe(false);
    expect(canViewPrivate("employee", "other", report)).toBe(false);
  });
  it("gives each role the right approvals inbox and team", () => {
    const leaves = [leave({ status: "pending" }), leave({ id: "l2", employeeId: "other", status: "pending" }), leave({ id: "l3" })];
    const as = (role: "admin" | "manager" | "employee", userId: string) => company({ leaves, session: { role, userId } });
    expect(pendingApprovals(as("admin", "admin")).map((l) => l.id)).toEqual(["l1", "l2"]);
    expect(pendingApprovals(as("manager", "mgr")).map((l) => l.id)).toEqual(["l1"]);
    expect(pendingApprovals(as("employee", "emp"))).toEqual([]);
    expect(myTeam(as("manager", "mgr")).map((e) => e.id)).toEqual(["emp"]);
    expect(myTeam(as("employee", "emp"))).toEqual([]);
  });
});
