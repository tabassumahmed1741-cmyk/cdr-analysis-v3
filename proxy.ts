import { type NextRequest, NextResponse } from "next/server"
import { rateLimiter } from "./lib/security/rate-limiter"

export function proxy(request: NextRequest) {
  // Get client identifier (IP address)
  const ip = request.ip || request.headers.get("x-forwarded-for") || "unknown"

  // Apply rate limiting to API routes
  if (request.nextUrl.pathname.startsWith("/api/")) {
    const identifier = `${ip}_${request.nextUrl.pathname}`

    if (!rateLimiter.isAllowed(identifier)) {
      return NextResponse.json(
        {
          error: "Rate limit exceeded",
          message: "Too many requests. Please try again later.",
          retryAfter: Math.ceil((rateLimiter.getResetTime(identifier) - Date.now()) / 1000),
        },
        {
          status: 429,
          headers: {
            "X-RateLimit-Limit": "100",
            "X-RateLimit-Remaining": String(rateLimiter.getRemainingRequests(identifier)),
            "X-RateLimit-Reset": String(rateLimiter.getResetTime(identifier)),
          },
        },
      )
    }

    // Add rate limit headers to response
    const response = NextResponse.next()
    response.headers.set("X-RateLimit-Limit", "100")
    response.headers.set("X-RateLimit-Remaining", String(rateLimiter.getRemainingRequests(identifier)))
    response.headers.set("X-RateLimit-Reset", String(rateLimiter.getResetTime(identifier)))

    return response
  }

  return NextResponse.next()
}

export const config = {
  matcher: "/api/:path*",
}
