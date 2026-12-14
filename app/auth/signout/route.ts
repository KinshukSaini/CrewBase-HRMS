import { NextResponse } from "next/server";
import { buildAppRedirectUrl } from "@/lib/auth/request";
import { DEMO_COOKIE } from "@/lib/auth/shared";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  if (supabase) {
    await supabase.auth.signOut();
  }

  const wantsJson = request.headers.get("accept")?.includes("application/json");
  const response = wantsJson
    ? NextResponse.json({ ok: true })
    : NextResponse.redirect(buildAppRedirectUrl(request, "/login"), { status: 303 });

  response.cookies.delete(DEMO_COOKIE);
  return response;
}
