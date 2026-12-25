import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { AuthProvider } from "@/components/auth/auth-provider";
import { DemoProvider } from "@/components/demo-provider";
import { Sidebar } from "@/components/shell/sidebar";
import { Topbar } from "@/components/shell/topbar";
import { TourProvider } from "@/components/tour/tour-provider";
import { Skeleton } from "@/components/ui/skeleton";
import { isDemoEnabled } from "@/lib/auth/demo";
import { DEMO_COOKIE } from "@/lib/auth/shared";
import { getAuthUser } from "@/lib/supabase/server";

async function AppAuthShell({ children }: { children: React.ReactNode }) {
  await connection();
  const [user, cookieStore] = await Promise.all([getAuthUser(), cookies()]);
  const isDemo = isDemoEnabled() && cookieStore.get(DEMO_COOKIE)?.value === "1";

  if (!user && !isDemo) {
    redirect("/login");
  }

  if (user && !user.profileCompleted) {
    redirect("/onboarding");
  }

  return (
    <AuthProvider user={user} isDemo={isDemo}>
      <DemoProvider>
        <TourProvider>
          <Sidebar />
          <div className="lg:pl-60">
            <Topbar />
            <main className="mx-auto max-w-6xl px-4 py-6 lg:px-6 lg:py-8">{children}</main>
          </div>
        </TourProvider>
      </DemoProvider>
    </AuthProvider>
  );
}

function AppShellSkeleton() {
  return (
    <div className="min-h-screen lg:pl-60" aria-busy="true" aria-label="Loading workspace">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 lg:px-6 lg:py-8">
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-36" />
          ))}
        </div>
        <Skeleton className="h-72" />
      </div>
    </div>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <Suspense fallback={<AppShellSkeleton />}>
        <AppAuthShell>{children}</AppAuthShell>
      </Suspense>
    </div>
  );
}
