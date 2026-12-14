"use client";

import { ArrowLeft, Cake, Briefcase, Mail, MapPin, Pencil, Phone, UserX, UserCheck, Users } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { MonthCalendar } from "@/components/attendance/month-calendar";
import { useDemo, useMe, useNow } from "@/components/demo-provider";
import { LeaveBalances } from "@/components/leave/leave-balances";
import { EmployeeFormDialog } from "@/components/people/employee-form";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { updateEmployee } from "@/lib/actions";
import { formatDay, toDay } from "@/lib/dates";
import { canViewPrivate, dayStatus, directReports, employeeById } from "@/lib/logic";
import { dayStatusUi } from "@/lib/status-ui";

function tenure(joinDate: string, now: Date) {
  const months = (now.getFullYear() - Number(joinDate.slice(0, 4))) * 12 + now.getMonth() - (Number(joinDate.slice(5, 7)) - 1);
  const y = Math.floor(months / 12), m = months % 12;
  return [y && `${y} yr`, m && `${m} mo`].filter(Boolean).join(" ") || "New joiner";
}

export function ProfileView() {
  const { id } = useParams<{ id: string }>();
  const state = useDemo();
  const { role, me } = useMe();
  const now = useNow();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const emp = employeeById(state, id);

  if (!emp) {
    return <Card><EmptyState icon={Users} title="Employee not found" description="They may have been removed from this workspace."
      action={<Link href="/app/people" className="font-medium text-primary hover:underline">Back to people</Link>} /></Card>;
  }

  const manager = employeeById(state, emp.managerId);
  const reports = directReports(state, emp.id);
  const st = dayStatusUi[dayStatus(state, emp.id, toDay(now), now)];
  const isMe = emp.id === me.id;
  const canSeePrivate = canViewPrivate(role, me.id, emp);
  const canEdit = isMe || role === "admin";
  const joinedLabel = emp.joinDate
    ? `${formatDay(emp.joinDate, { day: "numeric", month: "short", year: "numeric" })} · ${tenure(emp.joinDate, now)}`
    : "Not set";
  const birthdayLabel = emp.birthday
    ? formatDay(`2000-${emp.birthday}`, { day: "numeric", month: "long" })
    : "Not set";

  function toggleActive() {
    if (!emp) return;
    const next = emp.status === "active" ? "inactive" : "active";
    updateEmployee(emp.id, { status: next });
    toast(next === "inactive" ? `${emp.name} deactivated` : `${emp.name} reactivated`);
  }

  return (
    <>
      <Link href="/app/people" className="mb-4 inline-flex items-center gap-1.5 text-muted hover:text-foreground">
        <ArrowLeft className="size-4" /> People
      </Link>
      <Card className="p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <Avatar name={emp.name} src={emp.avatarUrl} size="lg" />
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">{emp.name}</h1>
              {emp.status === "inactive" ? <Badge>Inactive</Badge> : <Badge tone={st.tone} dot>{st.label}</Badge>}
            </div>
            <p className="mt-0.5 text-muted">{emp.title} · {emp.department} · {emp.code}</p>
          </div>
          {canEdit && (
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setEditing(true)}>
                <Pencil className="size-4" /> {isMe ? "Edit profile" : "Edit"}
              </Button>
              {role === "admin" && !isMe && (
                <Button variant="secondary" onClick={toggleActive}>
                  {emp.status === "active" ? <><UserX className="size-4" /> Deactivate</> : <><UserCheck className="size-4" /> Reactivate</>}
                </Button>
              )}
            </div>
          )}
        </div>
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="space-y-4">
          <Card>
            <CardHeader title="Details" />
            <CardBody className="space-y-3">
              <Row icon={<Mail className="size-4" />} label="Email" value={emp.email} />
              {canSeePrivate && <Row icon={<Phone className="size-4" />} label="Phone" value={emp.phone || "—"} />}
              <Row icon={<MapPin className="size-4" />} label="Location" value={emp.location || "—"} />
              <Row icon={<Briefcase className="size-4" />} label="Joined" value={joinedLabel} />
              <Row icon={<Cake className="size-4" />} label="Birthday" value={birthdayLabel} />
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Team" />
            <CardBody className="space-y-3">
              <p className="text-xs font-medium text-muted">Reports to</p>
              {manager ? <PersonLink id={manager.id} name={manager.name} sub={manager.title} src={manager.avatarUrl} /> : <p className="text-muted">No manager</p>}
              {reports.length > 0 && (
                <>
                  <p className="pt-2 text-xs font-medium text-muted">Direct reports ({reports.length})</p>
                  {reports.map((r) => <PersonLink key={r.id} id={r.id} name={r.name} sub={r.title} src={r.avatarUrl} />)}
                </>
              )}
            </CardBody>
          </Card>
        </div>
        <div className="space-y-4 lg:col-span-2">
          {canSeePrivate && <LeaveBalances employeeId={emp.id} />}
          <Card>
            <CardHeader title="Attendance" description="Hover a day for clock-in time" />
            <CardBody>
              {canSeePrivate ? <MonthCalendar employeeId={emp.id} /> : <p className="text-muted">Only their manager and HR can see this attendance.</p>}
            </CardBody>
          </Card>
        </div>
      </div>
      <EmployeeFormDialog open={editing} onClose={() => setEditing(false)} employee={emp} />
    </>
  );
}

function Row({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 text-muted">{icon}</span>
      <div className="min-w-0">
        <p className="text-xs text-muted">{label}</p>
        <p className="truncate">{value}</p>
      </div>
    </div>
  );
}

function PersonLink({ id, name, sub, src }: { id: string; name: string; sub: string; src?: string | null }) {
  return (
    <Link href={`/app/people/${id}`} className="-mx-2 flex items-center gap-3 rounded-lg p-2 hover:bg-subtle">
      <Avatar name={name} src={src} size="sm" />
      <span className="min-w-0">
        <span className="block truncate font-medium">{name}</span>
        <span className="block truncate text-xs text-muted">{sub}</span>
      </span>
    </Link>
  );
}
