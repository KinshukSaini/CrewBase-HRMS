// A tiny company with fixed dates. December 2026: the 21st is a Monday, Christmas is a Friday.
import type { DemoState, Employee, LeaveRequest } from "@/lib/types";

export function employee(id: string, managerId: string | null = null): Employee {
  return {
    id, managerId, code: id, name: `Person ${id}`, email: `${id}@test.in`, phone: "", title: "Engineer", department: "Engineering",
    location: "Pune", joinDate: "2024-01-01", birthday: "01-01", status: "active",
  };
}

export function leave(over: Partial<LeaveRequest> = {}): LeaveRequest {
  return {
    id: "l1", employeeId: "emp", typeId: "cl", from: "2026-12-21", to: "2026-12-22", halfDay: false, days: 2,
    reason: "Trip", status: "approved", appliedAt: "2026-12-01T05:00:00.000Z", ...over,
  };
}

export function company(over: Partial<DemoState> = {}): DemoState {
  return {
    version: 1,
    employees: [employee("admin"), employee("mgr", "admin"), employee("emp", "mgr"), employee("other", "admin")],
    attendance: [],
    leaveTypes: [{ id: "cl", name: "Casual leave", quota: 12 }, { id: "sl", name: "Sick leave", quota: 8 }],
    leaves: [],
    holidays: [{ date: "2026-12-25", name: "Christmas" }],
    settings: { companyName: "Test", shiftStart: "09:30", shiftEnd: "18:30", graceMinutes: 15, workDays: [1, 2, 3, 4, 5] },
    session: { role: "admin", userId: "admin" },
    ...over,
  };
}
