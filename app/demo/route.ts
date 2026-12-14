import { NextResponse } from "next/server";
import { buildAppRedirectUrl, isHttpsRequest } from "@/lib/auth/request";
import { DEMO_COOKIE, sanitizeNextPath } from "@/lib/auth/shared";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const next = sanitizeNextPath(searchParams.get("next"), "/app");
  const response = NextResponse.redirect(buildAppRedirectUrl(request, next));

  response.cookies.set(DEMO_COOKIE, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsRequest(request),
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return response;
}
