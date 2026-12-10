interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const globalForRateLimit = globalThis as unknown as {
  __spkPublicRateLimitMap?: Map<string, RateLimitBucket>;
};

function getRateLimitMap(): Map<string, RateLimitBucket> {
  if (!globalForRateLimit.__spkPublicRateLimitMap) {
    globalForRateLimit.__spkPublicRateLimitMap = new Map();
  }
  return globalForRateLimit.__spkPublicRateLimitMap;
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown-ip";
}

export function checkRateLimit(
  key: string,
  limit = 15,
  windowMs = 60_000
): { allowed: boolean; retryAfterSeconds: number } {
  const map = getRateLimitMap();
  const now = Date.now();
  const existing = map.get(key);

  if (!existing || existing.resetAt <= now) {
    map.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}
