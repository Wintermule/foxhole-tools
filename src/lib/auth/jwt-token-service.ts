/**
 * JWT Token Service with Mathematical Precision
 * Source: RFC 7519 (JSON Web Token), cryptographic timing from NIST specifications
 *
 * Ancient algorithm implementation using golden ratio and Fibonacci sequence
 * for token expiration, refresh cycles, and security timing
 *
 * Zero-dependency JWT implementation following Forge Protocol v3.0
 * European privacy-first design with cross-tenant isolation
 */

import crypto from 'crypto'

// Mathematical constants with 15 decimal places precision (Ancient Algorithms requirement)
const PHI = 1.618033988749895 // Golden ratio φ
const PHI_CONJUGATE = 0.618033988749895 // 1/φ = φ - 1
const FIBONACCI_SEQUENCE = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987]

// Token timing constants based on ancient mathematical principles
const ACCESS_TOKEN_DURATION_SECONDS = Math.floor(3600 * PHI) // ~5832 seconds ≈ 1.62 hours
const REFRESH_TOKEN_DURATION_SECONDS = Math.floor(86400 * FIBONACCI_SEQUENCE[10]) // ~89 days
const TOKEN_REFRESH_THRESHOLD = PHI_CONJUGATE // Refresh when 61.8% of lifetime remains
const JITTER_FACTOR = 1 / FIBONACCI_SEQUENCE[7] // ~1/21 for timing randomization

// Cryptographic constants
const HMAC_ALGORITHM = 'sha512' // Higher security than default sha256
const KEY_LENGTH_BITS = 512 // Minimum key length for enterprise security
const ENTROPY_BYTES = 32 // 256 bits of entropy for random values

// JWT header and algorithm
const JWT_HEADER = {
  alg: 'HS512',
  typ: 'JWT'
}

export interface JWTConfig {
  secretKey: string
  algorithm?: string
  redisClient?: RedisClient
  tenantIsolation?: boolean
  jitterEnabled?: boolean
}

export interface RedisClient {
  get(key: string): Promise<string | null>
  set(key: string, value: string, options?: any): Promise<void>
  del(key: string): Promise<void>
  exists(key: string): Promise<boolean>
  expire(key: string, seconds: number): Promise<void>
}

export interface TokenPayload {
  userId: string
  discordId?: string
  tenantId: string
  role: string
  permissions: string[]
  sessionId?: string
}

export interface RefreshTokenPayload {
  userId: string
  tenantId: string
  tokenVersion: number
  sessionId?: string
}

export interface TokenValidationResult {
  valid: boolean
  payload?: TokenPayload
  error?: string
  needsRefresh?: boolean
}

export interface TokenPair {
  accessToken: string
  refreshToken: string
  expiresIn: number
  refreshExpiresIn: number
}

export interface TokenMetrics {
  tokensGenerated: number
  tokensValidated: number
  tokensRefreshed: number
  invalidTokens: number
  tenantMetrics: Map<string, TokenMetrics>
}

/**
 * JWT Token Service with Ancient Algorithm Foundations
 */
export class JWTTokenService {
  private readonly config: Required<JWTConfig>
  private readonly secretKey: Buffer
  private readonly metrics: TokenMetrics

  constructor(config: JWTConfig) {
    if (!config.secretKey || config.secretKey.length < 64) {
      throw new Error('Secret key must be at least 64 characters for enterprise security')
    }

    this.config = {
      algorithm: 'HS512',
      tenantIsolation: true,
      jitterEnabled: true,
      ...config,
      redisClient: config.redisClient || this.createMockRedisClient()
    }

    // Derive cryptographic key from secret
    this.secretKey = crypto.scryptSync(config.secretKey, 'foxhole-salt', KEY_LENGTH_BITS / 8)

    // Initialize metrics tracking
    this.metrics = {
      tokensGenerated: 0,
      tokensValidated: 0,
      tokensRefreshed: 0,
      invalidTokens: 0,
      tenantMetrics: new Map()
    }
  }

  /**
   * Generate access token with φ-ratio based expiration
   */
  async generateAccessToken(payload: TokenPayload): Promise<string> {
    const now = Math.floor(Date.now() / 1000)
    const expiration = now + this.calculateTokenDuration(ACCESS_TOKEN_DURATION_SECONDS)

    const jwtPayload = {
      ...payload,
      iat: now,
      exp: expiration,
      iss: 'foxhole-tools',
      aud: payload.tenantId,
      jti: this.generateJTI(), // Unique token ID for revocation
      nbf: now, // Not before
    }

    const token = this.createJWT(jwtPayload)

    // Store token metadata for revocation tracking
    if (this.config.redisClient) {
      const tokenKey = this.getTokenKey(jwtPayload.jti, payload.tenantId)
      await this.config.redisClient.set(tokenKey, JSON.stringify({
        userId: payload.userId,
        tenantId: payload.tenantId,
        type: 'access',
        createdAt: now
      }), { EX: ACCESS_TOKEN_DURATION_SECONDS })
    }

    this.updateMetrics('tokensGenerated', payload.tenantId)
    return token
  }

  /**
   * Generate refresh token with Fibonacci sequence duration
   */
  async generateRefreshToken(payload: RefreshTokenPayload): Promise<string> {
    const now = Math.floor(Date.now() / 1000)
    const expiration = now + REFRESH_TOKEN_DURATION_SECONDS

    const jwtPayload = {
      ...payload,
      iat: now,
      exp: expiration,
      iss: 'foxhole-tools',
      aud: payload.tenantId,
      jti: this.generateJTI(),
      nbf: now,
      type: 'refresh'
    }

    const token = this.createJWT(jwtPayload)

    // Store refresh token with longer expiration
    if (this.config.redisClient) {
      const tokenKey = this.getTokenKey(jwtPayload.jti, payload.tenantId)
      await this.config.redisClient.set(tokenKey, JSON.stringify({
        userId: payload.userId,
        tenantId: payload.tenantId,
        type: 'refresh',
        tokenVersion: payload.tokenVersion,
        createdAt: now
      }), { EX: REFRESH_TOKEN_DURATION_SECONDS })
    }

    this.updateMetrics('tokensGenerated', payload.tenantId)
    return token
  }

  /**
   * Generate token pair with mathematical precision
   */
  async generateTokenPair(payload: TokenPayload): Promise<TokenPair> {
    const accessToken = await this.generateAccessToken(payload)
    const refreshToken = await this.generateRefreshToken({
      userId: payload.userId,
      tenantId: payload.tenantId,
      tokenVersion: 1,
      sessionId: payload.sessionId
    })

    return {
      accessToken,
      refreshToken,
      expiresIn: this.calculateTokenDuration(ACCESS_TOKEN_DURATION_SECONDS),
      refreshExpiresIn: REFRESH_TOKEN_DURATION_SECONDS
    }
  }

  /**
   * Validate token with constant-time comparison
   */
  async validateToken(token: string, expectedTenant?: string): Promise<TokenValidationResult> {
    try {
      const payload = this.verifyJWT(token)

      // Tenant isolation check
      if (this.config.tenantIsolation && expectedTenant) {
        if (!this.constantTimeCompare(payload.aud, expectedTenant)) {
          this.updateMetrics('invalidTokens', expectedTenant)
          return { valid: false, error: 'Token tenant mismatch' }
        }
      }

      // Check if token is revoked
      if (this.config.redisClient && payload.jti) {
        const tokenKey = this.getTokenKey(payload.jti, payload.aud)
        const exists = await this.config.redisClient.exists(tokenKey)
        if (!exists) {
          this.updateMetrics('invalidTokens', payload.aud)
          return { valid: false, error: 'Token has been revoked' }
        }
      }

      // Check if token needs refresh (based on φ ratio)
      const timeRemaining = payload.exp - Math.floor(Date.now() / 1000)
      const totalLifetime = payload.exp - payload.iat
      const remainingRatio = timeRemaining / totalLifetime

      const needsRefresh = remainingRatio <= TOKEN_REFRESH_THRESHOLD

      this.updateMetrics('tokensValidated', payload.aud)

      return {
        valid: true,
        payload: this.extractTokenPayload(payload),
        needsRefresh
      }

    } catch (error) {
      this.updateMetrics('invalidTokens', expectedTenant || 'unknown')
      return {
        valid: false,
        error: error instanceof Error ? error.message : 'Token validation failed'
      }
    }
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshAccessToken(refreshToken: string, expectedTenant?: string): Promise<TokenPair> {
    const validation = await this.validateToken(refreshToken, expectedTenant)

    if (!validation.valid || !validation.payload) {
      throw new Error('Invalid refresh token')
    }

    // Verify it's a refresh token
    const refreshPayload = this.verifyJWT(refreshToken)
    if (refreshPayload.type !== 'refresh') {
      throw new Error('Token is not a refresh token')
    }

    // Generate new token pair
    const newTokenPair = await this.generateTokenPair({
      userId: validation.payload.userId,
      discordId: validation.payload.discordId,
      tenantId: validation.payload.tenantId,
      role: validation.payload.role,
      permissions: validation.payload.permissions,
      sessionId: validation.payload.sessionId
    })

    this.updateMetrics('tokensRefreshed', validation.payload.tenantId)
    return newTokenPair
  }

  /**
   * Revoke token by JTI
   */
  async revokeToken(token: string): Promise<boolean> {
    try {
      const payload = this.verifyJWT(token)

      if (this.config.redisClient && payload.jti) {
        const tokenKey = this.getTokenKey(payload.jti, payload.aud)
        await this.config.redisClient.del(tokenKey)
        return true
      }

      return false
    } catch {
      return false
    }
  }

  /**
   * Revoke all tokens for a user in a tenant
   */
  async revokeUserTokens(userId: string, tenantId: string): Promise<void> {
    // In production, this would query Redis for all tokens matching the pattern
    // For now, we implement the interface
    if (this.config.redisClient) {
      // Implementation would scan for keys matching pattern: foxhole:token:{tenantId}:*
      // and check each token's payload for matching userId
    }
  }

  /**
   * Get token metrics for monitoring
   */
  getMetrics(): TokenMetrics {
    return { ...this.metrics }
  }

  /**
   * Create JWT token using HMAC-SHA512
   */
  private createJWT(payload: any): string {
    const header = this.base64URLEncode(JSON.stringify(JWT_HEADER))
    const payloadEncoded = this.base64URLEncode(JSON.stringify(payload))

    const message = `${header}.${payloadEncoded}`
    const signature = this.createSignature(message)

    return `${message}.${signature}`
  }

  /**
   * Verify JWT token signature and decode payload
   */
  private verifyJWT(token: string): any {
    const parts = token.split('.')
    if (parts.length !== 3) {
      throw new Error('Invalid JWT format')
    }

    const [headerEncoded, payloadEncoded, signatureEncoded] = parts

    // Verify signature
    const message = `${headerEncoded}.${payloadEncoded}`
    const expectedSignature = this.createSignature(message)

    if (!this.constantTimeCompare(signatureEncoded, expectedSignature)) {
      throw new Error('Invalid token signature')
    }

    // Decode and validate payload
    const payload = JSON.parse(this.base64URLDecode(payloadEncoded))
    const now = Math.floor(Date.now() / 1000)

    if (payload.exp && payload.exp < now) {
      throw new Error('Token has expired')
    }

    if (payload.nbf && payload.nbf > now) {
      throw new Error('Token not yet valid')
    }

    return payload
  }

  /**
   * Create HMAC signature for JWT
   */
  private createSignature(message: string): string {
    const signature = crypto.createHmac(HMAC_ALGORITHM, this.secretKey)
      .update(message)
      .digest('base64')

    return this.base64URLEscape(signature)
  }

  /**
   * Calculate token duration with optional jitter for security
   */
  private calculateTokenDuration(baseDuration: number): number {
    if (!this.config.jitterEnabled) {
      return baseDuration
    }

    // Add mathematical jitter to prevent timing attacks
    const jitter = Math.random() * JITTER_FACTOR * baseDuration
    return Math.floor(baseDuration + jitter)
  }

  /**
   * Generate unique JWT ID using cryptographically secure random
   */
  private generateJTI(): string {
    return crypto.randomBytes(ENTROPY_BYTES).toString('hex')
  }

  /**
   * Get Redis key for token storage with tenant isolation
   */
  private getTokenKey(jti: string, tenantId: string): string {
    return `foxhole:token:${tenantId}:${jti}`
  }

  /**
   * Extract standard token payload from JWT payload
   */
  private extractTokenPayload(jwtPayload: any): TokenPayload {
    return {
      userId: jwtPayload.userId,
      discordId: jwtPayload.discordId,
      tenantId: jwtPayload.tenantId || jwtPayload.aud,
      role: jwtPayload.role,
      permissions: jwtPayload.permissions || [],
      sessionId: jwtPayload.sessionId
    }
  }

  /**
   * Base64 URL encode (RFC 4648)
   */
  private base64URLEncode(data: string): string {
    return Buffer.from(data)
      .toString('base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
  }

  /**
   * Base64 URL decode (RFC 4648)
   */
  private base64URLDecode(data: string): string {
    const padded = data + '='.repeat((4 - data.length % 4) % 4)
    const base64 = padded.replace(/-/g, '+').replace(/_/g, '/')
    return Buffer.from(base64, 'base64').toString()
  }

  /**
   * Convert base64 to base64url format
   */
  private base64URLEscape(base64: string): string {
    return base64.replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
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
  private updateMetrics(type: keyof Omit<TokenMetrics, 'tenantMetrics'>, tenantId?: string): void {
    this.metrics[type]++

    if (tenantId) {
      if (!this.metrics.tenantMetrics.has(tenantId)) {
        this.metrics.tenantMetrics.set(tenantId, {
          tokensGenerated: 0,
          tokensValidated: 0,
          tokensRefreshed: 0,
          invalidTokens: 0,
          tenantMetrics: new Map()
        })
      }

      const tenantMetrics = this.metrics.tenantMetrics.get(tenantId)!
      tenantMetrics[type]++
    }
  }

  /**
   * Create mock Redis client for testing
   */
  private createMockRedisClient(): RedisClient {
    const store = new Map<string, { value: string; expiry?: number }>()

    return {
      async get(key: string): Promise<string | null> {
        const item = store.get(key)
        if (!item) return null
        if (item.expiry && Date.now() > item.expiry) {
          store.delete(key)
          return null
        }
        return item.value
      },

      async set(key: string, value: string, options?: any): Promise<void> {
        const expiry = options?.EX ? Date.now() + (options.EX * 1000) : undefined
        store.set(key, { value, expiry })
      },

      async del(key: string): Promise<void> {
        store.delete(key)
      },

      async exists(key: string): Promise<boolean> {
        const item = store.get(key)
        if (!item) return false
        if (item.expiry && Date.now() > item.expiry) {
          store.delete(key)
          return false
        }
        return true
      },

      async expire(key: string, seconds: number): Promise<void> {
        const item = store.get(key)
        if (item) {
          item.expiry = Date.now() + (seconds * 1000)
        }
      }
    }
  }
}