export type Role = "admin" | "manager" | "employee";
export type EmployeeStatus = "active" | "inactive";
export type LeaveStatus = "pending" | "approved" | "rejected" | "cancelled";
export type WorkMode = "office" | "remote";

/** Dates are local "YYYY-MM-DD" strings; timestamps are ISO strings. */
export type Employee = {
  id: string;
  code: string;
  name: string;
  email: string;
  phone: string;
  title: string;
  department: string;
  location: string;
  managerId: string | null;
  joinDate: string;
  birthday: string; // "MM-DD"
  status: EmployeeStatus;
  avatarUrl?: string | null;
};

export type AttendanceRecord = {
  id: string;
  employeeId: string;
  date: string;
  clockIn: string;
  clockOut: string | null;
  mode: WorkMode;
};

export type LeaveType = { id: string; name: string; quota: number };

export type LeaveRequest = {
  id: string;
  employeeId: string;
  typeId: string;
  from: string;
  to: string;
  halfDay: boolean;
  days: number;
  reason: string;
  status: LeaveStatus;
  appliedAt: string;
  decidedBy?: string;
};

export type Holiday = { date: string; name: string };

export type Settings = {
  companyName: string;
  shiftStart: string; // "HH:MM"
  shiftEnd: string;
  graceMinutes: number;
  workDays: number[]; // 0 = Sunday
};

export type DemoState = {
  version: number;
  employees: Employee[];
  attendance: AttendanceRecord[];
  leaveTypes: LeaveType[];
  leaves: LeaveRequest[];
  holidays: Holiday[];
  settings: Settings;
  session: { role: Role; userId: string };
};

export type DayStatus = "present" | "late" | "remote" | "on_leave" | "absent" | "not_in" | "weekend" | "holiday" | "upcoming";
