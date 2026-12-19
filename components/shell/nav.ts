import { Briefcase, CalendarDays, Clock, LayoutGrid, Settings, Users, Wallet } from "lucide-react";

export const navItems = [
  { href: "/app", label: "Home", icon: LayoutGrid },
  { href: "/app/people", label: "People", icon: Users },
  { href: "/app/attendance", label: "Attendance", icon: Clock },
  { href: "/app/leave", label: "Leave", icon: CalendarDays },
  { href: "/app/hiring", label: "Hiring", icon: Briefcase, staffOnly: true },
  { href: "/app/payroll", label: "Payroll", icon: Wallet, soon: true },
  { href: "/app/settings", label: "Settings", icon: Settings, adminOnly: true },
] as const;
