import { NextResponse } from 'next/server';

export interface RateLimitConfig {
  /** Maximum allowed requests within `windowMs`. */
  limit: number;
  /** Sliding window duration in milliseconds. */
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAtMs: number;
  retryAfterSeconds: number;
}

export interface RateLimiter {
  check(key: string, nowMs?: number): RateLimitResult;
}

const MAX_TRACKED_KEYS = 5000;

/**
 * In-memory sliding window rate limiter designed behind a clean `RateLimiter` interface
 * so it can later be swapped for a distributed Redis/Upstash backend without changing route callers.
 */
export class MemorySlidingWindowRateLimiter implements RateLimiter {
  private readonly store = new Map<string, number[]>();
  private readonly limit: number;
  private readonly windowMs: number;

  public constructor(config: RateLimitConfig) {
    this.limit = Math.max(1, Math.floor(config.limit));
    this.windowMs = Math.max(1000, Math.floor(config.windowMs));
  }

  public check(key: string, nowMs: number = Date.now()): RateLimitResult {
    const windowStart = nowMs - this.windowMs;
    const existing = this.store.get(key) ?? [];
    const activeTimestamps = existing.filter((ts) => ts > windowStart);

    if (activeTimestamps.length >= this.limit) {
      const oldestInWindow = activeTimestamps[0] ?? nowMs;
      const resetAtMs = oldestInWindow + this.windowMs;
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((resetAtMs - nowMs) / 1000),
      );
      this.store.set(key, activeTimestamps);

      return {
        allowed: false,
        limit: this.limit,
        remaining: 0,
        resetAtMs,
        retryAfterSeconds,
      };
    }

    activeTimestamps.push(nowMs);
    this.store.set(key, activeTimestamps);
    this.pruneIfNeeded(nowMs);

    const oldestInWindow = activeTimestamps[0] ?? nowMs;
    return {
      allowed: true,
      limit: this.limit,
      remaining: Math.max(0, this.limit - activeTimestamps.length),
      resetAtMs: oldestInWindow + this.windowMs,
      retryAfterSeconds: 0,
    };
  }

  public clear(): void {
    this.store.clear();
  }

  private pruneIfNeeded(nowMs: number): void {
    if (this.store.size <= MAX_TRACKED_KEYS) {
      return;
    }

    const windowStart = nowMs - this.windowMs;
    for (const [k, timestamps] of this.store.entries()) {
      const fresh = timestamps.filter((ts) => ts > windowStart);
      if (fresh.length === 0) {
        this.store.delete(k);
      } else {
        this.store.set(k, fresh);
      }
    }
  }
}

/**
 * Extracts the client IP address from standard proxy/CDN forwarding headers.
 */
export function extractClientIp(request: Request): string {
  const xff = request.headers.get('x-forwarded-for');
  if (xff) {
    const firstIp = xff.split(',')[0]?.trim();
    if (firstIp) {
      return firstIp;
    }
  }

  const realIp =
    request.headers.get('x-real-ip')?.trim() ||
    request.headers.get('cf-connecting-ip')?.trim();

  return realIp || 'unknown';
}

/**
 * Checks whether a hidden anti-bot honeypot field was populated in a JSON payload.
 */
export function isHoneypotTriggered(payload: unknown): boolean {
  if (!payload || typeof payload !== 'object') {
    return false;
  }
  const record = payload as Record<string, unknown>;
  const website =
    typeof record.website === 'string' ? record.website.trim() : '';
  const company =
    typeof record.company === 'string' ? record.company.trim() : '';
  return website.length > 0 || company.length > 0;
}

/**
 * Builds a standard HTTP 429 Too Many Requests response with `Retry-After` headers.
 */
export function createRateLimitErrorResponse(
  result: RateLimitResult,
  message: string = 'Terlalu banyak permintaan dari perangkat Anda. Mohon tunggu sebentar lalu coba lagi.',
): NextResponse {
  return NextResponse.json(
    { error: message },
    {
      status: 429,
      headers: {
        'Retry-After': String(result.retryAfterSeconds),
        'X-RateLimit-Limit': String(result.limit),
        'X-RateLimit-Remaining': String(result.remaining),
      },
    },
  );
}

const globalForRateLimits = globalThis as typeof globalThis & {
  __nhkbpWishesLimiter?: MemorySlidingWindowRateLimiter;
  __nhkbpCandlesLimiter?: MemorySlidingWindowRateLimiter;
  __nhkbpDonationsLimiter?: MemorySlidingWindowRateLimiter;
};

export function getWishesRateLimiter(): MemorySlidingWindowRateLimiter {
  if (!globalForRateLimits.__nhkbpWishesLimiter) {
    globalForRateLimits.__nhkbpWishesLimiter =
      new MemorySlidingWindowRateLimiter({
        limit: 5,
        windowMs: 60_000,
      });
  }
  return globalForRateLimits.__nhkbpWishesLimiter;
}

export function getCandlesRateLimiter(): MemorySlidingWindowRateLimiter {
  if (!globalForRateLimits.__nhkbpCandlesLimiter) {
    globalForRateLimits.__nhkbpCandlesLimiter =
      new MemorySlidingWindowRateLimiter({
        limit: 5,
        windowMs: 60_000,
      });
  }
  return globalForRateLimits.__nhkbpCandlesLimiter;
}

export function getDonationsRateLimiter(): MemorySlidingWindowRateLimiter {
  if (!globalForRateLimits.__nhkbpDonationsLimiter) {
    globalForRateLimits.__nhkbpDonationsLimiter =
      new MemorySlidingWindowRateLimiter({
        limit: 5,
        windowMs: 60_000,
      });
  }
  return globalForRateLimits.__nhkbpDonationsLimiter;
}
