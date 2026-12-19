import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { LoginCard } from "@/components/auth/login-card";
import { Logo } from "@/components/shell/logo";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { Card, CardBody } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { isDemoEnabled } from "@/lib/auth/demo";
import { sanitizeNextPath } from "@/lib/auth/shared";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getAuthUser } from "@/lib/supabase/server";

type LoginPageProps = {
  searchParams: Promise<{ next?: string; error?: string }>;
};

async function LoginGate({ searchParams }: LoginPageProps) {
  await connection();
  const params = await searchParams;
  const nextPath = sanitizeNextPath(params.next, "/app");
  const user = await getAuthUser();

  if (user) {
    redirect(nextPath);
  }

  return (
    <LoginCard
      nextPath={nextPath}
      initialError={params.error}
      isConfigured={isSupabaseConfigured()}
      demoEnabled={isDemoEnabled()}
    />
  );
}

function LoginSkeleton() {
  return (
    <Card className="w-full max-w-sm">
      <CardBody className="space-y-4 pt-6">
        <div className="flex flex-col items-center space-y-2">
          <Skeleton className="size-11 rounded-xl" />
          <Skeleton className="h-6 w-44" />
          <Skeleton className="h-4 w-56" />
        </div>
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-full" />
      </CardBody>
    </Card>
  );
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 lg:px-6">
        <Logo href="/" />
        <ThemeToggle />
      </header>
      <main className="flex flex-1 items-center justify-center px-4 pb-16">
        <Suspense fallback={<LoginSkeleton />}>
          <LoginGate searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}

