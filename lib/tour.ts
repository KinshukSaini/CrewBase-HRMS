// Product tour: what each step says, who sees it, and where its popup goes. The UI is in components/tour.
import type { Role } from "./types";

export type TourStep = {
  id: string;
  path: string;
  /** data-tour names to highlight; the first one visible is used. None = popup in the middle of the screen. */
  targets: string[];
  title: string;
  body: string;
  roles?: Role[];
  demoOnly?: boolean;
};

const STAFF: Role[] = ["admin", "manager"];
const EMPLOYEE: Role[] = ["employee"];

const STEPS: TourStep[] = [
  { id: "welcome", path: "/app", targets: [], title: "Welcome to Crewbase", body: "HR, attendance and leave for growing teams. Here is a one-minute look around." },
  { id: "clock", path: "/app", targets: ["clock"], title: "Clock in with one click", body: "Pick office or remote and start your day. Late arrivals are marked for you, with a grace period." },
  { id: "approvals", path: "/app", targets: ["approvals"], roles: STAFF, title: "Decisions waiting for you", body: "Leave requests land here. Approve or reject them without leaving the page." },
  { id: "people", path: "/app/people", targets: ["people"], title: "Everyone in one place", body: "Search by name, title or ID, or filter by department. Click a person to see their profile." },
  { id: "attendance", path: "/app/attendance", targets: ["attendance"], roles: STAFF, title: "Attendance without spreadsheets", body: "See who is in today, or open the monthly register and download it for payroll." },
  { id: "my-attendance", path: "/app/attendance", targets: ["clock"], roles: EMPLOYEE, title: "Your attendance", body: "Your hours, late days and calendar for the month are all on this page." },
  { id: "leave", path: "/app/leave", targets: ["leave"], roles: STAFF, title: "Leave that adds up", body: "Your own leave, requests to approve and team history. Weekends and holidays are never counted as leave." },
  { id: "my-leave", path: "/app/leave", targets: ["leave-balances"], roles: EMPLOYEE, title: "Know what you have left", body: "Balances update as requests are approved. Weekends and holidays are never counted as leave." },
  { id: "hiring", path: "/app/hiring", targets: ["hiring"], roles: STAFF, title: "Shortlist with AI", body: "Describe the role in plain words. Every candidate gets a score, with what matches, what is missing and a quote from the resume." },
  { id: "roles", path: "/app", targets: ["roles", "menu"], demoOnly: true, title: "See it as someone else", body: "Use View as in the menu to switch between admin, manager and employee. Each one sees a different Crewbase." },
  { id: "done", path: "/app", targets: ["tour", "menu"], title: "That is the tour", body: "Take it again any time from the menu. Now have a look around." },
];

export function tourSteps(role: Role, isDemo: boolean) {
  return STEPS.filter((s) => (!s.roles || s.roles.includes(role)) && (!s.demoOnly || isDemo));
}

export type Box = { top: number; left: number; width: number; height: number };
type Size = { width: number; height: number };

const GAP = 14;
const EDGE = 16;

/** Puts the popup beside the highlighted area: below, above, right, then left. If nothing fits, it sits at the bottom of the screen. */
export function placePopup(target: Box | null, popup: Size, screen: Size): { top: number; left: number } {
  const maxTop = Math.max(EDGE, screen.height - popup.height - EDGE);
  const maxLeft = Math.max(EDGE, screen.width - popup.width - EDGE);
  const fit = (n: number, max: number) => Math.min(Math.max(n, EDGE), max);
  if (!target) return { top: Math.max(EDGE, (screen.height - popup.height) / 2), left: Math.max(EDGE, (screen.width - popup.width) / 2) };

  const below = target.top + target.height + GAP;
  const above = target.top - GAP - popup.height;
  const right = target.left + target.width + GAP;
  const left = target.left - GAP - popup.width;
  if (below <= maxTop) return { top: Math.max(EDGE, below), left: fit(target.left, maxLeft) };
  if (above >= EDGE) return { top: Math.min(above, maxTop), left: fit(target.left, maxLeft) };
  if (right <= maxLeft) return { top: fit(target.top, maxTop), left: right };
  if (left >= EDGE) return { top: fit(target.top, maxTop), left };
  return { top: maxTop, left: fit(target.left, maxLeft) };
}
