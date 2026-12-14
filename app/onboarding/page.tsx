import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { AuthProvider } from "@/components/auth/auth-provider";
import { OnboardingForm } from "@/components/auth/onboarding-form";
import { Logo } from "@/components/shell/logo";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { Card, CardBody } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { sanitizeNextPath } from "@/lib/auth/shared";
import { getAuthUser } from "@/lib/supabase/server";

type OnboardingPageProps = {
  searchParams: Promise<{ next?: string }>;
};

async function OnboardingGate({ searchParams }: OnboardingPageProps) {
  await connection();
  const params = await searchParams;
  const nextPath = sanitizeNextPath(params.next, "/app");
  const user = await getAuthUser();

  if (!user) {
    redirect("/login?next=%2Fonboarding");
  }

  if (user.profileCompleted) {
    redirect(nextPath);
  }

  return (
    <AuthProvider user={user} isDemo={false}>
      <OnboardingForm nextPath={nextPath} />
    </AuthProvider>
  );
}

function OnboardingSkeleton() {
  return (
    <Card className="w-full max-w-xl">
      <CardBody className="space-y-4 pt-6">
        <div className="flex items-center gap-3">
          <Skeleton className="size-12 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-4 w-52" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
        </div>
        <Skeleton className="ml-auto h-9 w-40" />
      </CardBody>
    </Card>
  );
}

export default function OnboardingPage({ searchParams }: OnboardingPageProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 lg:px-6">
        <Logo href="/" />
        <ThemeToggle />
      </header>
      <main className="flex flex-1 items-center justify-center px-4 pb-16">
        <Suspense fallback={<OnboardingSkeleton />}>
          <OnboardingGate searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
