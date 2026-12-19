/** Returns true when the incoming request arrived over HTTPS (directly or via proxy). */
export function isHttpsRequest(request: Request): boolean {
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  if (forwardedProto) return forwardedProto === "https";
  return new URL(request.url).protocol === "https:";
}

/** Builds an absolute same-origin redirect URL, honoring reverse-proxy headers and the incoming Host header. */
export function buildAppRedirectUrl(request: Request, path: string): URL {
  // A fixed NEXT_PUBLIC_SITE_URL (set it in production) means redirects never depend on request headers.
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (siteUrl) {
    try {
      return new URL(path, new URL(siteUrl).origin);
    } catch {
      // Invalid value: fall through to header-based detection.
    }
  }

  const parsed = new URL(request.url);
  const forwardedHost =
    process.env.NODE_ENV !== "development"
      ? request.headers.get("x-forwarded-host")?.split(",")[0]?.trim()
      : null;
  const host = forwardedHost || request.headers.get("host") || parsed.host;
  const proto = isHttpsRequest(request) ? "https" : "http";
  return new URL(path, `${proto}://${host}`);
}

