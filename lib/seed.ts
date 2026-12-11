// Builds a realistic demo company relative to "today", so the demo always looks current.
import { addDays, atTime, eachDay, toDay } from "./dates";
import { countLeaveDays, isWorkday } from "./logic";
import type { AttendanceRecord, DemoState, Employee, Holiday, LeaveRequest, Settings } from "./types";

export const DEMO_VERSION = 1;
export const DEMO_USERS = { admin: "e2", manager: "e3", employee: "e5" } as const;

// Deterministic pseudo-random numbers so the demo looks the same on every reset.
function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}

type Row = [string, string, string, string, string, string | null, string];
const people: Row[] = [
  ["Aditya Kapoor", "Founder & CEO", "Leadership", "Bengaluru", "2022-04-01", null, "03-14"],
  ["Ananya Rao", "HR & Operations Lead", "People", "Bengaluru", "2023-01-12", "e1", "07-22"],
  ["Rohan Mehta", "Engineering Manager", "Engineering", "Bengaluru", "2023-03-03", "e1", "TODAY"],
  ["Priya Nair", "Senior Frontend Engineer", "Engineering", "Remote", "2023-07-18", "e3", "11-02"],
  ["Karan Singh", "Backend Engineer", "Engineering", "Pune", "2023-10-02", "e3", "05-09"],
  ["Fatima Sheikh", "QA Engineer", "Engineering", "Bengaluru", "2024-11-11", "e3", "SOON"],
  ["Nikhil Verma", "DevOps Engineer", "Engineering", "Pune", "2025-01-20", "e3", "09-30"],
  ["Meera Iyer", "Product Designer", "Design", "Bengaluru", "2024-01-15", "e1", "02-18"],
  ["Ishita Bose", "Sales Lead", "Sales", "Mumbai", "2023-06-05", "e1", "12-29"],
  ["Arjun Das", "Account Executive", "Sales", "Mumbai", "2024-04-01", "e9", "08-08"],
  ["Sneha Kulkarni", "Customer Success Manager", "Sales", "Pune", "2024-05-20", "e9", "04-25"],
  ["Vikram Joshi", "Finance Manager", "Finance", "Mumbai", "2024-08-08", "e1", "06-17"],
  ["Dev Patel", "Marketing Associate", "Marketing", "Remote", "2025-02-06", "e1", "10-11"],
];

function holidaysFor(year: number): Holiday[] {
  return [
    ["01-01", "New Year's Day"],
    ["01-26", "Republic Day"],
    ["05-01", "Labour Day"],
    ["08-15", "Independence Day"],
    ["10-02", "Gandhi Jayanti"],
    ["12-25", "Christmas"],
  ].map(([md, name]) => ({ date: `${year}-${md}`, name }));
}

export function createSeed(now: Date): DemoState {
  const today = toDay(now);
  const mmdd = (day: string) => day.slice(5);
  const settings: Settings = { companyName: "Brightleaf Labs", shiftStart: "09:30", shiftEnd: "18:30", graceMinutes: 15, workDays: [1, 2, 3, 4, 5] };
  const holidays = [...holidaysFor(now.getFullYear()), ...holidaysFor(now.getFullYear() + 1)];

  const employees: Employee[] = people.map(([name, title, department, location, joinDate, managerId, bday], i) => {
    const first = name.split(" ")[0].toLowerCase();
    const birthday = bday === "TODAY" ? mmdd(today) : bday === "SOON" ? mmdd(addDays(today, 3)) : bday;
    return {
      id: `e${i + 1}`, code: `BL-${String(i + 1).padStart(3, "0")}`, name, title, department, location, joinDate, managerId, birthday,
      email: `${first}@brightleaf.in`, phone: `+91 98${String(45012300 + i * 7919).slice(0, 8)}`, status: "active",
    };
  });

  const types = [
    { id: "cl", name: "Casual leave", quota: 12 },
    { id: "sl", name: "Sick leave", quota: 8 },
    { id: "el", name: "Earned leave", quota: 18 },
  ];

  const leave = (id: string, employeeId: string, typeId: string, fromOff: number, toOff: number, reason: string, status: LeaveRequest["status"], halfDay = false): LeaveRequest => {
    const from = addDays(today, fromOff), to = addDays(today, toOff);
    return { id, employeeId, typeId, from, to, halfDay, reason, status, days: countLeaveDays(from, to, halfDay, settings, holidays) || 1,
      appliedAt: atTime(addDays(today, Math.min(fromOff, 0) - 3), "11:00").toISOString(), decidedBy: status === "pending" ? undefined : "e3" };
  };
  const leaves: LeaveRequest[] = [
    leave("l1", "e8", "el", -1, 2, "Family function in Chennai", "approved"),
    leave("l2", "e6", "sl", 0, 0, "Fever, resting at home", "approved"),
    leave("l3", "e5", "cl", 7, 8, "Sister's wedding in Jaipur", "pending"),
    leave("l4", "e4", "el", 13, 18, "Year-end trip with family", "pending"),
    leave("l5", "e10", "sl", 3, 3, "Doctor's appointment", "pending", true),
    leave("l6", "e13", "cl", -9, -9, "Personal work", "rejected"),
    leave("l7", "e7", "cl", -12, -12, "Moving house", "approved"),
    leave("l8", "e5", "sl", -20, -19, "Viral infection", "approved"),
    leave("l9", "e11", "el", -6, -5, "Visiting parents", "approved"),
  ];

  const rand = rng(42);
  const attendance: AttendanceRecord[] = [];
  const demoUsers: string[] = Object.values(DEMO_USERS);
  for (const day of eachDay(addDays(today, -45), today)) {
    if (!isWorkday(day, settings, holidays)) continue;
    for (const e of employees) {
      const onLeave = leaves.some((l) => l.employeeId === e.id && l.status === "approved" && l.from <= day && l.to >= day);
      if (onLeave || new Date(e.joinDate) > atTime(day, "00:00")) continue;
      const r = rand();
      if (r < 0.03) continue; // absent
      if (day === today && demoUsers.includes(e.id)) continue; // leave today's clock-in for the live demo
      const inAt = atTime(day, "09:00");
      inAt.setMinutes(inAt.getMinutes() + Math.floor(rand() * 40) + (r > 0.9 ? 40 : -15));
      if (day === today && inAt > now) continue;
      const outAt = new Date(inAt.getTime() + (8.5 + rand()) * 3600000);
      attendance.push({
        id: `a-${e.id}-${day}`, employeeId: e.id, date: day, clockIn: inAt.toISOString(),
        clockOut: day === today ? null : outAt.toISOString(),
        mode: e.location === "Remote" || rand() < 0.12 ? "remote" : "office",
      });
    }
  }

  return { version: DEMO_VERSION, employees, attendance, leaveTypes: types, leaves, holidays, settings, session: { role: "admin", userId: DEMO_USERS.admin } };
}
