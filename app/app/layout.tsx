import { DemoProvider } from "@/components/demo-provider";
import { Sidebar } from "@/components/shell/sidebar";
import { Topbar } from "@/components/shell/topbar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <DemoProvider>
        <Sidebar />
        <div className="lg:pl-60">
          <Topbar />
          <main className="mx-auto max-w-6xl px-4 py-6 lg:px-6 lg:py-8">{children}</main>
        </div>
      </DemoProvider>
    </div>
  );
}
