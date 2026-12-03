import { NextRequest, NextResponse } from "next/server";

const MAX_API_BODY_BYTES = 16 * 1024; // 16 KB hard limit against memory DoS

/**
 * Defense-in-depth Edge Middleware for all /api/* endpoints:
 * 1. Enforces Content-Length <= 16 KB (413 Payload Too Large)
 * 2. Enforces strict application/json Content-Type on POST (415 Unsupported Media Type)
 * 3. Enforces Same-Origin CSRF protection via Origin / Host & Sec-Fetch-Site (403 Forbidden)
 * 4. Attaches X-Request-Id trace correlation header
 */
export function middleware(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const requestId =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `req-${Date.now()}`;

  if (pathname.startsWith("/api/")) {
    // 1. Block non-POST/GET methods cleanly
    if (request.method !== "POST" && request.method !== "GET" && request.method !== "OPTIONS") {
      return NextResponse.json(
        { error: "Méthode HTTP non autorisée." },
        { status: 405, headers: { "X-Request-Id": requestId } }
      );
    }

    if (request.method === "POST") {
      // 2. Payload size guard (prevents memory exhaustion / DoS)
      const contentLengthHeader = request.headers.get("content-length");
      if (contentLengthHeader) {
        const bytes = Number(contentLengthHeader);
        if (Number.isFinite(bytes) && bytes > MAX_API_BODY_BYTES) {
          return NextResponse.json(
            { error: "Requête trop volumineuse (limite 16 Ko)." },
            {
              status: 413,
              headers: {
                "X-Cyber-Shield": "PAYLOAD-TOO-LARGE",
                "X-Request-Id": requestId,
              },
            }
          );
        }
      }

      // 3. Strict Content-Type enforcement (blocks simple text/plain CSRF)
      const contentType = (request.headers.get("content-type") || "").toLowerCase();
      if (!contentType.includes("application/json")) {
        return NextResponse.json(
          { error: "Content-Type application/json requis." },
          {
            status: 415,
            headers: {
              "X-Cyber-Shield": "INVALID-CONTENT-TYPE",
              "X-Request-Id": requestId,
            },
          }
        );
      }

      // 4. Same-Origin CSRF & Cross-Site Quota Theft Protection
      const origin = request.headers.get("origin");
      const host = request.headers.get("host");
      const fetchSite = request.headers.get("sec-fetch-site");

      if (fetchSite && fetchSite === "cross-site") {
        return NextResponse.json(
          { error: "Requête cross-site refusée par la politique de sécurité." },
          {
            status: 403,
            headers: {
              "X-Cyber-Shield": "CSRF-BLOCKED",
              "X-Request-Id": requestId,
            },
          }
        );
      }

      if (origin && host) {
        try {
          const originHost = new URL(origin).host;
          if (originHost !== host) {
            return NextResponse.json(
              { error: "Origine non autorisée." },
              {
                status: 403,
                headers: {
                  "X-Cyber-Shield": "ORIGIN-MISMATCH",
                  "X-Request-Id": requestId,
                },
              }
            );
          }
        } catch {
          return NextResponse.json(
            { error: "En-tête Origin invalide." },
            {
              status: 403,
              headers: {
                "X-Cyber-Shield": "INVALID-ORIGIN",
                "X-Request-Id": requestId,
              },
            }
          );
        }
      }
    }
  }

  const response = NextResponse.next();
  response.headers.set("X-Request-Id", requestId);
  return response;
}

export const config = {
  matcher: ["/api/:path*"],
};
