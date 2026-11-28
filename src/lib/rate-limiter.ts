interface RateLimitEntry {
  count: number;
  resetAt: number;
}

// In-memory token bucket / sliding window store
const store = new Map<string, RateLimitEntry>();

// Periodic cleanup of expired entries
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of store.entries()) {
      if (entry.resetAt <= now) {
        store.delete(key);
      }
    }
  }, 60000); // Clean every minute
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetInSeconds: number;
}

/**
 * Check if a key is currently blocked by rate limit without incrementing
 */
export async function isRateLimited(
  key: string,
  maxAttempts: number = 5
): Promise<RateLimitResult> {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || entry.resetAt <= now) {
    return {
      allowed: true,
      remaining: maxAttempts,
      resetInSeconds: 0,
    };
  }

  if (entry.count >= maxAttempts) {
    const resetInSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    return {
      allowed: false,
      remaining: 0,
      resetInSeconds,
    };
  }

  const resetInSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
  return {
    allowed: true,
    remaining: maxAttempts - entry.count,
    resetInSeconds,
  };
}

/**
 * Check if an action is within rate limits and optionally increment attempt count
 * @param key Unique key (e.g., ip address or username)
 * @param maxAttempts Maximum allowed attempts in window
 * @param windowSeconds Window length in seconds (default 600s = 10 min)
 * @param increment Whether to increment the attempt counter (default: true)
 */
export async function checkRateLimit(
  key: string,
  maxAttempts: number = 5,
  windowSeconds: number = 600,
  increment: boolean = true
): Promise<RateLimitResult> {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || entry.resetAt <= now) {
    if (increment) {
      store.set(key, {
        count: 1,
        resetAt: now + windowSeconds * 1000,
      });
    }
    return {
      allowed: true,
      remaining: increment ? maxAttempts - 1 : maxAttempts,
      resetInSeconds: windowSeconds,
    };
  }

  if (entry.count >= maxAttempts) {
    const resetInSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    return {
      allowed: false,
      remaining: 0,
      resetInSeconds,
    };
  }

  if (increment) {
    entry.count += 1;
  }

  const resetInSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
  return {
    allowed: true,
    remaining: maxAttempts - entry.count,
    resetInSeconds,
  };
}

/**
 * Explicitly increment failed attempt count (e.g., after bad password)
 */
export async function recordRateLimitAttempt(
  key: string,
  windowSeconds: number = 600
): Promise<void> {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || entry.resetAt <= now) {
    store.set(key, {
      count: 1,
      resetAt: now + windowSeconds * 1000,
    });
  } else {
    entry.count += 1;
  }
}
