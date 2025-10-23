const RATE_LIMIT_CONFIG = {
  maxDrawings: 20,
  windowMs: 60000
}

const drawingCounts = new Map<string, number[]>()

export function checkDrawingRateLimit(userId: string): {
  allowed: boolean
  remaining: number
  resetAt: number
} {
  const now = Date.now()
  const userDrawings = drawingCounts.get(userId) || []

  const recentDrawings = userDrawings.filter(
    ts => now - ts < RATE_LIMIT_CONFIG.windowMs
  )

  if (recentDrawings.length >= RATE_LIMIT_CONFIG.maxDrawings) {
    const oldestTimestamp = Math.min(...recentDrawings)
    const resetAt = oldestTimestamp + RATE_LIMIT_CONFIG.windowMs

    return {
      allowed: false,
      remaining: 0,
      resetAt
    }
  }

  recentDrawings.push(now)
  drawingCounts.set(userId, recentDrawings)

  return {
    allowed: true,
    remaining: RATE_LIMIT_CONFIG.maxDrawings - recentDrawings.length,
    resetAt: now + RATE_LIMIT_CONFIG.windowMs
  }
}

export function resetRateLimit(userId: string): void {
  drawingCounts.delete(userId)
}

export function cleanup(): void {
  const now = Date.now()

  for (const [userId, timestamps] of drawingCounts.entries()) {
    const recentDrawings = timestamps.filter(
      ts => now - ts < RATE_LIMIT_CONFIG.windowMs
    )

    if (recentDrawings.length === 0) {
      drawingCounts.delete(userId)
    } else {
      drawingCounts.set(userId, recentDrawings)
    }
  }
}

setInterval(cleanup, 60000)
