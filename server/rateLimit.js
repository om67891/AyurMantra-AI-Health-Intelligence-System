import process from 'node:process'

const buckets = new Map()

function allowInMemory(id, limitPerMinute = 20, now = Date.now()) {
  for (const [key, entry] of buckets) {
    if (entry.until <= now) buckets.delete(key)
  }
  const entry = buckets.get(id) || { until: now + 60000, count: 0 }
  buckets.set(id, entry)
  return {
    allowed: ++entry.count <= limitPerMinute,
    mode: 'instance'
  }
}

/**
 * Checks per-user request rate limit.
 * Uses Upstash Redis REST if UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are set;
 * otherwise falls back to per-instance memory.
 */
export async function checkRateLimit(userId, { limitPerMinute = 20, scope = 'ai' } = {}) {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL?.trim()
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim()

  if (redisUrl && redisToken) {
    try {
      const minuteWindow = Math.floor(Date.now() / 60000)
      const key = `ayur:rl:${scope}:${userId}:${minuteWindow}`
      const res = await fetch(`${redisUrl.replace(/\/$/, '')}/pipeline`, {
        method: 'POST',
        signal: AbortSignal.timeout(2500),
        headers: {
          Authorization: `Bearer ${redisToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify([
          ['INCR', key],
          ['EXPIRE', key, 120]
        ])
      })
      if (res.ok) {
        const data = await res.json()
        const count = Number(data?.[0]?.result)
        if (Number.isFinite(count)) {
          return { allowed: count <= limitPerMinute, mode: 'distributed' }
        }
      }
    } catch {
      // Fall back to local limiter if distributed store is temporarily unreachable.
    }
  }

  return allowInMemory(`${scope}:${userId}`, limitPerMinute)
}

export function resetInMemoryRateLimits() {
  buckets.clear()
}
