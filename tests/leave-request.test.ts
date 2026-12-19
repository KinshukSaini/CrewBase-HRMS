import { describe, expect, it } from "vitest";
import { validateLeave, type LeaveInput } from "@/lib/actions";
import { company, leave } from "./fixtures";

const request = (over: Partial<LeaveInput> = {}): LeaveInput => ({
  employeeId: "emp", typeId: "cl", from: "2026-12-21", to: "2026-12-22", halfDay: false, reason: "Family trip", ...over,
});

describe("validateLeave", () => {
  it("accepts a normal request and counts its days", () => expect(validateLeave(company(), request())).toEqual({ days: 2 }));
  it("rejects missing or backwards dates", () => {
    expect(validateLeave(company(), request({ from: "" })).error).toMatch(/pick the dates/i);
    expect(validateLeave(company(), request({ to: "2026-12-20" })).error).toMatch(/before start/i);
  });
  it("rejects dates that are all weekends or holidays", () => {
    expect(validateLeave(company(), request({ from: "2026-12-25", to: "2026-12-27" })).error).toMatch(/weekends or holidays/i);
  });
  it("rejects overlap with pending or approved leave, even by one day", () => {
    for (const status of ["pending", "approved"] as const) {
      const state = company({ leaves: [leave({ status, from: "2026-12-22", to: "2026-12-23" })] });
      expect(validateLeave(state, request()).error).toMatch(/already have leave/i);
    }
  });
  it("allows dates freed by a rejected or cancelled request, and other people's dates", () => {
    const leaves = [leave({ status: "rejected" }), leave({ id: "b", status: "cancelled" }), leave({ id: "c", employeeId: "other" })];
    expect(validateLeave(company({ leaves }), request()).error).toBeUndefined();
  });
  it("allows using exactly the last days, but not more", () => {
    const used = (days: number) => company({ leaves: [leave({ from: "2026-01-05", to: "2026-01-19", days })] });
    expect(validateLeave(used(10), request()).error).toBeUndefined();
    expect(validateLeave(used(10.5), request()).error).toMatch(/only 1.5 days/i);
  });
  it("needs a real reason", () => expect(validateLeave(company(), request({ reason: "   " })).error).toMatch(/reason/i));
});
