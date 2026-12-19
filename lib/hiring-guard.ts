// Server-only. Hiring routes spend the AI key, so they need a signed-in staff user or a demo session,
// plus a per-IP rate limit. (The demo cookie only opens the fake-data demo: it never unlocks real data.)
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isDemoEnabled } from "@/lib/auth/demo";
import { DEMO_COOKIE } from "@/lib/auth/shared";
import { allow, clientIp } from "@/lib/rate-limit";
import { getAuthUser } from "@/lib/supabase/server";

export async function guardHiring(request: Request, bucket: string, perMinute: number): Promise<NextResponse | null> {
  const user = await getAuthUser();
  if (user) {
    if (user.role === "employee") return NextResponse.json({ error: "Hiring is only available to managers and admins." }, { status: 403 });
  } else {
    const demo = isDemoEnabled() && (await cookies()).get(DEMO_COOKIE)?.value === "1";
    if (!demo) return NextResponse.json({ error: "Sign in to use the hiring assistant." }, { status: 401 });
  }
  if (!allow(`${bucket}:${user?.id ?? clientIp(request)}`, perMinute, 60_000)) {
    return NextResponse.json({ error: "Too many requests. Wait a minute and try again." }, { status: 429 });
  }
  return null;
}
