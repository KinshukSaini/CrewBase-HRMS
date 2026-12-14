"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import type { AuthUser, ProfileFields } from "@/lib/auth/shared";
import { createClient } from "@/lib/supabase/client";

type UpdateProfileResult = { ok: true; user: AuthUser } | { ok: false; error: string };

type AuthContextValue = {
  user: AuthUser | null;
  isDemo: boolean;
  signingOut: boolean;
  signOut: () => Promise<void>;
  updateProfile: (input: ProfileFields) => Promise<UpdateProfileResult>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  user: initialUser,
  isDemo,
  children,
}: {
  user: AuthUser | null;
  isDemo: boolean;
  children: ReactNode;
}) {
  const router = useRouter();
  const baseId = initialUser?.id ?? null;
  const [override, setOverride] = useState<{ baseId: string | null; value: AuthUser | null } | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const user = override && override.baseId === baseId ? override.value : initialUser;

  const signOut = useCallback(async () => {
    setSigningOut(true);
    try {
      const supabase = createClient();
      if (supabase) {
        await supabase.auth.signOut();
      }
      await fetch("/auth/signout", {
        method: "POST",
        headers: { accept: "application/json" },
      });
      setOverride({ baseId, value: null });
      router.push("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }, [baseId, router]);

  const updateProfile = useCallback(
    async (input: ProfileFields): Promise<UpdateProfileResult> => {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(input),
      });
      const payload = (await res.json().catch(() => null)) as { user?: AuthUser; error?: string } | null;
      if (!res.ok || !payload?.user) {
        return { ok: false, error: payload?.error ?? "Could not save profile." };
      }
      setOverride({ baseId, value: payload.user });
      router.refresh();
      return { ok: true, user: payload.user };
    },
    [baseId, router],
  );

  return (
    <AuthContext.Provider value={{ user, isDemo, signingOut, signOut, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
