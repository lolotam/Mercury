export interface RateLimiterOptions {
  /** Maximum number of allowed hits per key inside one window. */
  limit: number
  windowMs: number
  /** Most keys remembered at once. Beyond it, new keys are refused until old ones expire. */
  maxKeys?: number
}

export interface RateLimiter {
  /** Records a hit for `key` and reports whether that hit is within the limit. */
  tryConsume: (key: string, now?: number) => boolean
}

interface HitWindow {
  startedAt: number
  hits: number
}

const DEFAULT_MAX_KEYS = 10_000

/**
 * Fixed-window limiter held in process memory. It suits a single container;
 * a multi-instance deployment would need a shared store.
 */
export function createRateLimiter({
  limit,
  windowMs,
  maxKeys = DEFAULT_MAX_KEYS,
}: RateLimiterOptions): RateLimiter {
  const windows = new Map<string, HitWindow>()

  function dropExpired(now: number): void {
    for (const [key, hitWindow] of windows) {
      if (now - hitWindow.startedAt >= windowMs) windows.delete(key)
    }
  }

  return {
    tryConsume(key, now = Date.now()) {
      const current = windows.get(key)
      if (current && now - current.startedAt < windowMs) {
        current.hits += 1
        return current.hits <= limit
      }

      // A new window is starting for this key. Make room first, and refuse when
      // the table is full so a flood of made-up keys cannot grow it without bound.
      if (windows.size >= maxKeys) dropExpired(now)
      if (!current && windows.size >= maxKeys) return false

      windows.set(key, { startedAt: now, hits: 1 })
      return true
    },
  }
}
