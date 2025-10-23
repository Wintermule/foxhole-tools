/**
 * Security Service with Fibonacci Rate Limiting
 * Source: OWASP Security Guidelines, NIST Cybersecurity Framework
 *
 * Ancient algorithm implementation using Fibonacci sequence for rate limiting,
 * golden ratio for security timing, and mathematical pattern analysis
 *
 * Zero-trust security model with cryptographic integrity
 * European privacy-first design with audit trail compliance
 */

import crypto from 'crypto'

// Mathematical constants with 15 decimal places precision
const PHI = 1.618033988749895 // Golden ratio φ
const PHI_CONJUGATE = 0.618033988749895 // 1/φ = φ - 1
const FIBONACCI_SEQUENCE = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987]

// Security constants based on mathematical principles
const PASSWORD_MIN_ENTROPY_BITS = FIBONACCI_SEQUENCE[10] // 89 bits minimum
const RATE_LIMIT_ATTEMPTS = FIBONACCI_SEQUENCE[6] // 13 attempts
const RATE_LIMIT_WINDOW_MS = Math.floor(300000 * PHI) // ~8 minutes
const SECURITY_DELAY_MS = FIBONACCI_SEQUENCE[7] * 1000 // 21 seconds for suspicious activity
const BRUTE_FORCE_THRESHOLD = FIBONACCI_SEQUENCE[5] // 8 failed attempts
const IP_BAN_DURATION_MS = Math.floor(3600000 * FIBONACCI_SEQUENCE[5]) // 8 hours

// Cryptographic constants
const HASH_ALGORITHM = 'sha512'
const HMAC_ALGORITHM = 'sha512'
const SALT_LENGTH_BYTES = 32 // 256 bits
const PEPPER_ROUNDS = FIBONACCI_SEQUENCE[4] // 5 rounds

export interface SecurityServiceConfig {
  database: DatabaseClient
  redisClient: RedisClient
  auditLogger: AuditLogger
  rateLimitAttempts?: number
  rateLimitWindowMs?: number
  bruteForceThreshold?: number
  securityDelayMs?: number
  ipBanDuration?: number
  passwordPolicy?: PasswordPolicy
}

export interface DatabaseClient {
  user: {
    findFirst(query: any): Promise<any>
    update(query: any): Promise<any>
    delete(query: any): Promise<any>
  }
  auditLog: {
    create(data: any): Promise<any>
    findMany(query: any): Promise<any[]>
    deleteMany(query: any): Promise<any>
  }
  gdprRequest: {
    create(data: any): Promise<any>
    update(query: any): Promise<any>
    findFirst(query: any): Promise<any>
  }
  securityIncident: {
    create(data: any): Promise<any>
  }
}

export interface RedisClient {
  get(key: string): Promise<string | null>
  set(key: string, value: string, options?: any): Promise<void>
  incr(key: string): Promise<number>
  expire(key: string, seconds: number): Promise<void>
  del(key: string): Promise<void>
}

export interface AuditLogger {
  logSecurityEvent(event: SecurityEvent): Promise<void>
  logDataAccess(access: DataAccessEvent): Promise<void>
  logGdprEvent(event: GdprEvent): Promise<void>
}

export interface PasswordPolicy {
  minLength: number
  requireUppercase: boolean
  requireLowercase: boolean
  requireNumbers: boolean
  requireSymbols: boolean
  minEntropy: number
}

export interface SecurityEvent {
  userId?: string
  tenantId?: string
  eventType: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  description: string
  ipAddress?: string
  userAgent?: string
  metadata?: Record<string, any>
}

export interface DataAccessEvent {
  userId: string
  tenantId: string
  resourceType: string
  resourceId: string
  action: string
  ipAddress?: string
  timestamp: Date
}

export interface GdprEvent {
  userId: string
  tenantId: string
  eventType: 'access' | 'rectification' | 'erasure' | 'portability' | 'restriction'
  description: string
  legalBasis: string
  timestamp: Date
}

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  resetTime: Date
  retryAfterMs?: number
}

export interface PasswordValidationResult {
  valid: boolean
  entropy: number
  strength: 'weak' | 'fair' | 'good' | 'strong'
  issues: string[]
}

export interface SecurityMetrics {
  rateLimitViolations: number
  bruteForceAttempts: number
  securityIncidents: number
  bannedIPs: number
  tenantMetrics: Map<string, SecurityMetrics>
}

/**
 * Security Service with Ancient Algorithm Foundations
 */
export class SecurityService {
  private readonly config: Required<SecurityServiceConfig>
  private readonly metrics: SecurityMetrics
  private readonly pepper: string

  constructor(config: SecurityServiceConfig) {
    if (!config.database || !config.redisClient || !config.auditLogger) {
      throw new Error('Database, Redis client, and audit logger are required')
    }

    this.config = {
      rateLimitAttempts: RATE_LIMIT_ATTEMPTS,
      rateLimitWindowMs: RATE_LIMIT_WINDOW_MS,
      bruteForceThreshold: BRUTE_FORCE_THRESHOLD,
      securityDelayMs: SECURITY_DELAY_MS,
      ipBanDuration: IP_BAN_DURATION_MS,
      passwordPolicy: {
        minLength: 12,
        requireUppercase: true,
        requireLowercase: true,
        requireNumbers: true,
        requireSymbols: true,
        minEntropy: PASSWORD_MIN_ENTROPY_BITS
      },
      ...config
    }

    this.metrics = {
      rateLimitViolations: 0,
      bruteForceAttempts: 0,
      securityIncidents: 0,
      bannedIPs: 0,
      tenantMetrics: new Map()
    }

    // Generate application-wide pepper for additional security
    this.pepper = this.generatePepper()
  }

  /**
   * Check rate limiting with Fibonacci backoff algorithm
   */
  async checkRateLimit(identifier: string, tenantId: string): Promise<RateLimitResult> {
    const key = this.getRateLimitKey(identifier, tenantId)
    const windowStart = Date.now() - this.config.rateLimitWindowMs

    // Get current attempt count
    const attemptsStr = await this.config.redisClient.get(key)
    const attempts = attemptsStr ? parseInt(attemptsStr) : 0

    if (attempts >= this.config.rateLimitAttempts) {
      // Calculate Fibonacci backoff delay
      const fibIndex = Math.min(attempts - this.config.rateLimitAttempts, FIBONACCI_SEQUENCE.length - 1)
      const backoffMultiplier = FIBONACCI_SEQUENCE[fibIndex]
      const retryAfterMs = this.config.securityDelayMs * backoffMultiplier

      this.updateMetrics('rateLimitViolations', tenantId)

      return {
        allowed: false,
        remaining: 0,
        resetTime: new Date(Date.now() + this.config.rateLimitWindowMs),
        retryAfterMs
      }
    }

    return {
      allowed: true,
      remaining: this.config.rateLimitAttempts - attempts - 1,
      resetTime: new Date(Date.now() + this.config.rateLimitWindowMs)
    }
  }

  /**
   * Record rate limit attempt
   */
  async recordAttempt(identifier: string, tenantId: string, success: boolean): Promise<void> {
    const key = this.getRateLimitKey(identifier, tenantId)

    // Increment attempt counter
    const attempts = await this.config.redisClient.incr(key)

    // Set expiration on first attempt
    if (attempts === 1) {
      await this.config.redisClient.expire(key, Math.ceil(this.config.rateLimitWindowMs / 1000))
    }

    // Check for brute force patterns
    if (!success && attempts >= this.config.bruteForceThreshold) {
      await this.handleBruteForceDetection(identifier, tenantId, attempts)
    }
  }

  /**
   * Validate password strength using entropy calculation
   */
  validatePassword(password: string): PasswordValidationResult {
    const issues: string[] = []

    // Check policy requirements
    if (password.length < this.config.passwordPolicy.minLength) {
      issues.push(`Password must be at least ${this.config.passwordPolicy.minLength} characters`)
    }

    if (this.config.passwordPolicy.requireUppercase && !/[A-Z]/.test(password)) {
      issues.push('Password must contain uppercase letters')
    }

    if (this.config.passwordPolicy.requireLowercase && !/[a-z]/.test(password)) {
      issues.push('Password must contain lowercase letters')
    }

    if (this.config.passwordPolicy.requireNumbers && !/[0-9]/.test(password)) {
      issues.push('Password must contain numbers')
    }

    if (this.config.passwordPolicy.requireSymbols && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      issues.push('Password must contain symbols')
    }

    // Calculate entropy using mathematical formula
    const entropy = this.calculatePasswordEntropy(password)

    if (entropy < this.config.passwordPolicy.minEntropy) {
      issues.push(`Password entropy too low: ${entropy.toFixed(1)} bits (minimum ${this.config.passwordPolicy.minEntropy})`)
    }

    // Determine strength
    let strength: 'weak' | 'fair' | 'good' | 'strong'
    if (entropy < FIBONACCI_SEQUENCE[8]) strength = 'weak' // < 34 bits
    else if (entropy < FIBONACCI_SEQUENCE[9]) strength = 'fair' // < 55 bits
    else if (entropy < FIBONACCI_SEQUENCE[10]) strength = 'good' // < 89 bits
    else strength = 'strong' // >= 89 bits

    return {
      valid: issues.length === 0,
      entropy,
      strength,
      issues
    }
  }

  /**
   * Hash password with salt and pepper for maximum security
   */
  async hashPassword(password: string): Promise<string> {
    const salt = crypto.randomBytes(SALT_LENGTH_BYTES)

    // Multi-round hashing with pepper
    let hash = password
    for (let i = 0; i < PEPPER_ROUNDS; i++) {
      hash = crypto
        .createHmac(HMAC_ALGORITHM, this.pepper)
        .update(hash + salt.toString('hex'))
        .digest('hex')
    }

    // Final hash with salt
    const finalHash = crypto
      .createHash(HASH_ALGORITHM)
      .update(hash + salt.toString('hex'))
      .digest('hex')

    // Return salt + hash
    return salt.toString('hex') + ':' + finalHash
  }

  /**
   * Verify password using constant-time comparison
   */
  async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    const [saltHex, storedHash] = hashedPassword.split(':')

    if (!saltHex || !storedHash) {
      return false
    }

    // Recreate hash with same salt
    const salt = Buffer.from(saltHex, 'hex')

    let hash = password
    for (let i = 0; i < PEPPER_ROUNDS; i++) {
      hash = crypto
        .createHmac(HMAC_ALGORITHM, this.pepper)
        .update(hash + salt.toString('hex'))
        .digest('hex')
    }

    const finalHash = crypto
      .createHash(HASH_ALGORITHM)
      .update(hash + salt.toString('hex'))
      .digest('hex')

    // Constant-time comparison
    return this.constantTimeCompare(finalHash, storedHash)
  }

  /**
   * Check if IP is banned
   */
  async isIPBanned(ipAddress: string, tenantId: string): Promise<boolean> {
    const key = this.getIPBanKey(ipAddress, tenantId)
    const banned = await this.config.redisClient.get(key)
    return banned !== null
  }

  /**
   * Ban IP address for security violations
   */
  async banIP(ipAddress: string, tenantId: string, reason: string): Promise<void> {
    const key = this.getIPBanKey(ipAddress, tenantId)
    const banDurationSeconds = Math.ceil(this.config.ipBanDuration / 1000)

    await this.config.redisClient.set(key, reason, { EX: banDurationSeconds })

    // Log security incident
    await this.logSecurityEvent({
      tenantId,
      eventType: 'ip_banned',
      severity: 'high',
      description: `IP ${ipAddress} banned: ${reason}`,
      ipAddress,
      metadata: { duration: banDurationSeconds }
    })

    this.updateMetrics('bannedIPs', tenantId)
  }

  /**
   * Log security event with cryptographic integrity
   */
  async logSecurityEvent(event: SecurityEvent): Promise<void> {
    // Add timestamp and integrity hash
    const eventWithIntegrity = {
      ...event,
      timestamp: new Date(),
      eventId: crypto.randomUUID(),
      integrity: this.calculateEventIntegrity(event)
    }

    // Store in database
    await this.config.database.auditLog.create({
      data: eventWithIntegrity
    })

    // Log via audit logger
    await this.config.auditLogger.logSecurityEvent(event)

    this.updateMetrics('securityIncidents', event.tenantId || 'unknown')
  }

  /**
   * Get security metrics for monitoring
   */
  getMetrics(): SecurityMetrics {
    return { ...this.metrics }
  }

  /**
   * Handle brute force attack detection
   */
  private async handleBruteForceDetection(
    identifier: string,
    tenantId: string,
    attempts: number
  ): Promise<void> {
    // Extract IP if identifier is IP-based
    const isIP = /^\d+\.\d+\.\d+\.\d+$/.test(identifier)

    if (isIP) {
      await this.banIP(identifier, tenantId, `Brute force detection: ${attempts} failed attempts`)
    }

    // Log brute force incident
    await this.logSecurityEvent({
      tenantId,
      eventType: 'brute_force_detected',
      severity: 'critical',
      description: `Brute force attack detected: ${attempts} attempts from ${identifier}`,
      ipAddress: isIP ? identifier : undefined,
      metadata: { attempts, identifier }
    })

    this.updateMetrics('bruteForceAttempts', tenantId)
  }

  /**
   * Calculate password entropy using Shannon entropy formula
   * Source: Claude Shannon, "A Mathematical Theory of Communication" (1948)
   */
  private calculatePasswordEntropy(password: string): number {
    // Character set size estimation
    let charset = 0
    if (/[a-z]/.test(password)) charset += 26 // lowercase
    if (/[A-Z]/.test(password)) charset += 26 // uppercase
    if (/[0-9]/.test(password)) charset += 10 // digits
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) charset += 32 // symbols (common)

    // Calculate entropy: log2(charset^length)
    return password.length * Math.log2(charset || 1)
  }

  /**
   * Generate application pepper using cryptographic random
   */
  private generatePepper(): string {
    return crypto.randomBytes(64).toString('hex')
  }

  /**
   * Calculate cryptographic integrity hash for audit events
   */
  private calculateEventIntegrity(event: SecurityEvent): string {
    const eventString = JSON.stringify(event, Object.keys(event).sort())
    return crypto
      .createHmac(HMAC_ALGORITHM, this.pepper)
      .update(eventString)
      .digest('hex')
  }

  /**
   * Get Redis key for rate limiting
   */
  private getRateLimitKey(identifier: string, tenantId: string): string {
    return `foxhole:ratelimit:${tenantId}:${identifier}`
  }

  /**
   * Get Redis key for IP banning
   */
  private getIPBanKey(ipAddress: string, tenantId: string): string {
    return `foxhole:ipban:${tenantId}:${ipAddress}`
  }

  /**
   * Constant-time string comparison to prevent timing attacks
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
  private updateMetrics(type: keyof Omit<SecurityMetrics, 'tenantMetrics'>, tenantId: string): void {
    this.metrics[type]++

    if (!this.metrics.tenantMetrics.has(tenantId)) {
      this.metrics.tenantMetrics.set(tenantId, {
        rateLimitViolations: 0,
        bruteForceAttempts: 0,
        securityIncidents: 0,
        bannedIPs: 0,
        tenantMetrics: new Map()
      })
    }

    const tenantMetrics = this.metrics.tenantMetrics.get(tenantId)!
    tenantMetrics[type]++
  }
}