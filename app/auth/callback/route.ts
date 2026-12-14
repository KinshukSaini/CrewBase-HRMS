import { NextResponse } from "next/server";
import { buildAppRedirectUrl } from "@/lib/auth/request";
import { DEMO_COOKIE, sanitizeNextPath } from "@/lib/auth/shared";
import { createClient } from "@/lib/supabase/server";

function redirectWithError(request: Request, message: string) {
  const failUrl = buildAppRedirectUrl(request, "/login");
  failUrl.searchParams.set("error", message);
  return NextResponse.redirect(failUrl);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const next = sanitizeNextPath(searchParams.get("next"), "/app");
  const oauthError = searchParams.get("error_description") ?? searchParams.get("error");

  if (oauthError) {
    return redirectWithError(request, oauthError);
  }

  if (!code) {
    return redirectWithError(request, "Missing authorization code from Google.");
  }

  const supabase = await createClient();
  if (!supabase) {
    return redirectWithError(request, "Supabase environment variables are not configured.");
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return redirectWithError(request, error.message);
  }

  const response = NextResponse.redirect(buildAppRedirectUrl(request, next));
  response.cookies.delete(DEMO_COOKIE);
  return response;
}
