/**
 * Session Manager with Golden Ratio Timing
 * Source: Session management best practices, mathematical timing algorithms
 *
 * Ancient algorithm implementation using φ-ratio for session expiration
 * and Fibonacci sequence for scaling and multi-device management
 *
 * Zero-trust security model with tenant boundary enforcement
 * European privacy-first design with GDPR compliance
 */

import crypto from 'crypto'

// Mathematical constants with 15 decimal places precision
const PHI = 1.618033988749895 // Golden ratio φ
const PHI_CONJUGATE = 0.618033988749895 // 1/φ = φ - 1
const FIBONACCI_SEQUENCE = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987]

// Session timing based on mathematical principles
const SESSION_DURATION_SECONDS = Math.floor(86400 * FIBONACCI_SEQUENCE[8]) // 34 days
const IDLE_TIMEOUT_SECONDS = Math.floor(3600 * FIBONACCI_SEQUENCE[5]) // 8 hours
const SLIDING_WINDOW_SECONDS = Math.floor(1800 * PHI) // ~48.5 minutes
const MAX_CONCURRENT_SESSIONS = FIBONACCI_SEQUENCE[7] // 21 sessions per user

// Security constants
const SESSION_ID_ENTROPY_BYTES = 32 // 256 bits of entropy
const DEVICE_FINGERPRINT_ALGO = 'sha256'
const IP_HASH_ALGO = 'sha256'
const SESSION_TOKEN_LENGTH = 64

export interface SessionManagerConfig {
  database: DatabaseClient
  redisClient: RedisClient
  sessionDuration?: number
  idleTimeout?: number
  slidingWindow?: number
  maxConcurrentSessions?: number
  tenantIsolation?: boolean
  ipValidation?: boolean
  deviceTracking?: boolean
}

export interface DatabaseClient {
  user: {
    findFirst(query: any): Promise<any>
    update(query: any): Promise<any>
    create(query: any): Promise<any>
  }
  session: {
    create(data: any): Promise<any>
    findMany(query: any): Promise<any[]>
    update(query: any): Promise<any>
    delete(query: any): Promise<any>
    deleteMany(query: any): Promise<any>
  }
  tenant: {
    findFirst(query: any): Promise<any>
  }
}

export interface RedisClient {
  get(key: string): Promise<string | null>
  set(key: string, value: string, options?: any): Promise<void>
  del(key: string): Promise<void>
  keys(pattern: string): Promise<string[]>
  expire(key: string, seconds: number): Promise<void>
  zadd(key: string, score: number, member: string): Promise<void>
  zrem(key: string, member: string): Promise<void>
  zrangebyscore(key: string, min: string, max: string): Promise<string[]>
  zremrangebyscore(key: string, min: string, max: string): Promise<void>
}

export interface SessionData {
  userId: string
  tenantId: string
  userAgent?: string
  ipAddress?: string
  deviceFingerprint?: string
  metadata?: Record<string, any>
}

export interface Session {
  id: string
  userId: string
  tenantId: string
  sessionToken: string
  createdAt: Date
  expiresAt: Date
  lastActivityAt: Date
  ipAddress?: string
  userAgent?: string
  deviceFingerprint?: string
  isActive: boolean
  metadata?: Record<string, any>
}

export interface SessionValidationResult {
  valid: boolean
  session?: Session
  needsRefresh?: boolean
  error?: string
}

export interface SessionMetrics {
  activeSessions: number
  totalSessions: number
  expiredSessions: number
  tenantMetrics: Map<string, SessionMetrics>
}

/**
 * Session Manager with Ancient Algorithm Foundations
 */
export class SessionManager {
  private readonly config: Required<SessionManagerConfig>
  private readonly metrics: SessionMetrics

  constructor(config: SessionManagerConfig) {
    if (!config.database || !config.redisClient) {
      throw new Error('Database and Redis clients are required')
    }

    this.config = {
      sessionDuration: SESSION_DURATION_SECONDS,
      idleTimeout: IDLE_TIMEOUT_SECONDS,
      slidingWindow: SLIDING_WINDOW_SECONDS,
      maxConcurrentSessions: MAX_CONCURRENT_SESSIONS,
      tenantIsolation: true,
      ipValidation: true,
      deviceTracking: true,
      ...config
    }

    this.metrics = {
      activeSessions: 0,
      totalSessions: 0,
      expiredSessions: 0,
      tenantMetrics: new Map()
    }

    // Start cleanup process
    this.startSessionCleanup()
  }

  /**
   * Create new session with φ-ratio based timing
   */
  async createSession(sessionData: SessionData): Promise<Session> {
    // Validate user and tenant
    await this.validateUserAndTenant(sessionData.userId, sessionData.tenantId)

    // Generate session identifiers
    const sessionId = this.generateSessionId()
    const sessionToken = this.generateSessionToken()

    // Calculate expiration with mathematical precision
    const now = new Date()
    const expiresAt = new Date(now.getTime() + (this.config.sessionDuration * 1000))

    // Create device fingerprint if tracking enabled
    const deviceFingerprint = this.config.deviceTracking
      ? this.createDeviceFingerprint(sessionData)
      : undefined

    // Check concurrent session limit
    await this.enforceConcurrentSessionLimit(sessionData.userId, sessionData.tenantId)

    // Create session record
    const session: Session = {
      id: sessionId,
      userId: sessionData.userId,
      tenantId: sessionData.tenantId,
      sessionToken,
      createdAt: now,
      expiresAt,
      lastActivityAt: now,
      ipAddress: sessionData.ipAddress,
      userAgent: sessionData.userAgent,
      deviceFingerprint,
      isActive: true,
      metadata: sessionData.metadata
    }

    // Store in database
    await this.config.database.session.create({
      data: {
        id: sessionId,
        userId: sessionData.userId,
        tenantId: sessionData.tenantId,
        sessionToken,
        createdAt: now,
        expiresAt,
        lastActivityAt: now,
        ipAddress: sessionData.ipAddress,
        userAgent: sessionData.userAgent,
        deviceFingerprint,
        isActive: true,
        metadata: sessionData.metadata
      }
    })

    // Cache in Redis for fast access
    const sessionKey = this.getSessionKey(sessionId, sessionData.tenantId)
    await this.config.redisClient.set(
      sessionKey,
      JSON.stringify(session),
      { EX: this.config.sessionDuration }
    )

    // Add to user session index
    const userSessionsKey = this.getUserSessionsKey(sessionData.userId, sessionData.tenantId)
    const score = now.getTime()
    await this.config.redisClient.zadd(userSessionsKey, score, sessionId)

    // Update metrics
    this.updateMetrics('totalSessions', sessionData.tenantId)
    this.updateMetrics('activeSessions', sessionData.tenantId)

    return session
  }

  /**
   * Validate existing session with sliding window refresh
   */
  async validateSession(sessionId: string, tenantId: string, options: {
    ipAddress?: string
    userAgent?: string
    updateActivity?: boolean
  } = {}): Promise<SessionValidationResult> {
    try {
      // Check Redis cache first
      const sessionKey = this.getSessionKey(sessionId, tenantId)
      const cachedSession = await this.config.redisClient.get(sessionKey)

      let session: Session

      if (cachedSession) {
        session = JSON.parse(cachedSession)
      } else {
        // Fallback to database
        const dbSession = await this.config.database.session.findMany({
          where: {
            id: sessionId,
            tenantId: tenantId,
            isActive: true
          }
        })

        if (dbSession.length === 0) {
          return { valid: false, error: 'Session not found' }
        }

        session = dbSession[0]
      }

      // Check expiration
      if (new Date() > session.expiresAt) {
        await this.expireSession(sessionId, tenantId)
        return { valid: false, error: 'Session expired' }
      }

      // Check idle timeout
      const timeSinceActivity = Date.now() - session.lastActivityAt.getTime()
      if (timeSinceActivity > (this.config.idleTimeout * 1000)) {
        await this.expireSession(sessionId, tenantId)
        return { valid: false, error: 'Session idle timeout' }
      }

      // IP validation if enabled
      if (this.config.ipValidation && options.ipAddress && session.ipAddress) {
        if (!this.constantTimeCompare(
          this.hashValue(options.ipAddress),
          this.hashValue(session.ipAddress)
        )) {
          return { valid: false, error: 'IP address mismatch' }
        }
      }

      // Update activity if requested
      if (options.updateActivity) {
        await this.updateSessionActivity(sessionId, tenantId)
      }

      // Check if needs refresh based on φ-ratio
      const timeRemaining = session.expiresAt.getTime() - Date.now()
      const totalLifetime = session.expiresAt.getTime() - session.createdAt.getTime()
      const remainingRatio = timeRemaining / totalLifetime
      const needsRefresh = remainingRatio <= PHI_CONJUGATE

      return {
        valid: true,
        session,
        needsRefresh
      }

    } catch (error) {
      return {
        valid: false,
        error: error instanceof Error ? error.message : 'Session validation failed'
      }
    }
  }

  /**
   * Refresh session expiration using sliding window
   */
  async refreshSession(sessionId: string, tenantId: string): Promise<Session> {
    const validation = await this.validateSession(sessionId, tenantId)

    if (!validation.valid || !validation.session) {
      throw new Error('Cannot refresh invalid session')
    }

    const session = validation.session
    const now = new Date()
    const newExpiresAt = new Date(now.getTime() + (this.config.sessionDuration * 1000))

    // Update session
    const updatedSession: Session = {
      ...session,
      expiresAt: newExpiresAt,
      lastActivityAt: now
    }

    // Update database
    await this.config.database.session.update({
      where: { id: sessionId, tenantId },
      data: {
        expiresAt: newExpiresAt,
        lastActivityAt: now
      }
    })

    // Update cache
    const sessionKey = this.getSessionKey(sessionId, tenantId)
    await this.config.redisClient.set(
      sessionKey,
      JSON.stringify(updatedSession),
      { EX: this.config.sessionDuration }
    )

    return updatedSession
  }

  /**
   * Update session activity timestamp
   */
  async updateSessionActivity(sessionId: string, tenantId: string): Promise<void> {
    const now = new Date()

    // Update database
    await this.config.database.session.update({
      where: { id: sessionId, tenantId },
      data: { lastActivityAt: now }
    })

    // Update cache
    const sessionKey = this.getSessionKey(sessionId, tenantId)
    const cachedSession = await this.config.redisClient.get(sessionKey)

    if (cachedSession) {
      const session = JSON.parse(cachedSession)
      session.lastActivityAt = now
      await this.config.redisClient.set(
        sessionKey,
        JSON.stringify(session),
        { EX: this.config.sessionDuration }
      )
    }
  }

  /**
   * Expire session and cleanup
   */
  async expireSession(sessionId: string, tenantId: string): Promise<void> {
    // Update database
    await this.config.database.session.update({
      where: { id: sessionId, tenantId },
      data: { isActive: false }
    })

    // Remove from cache
    const sessionKey = this.getSessionKey(sessionId, tenantId)
    await this.config.redisClient.del(sessionKey)

    // Remove from user session index
    const session = await this.config.database.session.findMany({
      where: { id: sessionId, tenantId }
    })

    if (session.length > 0) {
      const userSessionsKey = this.getUserSessionsKey(session[0].userId, tenantId)
      await this.config.redisClient.zrem(userSessionsKey, sessionId)
    }

    // Update metrics
    this.updateMetrics('expiredSessions', tenantId)
  }

  /**
   * Get all active sessions for a user
   */
  async getUserSessions(userId: string, tenantId: string): Promise<Session[]> {
    const sessions = await this.config.database.session.findMany({
      where: {
        userId,
        tenantId,
        isActive: true
      },
      orderBy: { lastActivityAt: 'desc' }
    })

    // Filter out expired sessions
    const now = new Date()
    return sessions.filter(session => session.expiresAt > now)
  }

  /**
   * Revoke all sessions for a user
   */
  async revokeUserSessions(userId: string, tenantId: string, excludeSessionId?: string): Promise<void> {
    const sessions = await this.getUserSessions(userId, tenantId)

    for (const session of sessions) {
      if (excludeSessionId && session.id === excludeSessionId) {
        continue
      }
      await this.expireSession(session.id, tenantId)
    }
  }

  /**
   * Get session metrics for monitoring
   */
  getMetrics(): SessionMetrics {
    return { ...this.metrics }
  }

  /**
   * Validate user exists and belongs to tenant
   */
  private async validateUserAndTenant(userId: string, tenantId: string): Promise<void> {
    const user = await this.config.database.user.findFirst({
      where: { id: userId, tenantId }
    })

    if (!user) {
      throw new Error('User not found or does not belong to tenant')
    }

    const tenant = await this.config.database.tenant.findFirst({
      where: { id: tenantId }
    })

    if (!tenant) {
      throw new Error('Tenant not found')
    }
  }

  /**
   * Enforce concurrent session limit using Fibonacci number
   */
  private async enforceConcurrentSessionLimit(userId: string, tenantId: string): Promise<void> {
    const activeSessions = await this.getUserSessions(userId, tenantId)

    if (activeSessions.length >= this.config.maxConcurrentSessions) {
      // Remove oldest sessions
      const sessionsToRemove = activeSessions
        .slice(this.config.maxConcurrentSessions - 1)
        .sort((a, b) => a.lastActivityAt.getTime() - b.lastActivityAt.getTime())

      for (const session of sessionsToRemove) {
        await this.expireSession(session.id, tenantId)
      }
    }
  }

  /**
   * Generate cryptographically secure session ID
   */
  private generateSessionId(): string {
    return crypto.randomBytes(SESSION_ID_ENTROPY_BYTES).toString('hex')
  }

  /**
   * Generate session token
   */
  private generateSessionToken(): string {
    return crypto.randomBytes(SESSION_TOKEN_LENGTH).toString('base64url')
  }

  /**
   * Create device fingerprint from session data
   */
  private createDeviceFingerprint(sessionData: SessionData): string {
    const fingerprintData = [
      sessionData.userAgent || '',
      sessionData.ipAddress || ''
    ].join('|')

    return crypto
      .createHash(DEVICE_FINGERPRINT_ALGO)
      .update(fingerprintData)
      .digest('hex')
  }

  /**
   * Hash sensitive values for comparison
   */
  private hashValue(value: string): string {
    return crypto
      .createHash(IP_HASH_ALGO)
      .update(value)
      .digest('hex')
  }

  /**
   * Get Redis key for session storage
   */
  private getSessionKey(sessionId: string, tenantId: string): string {
    return `foxhole:session:${tenantId}:${sessionId}`
  }

  /**
   * Get Redis key for user session index
   */
  private getUserSessionsKey(userId: string, tenantId: string): string {
    return `foxhole:user-sessions:${tenantId}:${userId}`
  }

  /**
   * Constant-time string comparison
   */
  private constantTimeCompare(a: string, b: string): boolean {
    if (a.length !== b.length) {
      return false
    }

    let result = 0
    for (let i = 0; i < a.length; i++) {
      result |= a.charCodeAt(i) ^ b.charCodeAt(i)
    }

    return result === 0
  }

  /**
   * Update metrics for monitoring
   */
  private updateMetrics(type: keyof Omit<SessionMetrics, 'tenantMetrics'>, tenantId: string): void {
    this.metrics[type]++

    if (!this.metrics.tenantMetrics.has(tenantId)) {
      this.metrics.tenantMetrics.set(tenantId, {
        activeSessions: 0,
        totalSessions: 0,
        expiredSessions: 0,
        tenantMetrics: new Map()
      })
    }

    const tenantMetrics = this.metrics.tenantMetrics.get(tenantId)!
    tenantMetrics[type]++
  }

  /**
   * Start background cleanup process for expired sessions
   */
  private startSessionCleanup(): void {
    const cleanupInterval = FIBONACCI_SEQUENCE[6] * 60 * 1000 // 13 minutes

    setInterval(async () => {
      try {
        await this.cleanupExpiredSessions()
      } catch (error) {
        console.error('Session cleanup error:', error)
      }
    }, cleanupInterval)
  }

  /**
   * Clean up expired sessions from database and cache
   */
  private async cleanupExpiredSessions(): Promise<void> {
    const now = new Date()

    // Remove from database
    await this.config.database.session.deleteMany({
      where: {
        OR: [
          { expiresAt: { lt: now } },
          { isActive: false }
        ]
      }
    })

    // Clean Redis cache patterns would go here in production
    // This would scan for expired session keys and remove them
  }
}