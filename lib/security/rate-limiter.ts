import { CONFIG } from "../config"

interface RateLimitEntry {
  count: number
  resetTime: number
}

class RateLimiter {
  private requests: Map<string, RateLimitEntry> = new Map()

  isAllowed(identifier: string): boolean {
    const now = Date.now()
    const entry = this.requests.get(identifier)

    if (!entry || now > entry.resetTime) {
      // Reset or create new entry
      this.requests.set(identifier, {
        count: 1,
        resetTime: now + CONFIG.RATE_LIMIT_WINDOW,
      })
      return true
    }

    if (entry.count >= CONFIG.RATE_LIMIT_REQUESTS) {
      return false
    }

    entry.count++
    return true
  }

  getRemainingRequests(identifier: string): number {
    const entry = this.requests.get(identifier)
    if (!entry || Date.now() > entry.resetTime) {
      return CONFIG.RATE_LIMIT_REQUESTS
    }
    return Math.max(0, CONFIG.RATE_LIMIT_REQUESTS - entry.count)
  }

  getResetTime(identifier: string): number {
    const entry = this.requests.get(identifier)
    return entry?.resetTime || Date.now()
  }

  cleanup(): void {
    const now = Date.now()
    for (const [key, entry] of this.requests.entries()) {
      if (now > entry.resetTime) {
        this.requests.delete(key)
      }
    }
  }
}

export const rateLimiter = new RateLimiter()

// Cleanup expired entries every minute
setInterval(() => rateLimiter.cleanup(), 60000)
