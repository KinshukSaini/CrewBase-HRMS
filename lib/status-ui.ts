import type { BadgeTone } from "@/components/ui/badge";
import type { DayStatus, LeaveStatus } from "./types";

export const dayStatusUi: Record<DayStatus, { label: string; tone: BadgeTone; cell: string }> = {
  present: { label: "Present", tone: "success", cell: "bg-success" },
  late: { label: "Late", tone: "warning", cell: "bg-warning" },
  remote: { label: "Remote", tone: "primary", cell: "bg-primary" },
  on_leave: { label: "On leave", tone: "info", cell: "bg-info" },
  absent: { label: "Absent", tone: "danger", cell: "bg-danger" },
  not_in: { label: "Not in yet", tone: "neutral", cell: "bg-subtle" },
  weekend: { label: "Weekend", tone: "neutral", cell: "bg-subtle" },
  holiday: { label: "Holiday", tone: "neutral", cell: "bg-border" },
  upcoming: { label: "—", tone: "neutral", cell: "bg-transparent border border-dashed border-border" },
};

export const leaveStatusUi: Record<LeaveStatus, { label: string; tone: BadgeTone }> = {
  pending: { label: "Pending", tone: "warning" },
  approved: { label: "Approved", tone: "success" },
  rejected: { label: "Rejected", tone: "danger" },
  cancelled: { label: "Cancelled", tone: "neutral" },
};
