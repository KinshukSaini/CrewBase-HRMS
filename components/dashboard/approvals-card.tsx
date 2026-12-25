"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useDemo } from "@/components/demo-provider";
import { LeaveRow } from "@/components/leave/leave-row";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { pendingApprovals } from "@/lib/logic";

export function ApprovalsCard() {
  const items = pendingApprovals(useDemo());
  return (
    <Card data-tour="approvals">
      <CardHeader
        title="Waiting for you"
        description={items.length ? `${items.length} ${items.length === 1 ? "request needs" : "requests need"} a decision` : undefined}
        action={<Link href="/app/leave" className="text-sm font-medium text-primary hover:underline">View all</Link>}
      />
      {items.length === 0 ? (
        <EmptyState icon={Check} title="All caught up" description="New leave requests will show up here." />
      ) : (
        <ul className="divide-y divide-border border-t border-border">
          {items.slice(0, 4).map((l) => <LeaveRow key={l.id} leave={l} mode="approve" />)}
        </ul>
      )}
    </Card>
  );
}
