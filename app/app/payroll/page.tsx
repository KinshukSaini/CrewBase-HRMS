import { Wallet } from "lucide-react";
import { PageHeader } from "@/components/shell/page-header";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

export default function PayrollPage() {
  return (
    <>
      <PageHeader title="Payroll" description="Salary runs, payslips and statutory filings." />
      <Card>
        <EmptyState
          icon={Wallet}
          title="Payroll is coming soon"
          description="Run payroll from the attendance and leave data you already have here, with PF, ESI, PT and TDS handled."
        />
      </Card>
    </>
  );
}

// Screens render in the browser from demo data kept in localStorage.
export const instant = false;
