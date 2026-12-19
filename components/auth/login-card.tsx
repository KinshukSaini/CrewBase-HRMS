"use client";

import { AlertCircle, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { LogoMark } from "@/components/shell/logo";
import { Button, buttonClass } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

type LoginCardProps = {
  nextPath: string;
  initialError?: string;
  isConfigured: boolean;
  demoEnabled: boolean;
};

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 shrink-0" aria-hidden="true">
      <path
        fill="currentColor"
        d="M21.8 12.23c0-.7-.06-1.38-.18-2.03H12v3.84h5.49a4.7 4.7 0 0 1-2.04 3.08v2.56h3.3c1.93-1.78 3.05-4.4 3.05-7.45Z"
      />
      <path
        fill="currentColor"
        d="M12 22c2.75 0 5.06-.91 6.75-2.47l-3.3-2.56c-.91.61-2.08.98-3.45.98-2.65 0-4.9-1.79-5.7-4.2H2.89v2.64A10 10 0 0 0 12 22Z"
      />
      <path
        fill="currentColor"
        d="M6.3 13.75A6.01 6.01 0 0 1 5.98 12c0-.61.11-1.2.32-1.75V7.61H2.89A10 10 0 0 0 2 12c0 1.61.39 3.14 1.09 4.39l3.21-2.64Z"
      />
      <path
        fill="currentColor"
        d="M12 6.05c1.5 0 2.84.51 3.9 1.52l2.92-2.92C17.05 3 14.75 2 12 2A10 10 0 0 0 2.89 7.61l3.41 2.64c.8-2.41 3.05-4.2 5.7-4.2Z"
      />
    </svg>
  );
}

export function LoginCard({ nextPath, initialError, isConfigured, demoEnabled }: LoginCardProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError ?? null);

  async function handleGoogleSignIn() {
    setError(null);
    const supabase = createClient();
    if (!supabase) {
      setError("Google sign-in is not configured yet. Add Supabase keys to .env.local.");
      return;
    }

    setLoading(true);
    const redirectUrl = new URL("/auth/callback", window.location.origin);
    redirectUrl.searchParams.set("next", nextPath);

    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: redirectUrl.toString(),
        queryParams: {
          access_type: "offline",
          prompt: "select_account",
        },
      },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-sm">
      <CardBody className="pt-6">
        <div className="flex flex-col items-center text-center">
          <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft">
            <LogoMark className="size-6" />
          </span>
          <h1 className="mt-4 text-xl font-semibold tracking-tight">Sign in to Crewbase</h1>
          <p className="mt-1 text-muted">Use your Google account to open your workspace.</p>
        </div>

        {error && (
          <div className="mt-5 flex items-start gap-2 rounded-lg bg-danger-soft px-3 py-2.5 text-xs text-danger" role="alert">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {!isConfigured && !error && (
          <div className="mt-5 rounded-lg bg-warning-soft px-3 py-2.5 text-xs text-warning">
            Add <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to <code className="font-mono">.env.local</code> to enable Google login.
          </div>
        )}

        <div className="mt-6 space-y-3">
          <Button
            type="button"
            className="w-full"
            onClick={handleGoogleSignIn}
            disabled={loading || !isConfigured}
          >
            <GoogleIcon />
            {loading ? "Redirecting to Google..." : "Continue with Google"}
          </Button>

          {demoEnabled && (
            <>
              <div className="relative py-1">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-surface px-2 text-muted">or</span>
                </div>
              </div>

              <Link href="/demo" className={cn(buttonClass("secondary"), "w-full")}>
                Preview demo workspace
                <ArrowRight className="size-4" />
              </Link>
            </>
          )}
        </div>

        <p className="mt-5 text-center text-xs text-muted">
          By signing in, you agree to keep your team data safe and private.
        </p>
      </CardBody>
    </Card>
  );
}

