import { createServerClient } from "@supabase/ssr";
import type { User } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { AuthUser } from "@/lib/auth/shared";
import { getSupabaseEnv } from "./env";

/** Server Supabase client wired to Next.js request cookies. Returns null if env vars are unset. */
export async function createClient() {
  const env = getSupabaseEnv();
  if (!env) return null;

  const cookieStore = await cookies();

  return createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Server Components cannot mutate cookies directly; proxy.ts handles token refresh.
        }
      },
    },
  });
}

function readString(meta: Record<string, unknown> | undefined, key: string): string {
  const val = meta?.[key];
  return typeof val === "string" ? val.trim() : "";
}

export function toAuthUser(user: User): AuthUser {
  const meta = user.user_metadata as Record<string, unknown> | undefined;
  const name =
    readString(meta, "crewbase_name") ||
    readString(meta, "full_name") ||
    readString(meta, "name") ||
    user.email?.split("@")[0] ||
    "Crewbase User";
  const avatarUrl =
    readString(meta, "avatar_url") ||
    readString(meta, "picture") ||
    null;
  const managerId = readString(meta, "crewbase_manager_id") || null;

  return {
    id: user.id,
    email: user.email ?? "",
    name,
    avatarUrl,
    phone: readString(meta, "crewbase_phone"),
    title: readString(meta, "crewbase_title"),
    department: readString(meta, "crewbase_department"),
    location: readString(meta, "crewbase_location"),
    joinDate: readString(meta, "crewbase_join_date"),
    birthday: readString(meta, "crewbase_birthday"),
    managerId,
    profileCompleted: Boolean(meta?.crewbase_profile_completed),
  };
}

/** Verifies the current user with Supabase Auth (never reads unverified session cookies alone). */
export async function getAuthUser(): Promise<AuthUser | null> {
  const supabase = await createClient();
  if (!supabase) return null;

  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  return toAuthUser(data.user);
}
