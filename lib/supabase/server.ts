import { createServerClient } from "@supabase/ssr";
import type { User } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { DEPARTMENTS, ROLES, type AuthUser } from "@/lib/auth/shared";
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

/**
 * user_metadata can be edited by the signed-in user straight from the browser, so every value read from it
 * is treated as untrusted: trimmed, length-capped and format-checked before the app uses it.
 */
function readString(meta: Record<string, unknown> | undefined, key: string, max = 120): string {
  const val = meta?.[key];
  return typeof val === "string" ? val.trim().slice(0, max) : "";
}

function readMatching(meta: Record<string, unknown> | undefined, key: string, pattern: RegExp): string {
  const val = readString(meta, key, 40);
  return pattern.test(val) ? val : "";
}

/** app_metadata can only be changed with the service role or in the Supabase dashboard, never by the user. */
function readRole(user: User): AuthUser["role"] {
  const role = (user.app_metadata as Record<string, unknown> | undefined)?.role;
  return ROLES.find((r) => r === role) ?? "employee";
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
  const managerId = readMatching(meta, "crewbase_manager_id", /^[\w-]{1,40}$/) || null;
  const department = readString(meta, "crewbase_department", 40);

  return {
    id: user.id,
    email: user.email ?? "",
    name,
    avatarUrl,
    phone: readString(meta, "crewbase_phone"),
    title: readString(meta, "crewbase_title"),
    department: (DEPARTMENTS as readonly string[]).includes(department) ? department : "",
    location: readString(meta, "crewbase_location"),
    joinDate: readMatching(meta, "crewbase_join_date", /^\d{4}-\d{2}-\d{2}$/),
    birthday: readMatching(meta, "crewbase_birthday", /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/),
    managerId,
    profileCompleted: meta?.crewbase_profile_completed === true,
    role: readRole(user),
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
