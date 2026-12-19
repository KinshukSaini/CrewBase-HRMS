import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isDemoEnabled } from "@/lib/auth/demo";
import { DEMO_COOKIE, sanitizeNextPath } from "@/lib/auth/shared";
import { getSupabaseEnv } from "./env";

function redirectWithCookies(target: URL, source: NextResponse): NextResponse {
  const redirectResponse = NextResponse.redirect(target);
  source.cookies.getAll().forEach((cookie) => {
    redirectResponse.cookies.set(cookie);
  });
  return redirectResponse;
}

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const env = getSupabaseEnv();
  const { pathname, search } = request.nextUrl;
  const isDemo = isDemoEnabled() && request.cookies.get(DEMO_COOKIE)?.value === "1";

  let isAuthenticated = false;

  if (env) {
    const supabase = createServerClient(env.url, env.anonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    });

    const { data } = await supabase.auth.getUser();
    isAuthenticated = Boolean(data.user);
  }

  const needsAuth = pathname.startsWith("/app") || pathname.startsWith("/onboarding");
  const demoAllowed = pathname.startsWith("/app") && isDemo;

  if (needsAuth && !isAuthenticated && !demoAllowed) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    loginUrl.searchParams.set("next", sanitizeNextPath(`${pathname}${search}`));
    return redirectWithCookies(loginUrl, response);
  }

  if (pathname === "/login" && isAuthenticated) {
    const target = sanitizeNextPath(request.nextUrl.searchParams.get("next"), "/app");
    return redirectWithCookies(new URL(target, request.url), response);
  }

  return response;
}
