"use client";

import { Download, Search, UserPlus, Users } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useDemo, useMe, useNow } from "@/components/demo-provider";
import { EmployeeFormDialog } from "@/components/people/employee-form";
import { PageHeader } from "@/components/shell/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { downloadCsv } from "@/lib/csv";
import { formatDay, toDay } from "@/lib/dates";
import { dayStatus, employeeById } from "@/lib/logic";
import { dayStatusUi } from "@/lib/status-ui";
import { cn } from "@/lib/utils";

export function PeopleView() {
  const state = useDemo();
  const { role } = useMe();
  const now = useNow();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [dept, setDept] = useState("All");
  const [showInactive, setShowInactive] = useState(false);
  const [adding, setAdding] = useState(false);
  const today = toDay(now);

  const departments = ["All", ...Array.from(new Set(state.employees.map((e) => e.department))).sort()];
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.employees.filter(
      (e) =>
        (showInactive || e.status === "active") &&
        (dept === "All" || e.department === dept) &&
        (!q || [e.name, e.title, e.email, e.code].some((f) => f.toLowerCase().includes(q))),
    );
  }, [state.employees, query, dept, showInactive]);

  function exportCsv() {
    if (role !== "admin") return; // contains phone numbers: HR only
    downloadCsv(`employees-${today}.csv`, [
      ["Code", "Name", "Email", "Phone", "Title", "Department", "Location", "Manager", "Joined", "Status"],
      ...rows.map((e) => [e.code, e.name, e.email, e.phone, e.title, e.department, e.location, employeeById(state, e.managerId)?.name ?? "", e.joinDate, e.status]),
    ]);
    toast(`Exported ${rows.length} people`);
  }

  return (
    <>
      <PageHeader
        title="People"
        description={`${state.employees.filter((e) => e.status === "active").length} active employees at ${state.settings.companyName}.`}
        action={
          <>
            {role === "admin" && (
              <>
                <Button variant="secondary" onClick={exportCsv}><Download className="size-4" /> Export</Button>
                <Button onClick={() => setAdding(true)}><UserPlus className="size-4" /> Add employee</Button>
              </>
            )}
          </>
        }
      />
      <Card>
        <div data-tour="people" className="flex flex-col gap-3 border-b border-border p-4 md:flex-row md:items-center">
          <Input className="md:w-72" icon={<Search className="size-4" />} placeholder="Search by name, title or ID" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Filter people" />
          <div className="flex flex-1 flex-wrap gap-1.5">
            {departments.map((d) => (
              <button key={d} onClick={() => setDept(d)} className={cn("rounded-full px-3 py-1 text-xs font-medium transition-colors duration-150", dept === d ? "bg-primary-soft text-primary" : "text-muted hover:bg-subtle")}>
                {d}
              </button>
            ))}
          </div>
          {role === "admin" && (
            <label className="flex items-center gap-2 text-xs text-muted">
              <input type="checkbox" checked={showInactive} onChange={(e) => setShowInactive(e.target.checked)} className="accent-primary" /> Show inactive
            </label>
          )}
        </div>

        {rows.length === 0 ? (
          <EmptyState icon={Users} title="No one matches" description="Try another name or department."
            action={<Button variant="secondary" size="sm" onClick={() => { setQuery(""); setDept("All"); }}>Clear filters</Button>} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-subtle text-xs text-muted">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Employee</th>
                  <th className="hidden px-4 py-2.5 font-medium md:table-cell">Department</th>
                  <th className="hidden px-4 py-2.5 font-medium lg:table-cell">Manager</th>
                  <th className="hidden px-4 py-2.5 font-medium lg:table-cell">Joined</th>
                  <th className="px-4 py-2.5 font-medium">Today</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((e) => {
                  const st = e.status === "inactive" ? null : dayStatusUi[dayStatus(state, e.id, today, now)];
                  return (
                    <tr key={e.id} className="relative transition-colors duration-150 hover:bg-subtle/60">
                      <td className="px-4 py-3">
                        <Link href={`/app/people/${e.id}`} className="flex items-center gap-3 after:absolute after:inset-0">
                          <Avatar name={e.name} src={e.avatarUrl} />
                          <div className="min-w-0">
                            <p className="font-medium">{e.name}</p>
                            <p className="truncate text-xs text-muted">{e.title} · {e.code}</p>
                          </div>
                        </Link>
                      </td>
                      <td className="hidden px-4 py-3 md:table-cell">{e.department}</td>
                      <td className="hidden px-4 py-3 text-muted lg:table-cell">{employeeById(state, e.managerId)?.name ?? "—"}</td>
                      <td className="hidden px-4 py-3 text-muted tabular-nums lg:table-cell">{e.joinDate ? formatDay(e.joinDate, { day: "2-digit", month: "short", year: "numeric" }) : "—"}</td>
                      <td className="px-4 py-3">{st ? <Badge tone={st.tone} dot>{st.label}</Badge> : <Badge>Inactive</Badge>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="border-t border-border px-4 py-3 text-xs text-muted">Showing {rows.length} of {state.employees.length} people</p>
      </Card>
      <EmployeeFormDialog open={adding} onClose={() => setAdding(false)} />
    </>
  );
}
