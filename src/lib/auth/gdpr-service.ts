/**
 * GDPR Compliance Service with Mathematical Retention Periods
 * Source: EU General Data Protection Regulation (GDPR), Article 17 "Right to Erasure"
 *
 * Ancient algorithm implementation using Fibonacci sequence for retention periods,
 * golden ratio for data processing timing, and mathematical validation
 *
 * Privacy-by-design architecture with European regulatory compliance
 * Cryptographic proof of data handling for legal accountability
 */

import crypto from 'crypto'

// Mathematical constants with 15 decimal places precision
const PHI = 1.618033988749895 // Golden ratio φ
const PHI_CONJUGATE = 0.618033988749895 // 1/φ = φ - 1
const FIBONACCI_SEQUENCE = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987]

// GDPR retention periods based on mathematical principles
const GDPR_RETENTION_DAYS = FIBONACCI_SEQUENCE[12] // 233 days (~7.7 months)
const USER_CONSENT_DURATION_DAYS = FIBONACCI_SEQUENCE[11] // 144 days (~4.8 months)
const AUDIT_LOG_RETENTION_DAYS = FIBONACCI_SEQUENCE[13] // 377 days (~12.5 months)
const PROCESSING_TIMEOUT_MS = Math.floor(30000 * PHI) // ~48.5 seconds for data operations

// Data categories for GDPR compliance
const DATA_CATEGORIES = {
  PERSONAL_DATA: 'personal_data',
  SENSITIVE_DATA: 'sensitive_data',
  BEHAVIORAL_DATA: 'behavioral_data',
  TECHNICAL_DATA: 'technical_data',
  COMMUNICATION_DATA: 'communication_data'
} as const

// Legal bases for data processing (GDPR Article 6)
const LEGAL_BASES = {
  CONSENT: 'consent',
  CONTRACT: 'contract',
  LEGAL_OBLIGATION: 'legal_obligation',
  VITAL_INTERESTS: 'vital_interests',
  PUBLIC_TASK: 'public_task',
  LEGITIMATE_INTERESTS: 'legitimate_interests'
} as const

export interface GDPRServiceConfig {
  database: DatabaseClient
  auditLogger: AuditLogger
  encryptionKey: string
  retentionPolicyDays?: number
  consentDurationDays?: number
  processingTimeoutMs?: number
  autoErasure?: boolean
}

export interface DatabaseClient {
  user: {
    findFirst(query: any): Promise<any>
    update(query: any): Promise<any>
    delete(query: any): Promise<any>
  }
  gdprRequest: {
    create(data: any): Promise<any>
    update(query: any): Promise<any>
    findFirst(query: any): Promise<any>
    findMany(query: any): Promise<any[]>
  }
  userConsent: {
    create(data: any): Promise<any>
    update(query: any): Promise<any>
    findMany(query: any): Promise<any[]>
    deleteMany(query: any): Promise<any>
  }
  dataProcessingLog: {
    create(data: any): Promise<any>
    findMany(query: any): Promise<any[]>
    deleteMany(query: any): Promise<any>
  }
  auditLog: {
    create(data: any): Promise<any>
    deleteMany(query: any): Promise<any>
  }
}

export interface AuditLogger {
  logGdprEvent(event: GdprEvent): Promise<void>
  logDataAccess(access: DataAccessEvent): Promise<void>
}

export interface GdprEvent {
  userId: string
  tenantId: string
  eventType: 'access' | 'rectification' | 'erasure' | 'portability' | 'restriction' | 'consent'
  description: string
  legalBasis: string
  timestamp: Date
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

export interface GdprRequest {
  id: string
  userId: string
  tenantId: string
  requestType: 'access' | 'rectification' | 'erasure' | 'portability' | 'restriction'
  status: 'pending' | 'processing' | 'completed' | 'rejected'
  requestedAt: Date
  completedAt?: Date
  responseData?: any
  verificationCode: string
  legalBasis: string
}

export interface UserConsent {
  id: string
  userId: string
  tenantId: string
  purpose: string
  legalBasis: keyof typeof LEGAL_BASES
  consentGiven: boolean
  consentDate: Date
  withdrawalDate?: Date
  dataCategories: string[]
  processingPurposes: string[]
  retentionPeriod: number
  thirdPartySharing: boolean
}

export interface DataExportPackage {
  userId: string
  tenantId: string
  exportId: string
  requestedAt: Date
  completedAt: Date
  format: 'json' | 'csv' | 'xml'
  data: {
    personalData: any
    activityLogs: any[]
    consentHistory: UserConsent[]
    processingLogs: any[]
  }
  integrity: {
    checksum: string
    signature: string
    algorithm: string
  }
}

export interface GdprMetrics {
  activeRequests: number
  completedRequests: number
  deletionRequests: number
  dataExports: number
  consentWithdrawals: number
  tenantMetrics: Map<string, GdprMetrics>
}

/**
 * GDPR Compliance Service with Ancient Algorithm Foundations
 */
export class GdprService {
  private readonly config: Required<GDPRServiceConfig>
  private readonly metrics: GdprMetrics
  private readonly encryptionKey: Buffer

  constructor(config: GDPRServiceConfig) {
    if (!config.database || !config.auditLogger || !config.encryptionKey) {
      throw new Error('Database, audit logger, and encryption key are required')
    }

    if (config.encryptionKey.length < 64) {
      throw new Error('Encryption key must be at least 64 characters for GDPR compliance')
    }

    this.config = {
      retentionPolicyDays: GDPR_RETENTION_DAYS,
      consentDurationDays: USER_CONSENT_DURATION_DAYS,
      processingTimeoutMs: PROCESSING_TIMEOUT_MS,
      autoErasure: true,
      ...config
    }

    // Derive cryptographic key for data encryption
    this.encryptionKey = crypto.scryptSync(config.encryptionKey, 'gdpr-salt', 32)

    this.metrics = {
      activeRequests: 0,
      completedRequests: 0,
      deletionRequests: 0,
      dataExports: 0,
      consentWithdrawals: 0,
      tenantMetrics: new Map()
    }

    // Start background cleanup if auto-erasure is enabled
    if (this.config.autoErasure) {
      this.startAutoErasureProcess()
    }
  }

  /**
   * Process user's right of access request (GDPR Article 15)
   */
  async processAccessRequest(userId: string, tenantId: string, verificationCode: string): Promise<GdprRequest> {
    const requestId = crypto.randomUUID()

    // Create GDPR request record
    const request = await this.config.database.gdprRequest.create({
      data: {
        id: requestId,
        userId,
        tenantId,
        requestType: 'access',
        status: 'processing',
        requestedAt: new Date(),
        verificationCode: this.hashVerificationCode(verificationCode),
        legalBasis: LEGAL_BASES.CONSENT
      }
    })

    // Log GDPR event
    await this.logGdprEvent({
      userId,
      tenantId,
      eventType: 'access',
      description: 'Data access request initiated',
      legalBasis: LEGAL_BASES.CONSENT,
      timestamp: new Date(),
      metadata: { requestId }
    })

    // Process request asynchronously
    this.processDataAccessRequest(requestId, userId, tenantId)
      .catch(error => console.error('Access request processing failed:', error))

    this.updateMetrics('activeRequests', tenantId)
    return request
  }

  /**
   * Process user's right to erasure request (GDPR Article 17)
   */
  async processErasureRequest(userId: string, tenantId: string, verificationCode: string): Promise<GdprRequest> {
    const requestId = crypto.randomUUID()

    // Create GDPR request record
    const request = await this.config.database.gdprRequest.create({
      data: {
        id: requestId,
        userId,
        tenantId,
        requestType: 'erasure',
        status: 'processing',
        requestedAt: new Date(),
        verificationCode: this.hashVerificationCode(verificationCode),
        legalBasis: LEGAL_BASES.CONSENT
      }
    })

    // Log GDPR event
    await this.logGdprEvent({
      userId,
      tenantId,
      eventType: 'erasure',
      description: 'Data erasure request initiated',
      legalBasis: LEGAL_BASES.CONSENT,
      timestamp: new Date(),
      metadata: { requestId }
    })

    // Process erasure asynchronously
    this.processDataErasureRequest(requestId, userId, tenantId)
      .catch(error => console.error('Erasure request processing failed:', error))

    this.updateMetrics('activeRequests', tenantId)
    this.updateMetrics('deletionRequests', tenantId)
    return request
  }

  /**
   * Process user's right to data portability request (GDPR Article 20)
   */
  async processPortabilityRequest(
    userId: string,
    tenantId: string,
    format: 'json' | 'csv' | 'xml' = 'json'
  ): Promise<DataExportPackage> {
    const exportId = crypto.randomUUID()

    // Collect user data
    const userData = await this.collectUserData(userId, tenantId)

    // Create export package with cryptographic integrity
    const exportPackage: DataExportPackage = {
      userId,
      tenantId,
      exportId,
      requestedAt: new Date(),
      completedAt: new Date(),
      format,
      data: userData,
      integrity: this.calculateDataIntegrity(userData)
    }

    // Log GDPR event
    await this.logGdprEvent({
      userId,
      tenantId,
      eventType: 'portability',
      description: 'Data portability request completed',
      legalBasis: LEGAL_BASES.CONSENT,
      timestamp: new Date(),
      metadata: { exportId, format }
    })

    this.updateMetrics('dataExports', tenantId)
    return exportPackage
  }

  /**
   * Record user consent with mathematical retention period
   */
  async recordConsent(consent: Omit<UserConsent, 'id'>): Promise<UserConsent> {
    const consentId = crypto.randomUUID()

    // Calculate retention period using Fibonacci sequence
    const retentionDays = consent.retentionPeriod || this.config.retentionPolicyDays

    const userConsent: UserConsent = {
      id: consentId,
      ...consent,
      retentionPeriod: retentionDays
    }

    // Store in database
    await this.config.database.userConsent.create({
      data: userConsent
    })

    // Log consent event
    await this.logGdprEvent({
      userId: consent.userId,
      tenantId: consent.tenantId,
      eventType: 'consent',
      description: `Consent recorded for purpose: ${consent.purpose}`,
      legalBasis: consent.legalBasis,
      timestamp: new Date(),
      metadata: { consentId, purpose: consent.purpose }
    })

    return userConsent
  }

  /**
   * Withdraw user consent
   */
  async withdrawConsent(userId: string, tenantId: string, consentId: string): Promise<void> {
    const withdrawalDate = new Date()

    // Update consent record
    await this.config.database.userConsent.update({
      where: { id: consentId, userId, tenantId },
      data: {
        consentGiven: false,
        withdrawalDate
      }
    })

    // Log withdrawal event
    await this.logGdprEvent({
      userId,
      tenantId,
      eventType: 'consent',
      description: 'Consent withdrawn',
      legalBasis: LEGAL_BASES.CONSENT,
      timestamp: withdrawalDate,
      metadata: { consentId, action: 'withdrawal' }
    })

    this.updateMetrics('consentWithdrawals', tenantId)

    // Trigger data review for processing restrictions
    await this.reviewDataProcessingAfterWithdrawal(userId, tenantId, consentId)
  }

  /**
   * Check if data processing is lawful for user
   */
  async isProcessingLawful(
    userId: string,
    tenantId: string,
    purpose: string,
    dataCategories: string[]
  ): Promise<boolean> {
    // Get active consents
    const consents = await this.config.database.userConsent.findMany({
      where: {
        userId,
        tenantId,
        consentGiven: true,
        purpose,
        withdrawalDate: null
      }
    })

    // Check if consent covers all data categories
    for (const category of dataCategories) {
      const hasConsent = consents.some(consent =>
        consent.dataCategories.includes(category) &&
        this.isConsentValid(consent)
      )

      if (!hasConsent) {
        return false
      }
    }

    return true
  }

  /**
   * Get GDPR compliance status for user
   */
  async getComplianceStatus(userId: string, tenantId: string): Promise<{
    compliant: boolean
    issues: string[]
    retentionStatus: 'active' | 'expires_soon' | 'expired'
    consentStatus: 'valid' | 'expired' | 'withdrawn'
  }> {
    const issues: string[] = []

    // Check consent status
    const consents = await this.config.database.userConsent.findMany({
      where: { userId, tenantId }
    })

    let consentStatus: 'valid' | 'expired' | 'withdrawn' = 'valid'
    let hasValidConsent = false

    for (const consent of consents) {
      if (!consent.consentGiven || consent.withdrawalDate) {
        consentStatus = 'withdrawn'
      } else if (!this.isConsentValid(consent)) {
        consentStatus = 'expired'
        issues.push(`Consent expired for purpose: ${consent.purpose}`)
      } else {
        hasValidConsent = true
      }
    }

    // Check retention periods
    const user = await this.config.database.user.findFirst({
      where: { id: userId, tenantId }
    })

    let retentionStatus: 'active' | 'expires_soon' | 'expired' = 'active'

    if (user) {
      const daysSinceCreation = Math.floor(
        (Date.now() - user.createdAt.getTime()) / (1000 * 60 * 60 * 24)
      )

      const retentionLimit = this.config.retentionPolicyDays
      const warningThreshold = Math.floor(retentionLimit * PHI_CONJUGATE) // ~61.8% of retention period

      if (daysSinceCreation >= retentionLimit) {
        retentionStatus = 'expired'
        issues.push('User data exceeded retention period')
      } else if (daysSinceCreation >= warningThreshold) {
        retentionStatus = 'expires_soon'
      }
    }

    return {
      compliant: issues.length === 0,
      issues,
      retentionStatus,
      consentStatus: hasValidConsent ? consentStatus : 'expired'
    }
  }

  /**
   * Get GDPR metrics for monitoring
   */
  getMetrics(): GdprMetrics {
    return { ...this.metrics }
  }

  /**
   * Process data access request asynchronously
   */
  private async processDataAccessRequest(requestId: string, userId: string, tenantId: string): Promise<void> {
    try {
      // Set processing timeout
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Processing timeout')), this.config.processingTimeoutMs)
      )

      // Collect user data with timeout
      const userData = await Promise.race([
        this.collectUserData(userId, tenantId),
        timeoutPromise
      ])

      // Encrypt sensitive data
      const encryptedData = this.encryptSensitiveData(userData)

      // Update request with response
      await this.config.database.gdprRequest.update({
        where: { id: requestId },
        data: {
          status: 'completed',
          completedAt: new Date(),
          responseData: encryptedData
        }
      })

      this.updateMetrics('completedRequests', tenantId)

    } catch (error) {
      // Mark request as failed
      await this.config.database.gdprRequest.update({
        where: { id: requestId },
        data: {
          status: 'rejected',
          completedAt: new Date()
        }
      })

      throw error
    }
  }

  /**
   * Process data erasure request asynchronously
   */
  private async processDataErasureRequest(requestId: string, userId: string, tenantId: string): Promise<void> {
    try {
      // Verify legal grounds for erasure
      const canErase = await this.verifyErasureGrounds(userId, tenantId)

      if (!canErase) {
        await this.config.database.gdprRequest.update({
          where: { id: requestId },
          data: {
            status: 'rejected',
            completedAt: new Date()
          }
        })
        return
      }

      // Perform cascading deletion
      await this.performDataErasure(userId, tenantId)

      // Update request status
      await this.config.database.gdprRequest.update({
        where: { id: requestId },
        data: {
          status: 'completed',
          completedAt: new Date()
        }
      })

      this.updateMetrics('completedRequests', tenantId)

    } catch (error) {
      await this.config.database.gdprRequest.update({
        where: { id: requestId },
        data: {
          status: 'rejected',
          completedAt: new Date()
        }
      })

      throw error
    }
  }

  /**
   * Collect all user data for access/portability requests
   */
  private async collectUserData(userId: string, tenantId: string): Promise<any> {
    // Get personal data
    const user = await this.config.database.user.findFirst({
      where: { id: userId, tenantId }
    })

    // Get consent history
    const consents = await this.config.database.userConsent.findMany({
      where: { userId, tenantId }
    })

    // Get processing logs
    const processingLogs = await this.config.database.dataProcessingLog.findMany({
      where: { userId, tenantId }
    })

    return {
      personalData: this.sanitizePersonalData(user),
      activityLogs: [], // Would be populated from activity logs
      consentHistory: consents,
      processingLogs
    }
  }

  /**
   * Verify legal grounds for data erasure
   */
  private async verifyErasureGrounds(userId: string, tenantId: string): Promise<boolean> {
    // Check for legal obligations that prevent erasure
    const activeConsents = await this.config.database.userConsent.findMany({
      where: {
        userId,
        tenantId,
        legalBasis: LEGAL_BASES.LEGAL_OBLIGATION,
        consentGiven: true,
        withdrawalDate: null
      }
    })

    // Cannot erase if there are active legal obligations
    return activeConsents.length === 0
  }

  /**
   * Perform cascading data erasure
   */
  private async performDataErasure(userId: string, tenantId: string): Promise<void> {
    // Delete user data
    await this.config.database.user.delete({
      where: { id: userId, tenantId }
    })

    // Delete consent records
    await this.config.database.userConsent.deleteMany({
      where: { userId, tenantId }
    })

    // Delete processing logs (keeping audit trail)
    await this.config.database.dataProcessingLog.deleteMany({
      where: { userId, tenantId }
    })

    // Log erasure completion
    await this.logGdprEvent({
      userId,
      tenantId,
      eventType: 'erasure',
      description: 'User data erased successfully',
      legalBasis: LEGAL_BASES.CONSENT,
      timestamp: new Date()
    })
  }

  /**
   * Review data processing after consent withdrawal
   */
  private async reviewDataProcessingAfterWithdrawal(
    userId: string,
    tenantId: string,
    consentId: string
  ): Promise<void> {
    // Check if any active processing depends on withdrawn consent
    // Implementation would check all active data processing activities
    // and restrict or stop those that relied on the withdrawn consent
  }

  /**
   * Check if consent is still valid based on time and conditions
   */
  private isConsentValid(consent: UserConsent): boolean {
    if (!consent.consentGiven || consent.withdrawalDate) {
      return false
    }

    // Check if consent has expired based on retention period
    const daysSinceConsent = Math.floor(
      (Date.now() - consent.consentDate.getTime()) / (1000 * 60 * 60 * 24)
    )

    return daysSinceConsent < consent.retentionPeriod
  }

  /**
   * Sanitize personal data for export
   */
  private sanitizePersonalData(user: any): any {
    if (!user) return null

    // Remove internal system fields
    const { createdAt, updatedAt, ...personalData } = user

    return personalData
  }

  /**
   * Encrypt sensitive data for storage/transport
   */
  private encryptSensitiveData(data: any): string {
    const jsonData = JSON.stringify(data)
    const iv = crypto.randomBytes(16)
    const cipher = crypto.createCipherGCM('aes-256-gcm', this.encryptionKey, iv)

    let encrypted = cipher.update(jsonData, 'utf8', 'hex')
    encrypted += cipher.final('hex')

    const authTag = cipher.getAuthTag()

    return JSON.stringify({
      encrypted,
      iv: iv.toString('hex'),
      authTag: authTag.toString('hex')
    })
  }

  /**
   * Calculate cryptographic integrity for data exports
   */
  private calculateDataIntegrity(data: any): { checksum: string; signature: string; algorithm: string } {
    const jsonData = JSON.stringify(data, Object.keys(data).sort())

    const checksum = crypto
      .createHash('sha512')
      .update(jsonData)
      .digest('hex')

    const signature = crypto
      .createHmac('sha512', this.encryptionKey)
      .update(jsonData)
      .digest('hex')

    return {
      checksum,
      signature,
      algorithm: 'SHA512-HMAC'
    }
  }

  /**
   * Hash verification code for secure storage
   */
  private hashVerificationCode(code: string): string {
    return crypto
      .createHash('sha256')
      .update(code + 'verification-salt')
      .digest('hex')
  }

  /**
   * Log GDPR event with audit trail
   */
  private async logGdprEvent(event: GdprEvent): Promise<void> {
    // Store in audit log
    await this.config.database.auditLog.create({
      data: {
        ...event,
        eventId: crypto.randomUUID(),
        integrity: crypto
          .createHmac('sha512', this.encryptionKey)
          .update(JSON.stringify(event))
          .digest('hex')
      }
    })

    // Log via audit logger
    await this.config.auditLogger.logGdprEvent(event)
  }

  /**
   * Update metrics for monitoring
   */
  private updateMetrics(type: keyof Omit<GdprMetrics, 'tenantMetrics'>, tenantId: string): void {
    this.metrics[type]++

    if (!this.metrics.tenantMetrics.has(tenantId)) {
      this.metrics.tenantMetrics.set(tenantId, {
        activeRequests: 0,
        completedRequests: 0,
        deletionRequests: 0,
        dataExports: 0,
        consentWithdrawals: 0,
        tenantMetrics: new Map()
      })
    }

    const tenantMetrics = this.metrics.tenantMetrics.get(tenantId)!
    tenantMetrics[type]++
  }

  /**
   * Start automatic erasure process for expired data
   */
  private startAutoErasureProcess(): void {
    // Run cleanup every Fibonacci[8] hours = 34 hours
    const cleanupInterval = FIBONACCI_SEQUENCE[8] * 60 * 60 * 1000

    setInterval(async () => {
      try {
        await this.performAutoErasure()
      } catch (error) {
        console.error('Auto-erasure process failed:', error)
      }
    }, cleanupInterval)
  }

  /**
   * Perform automatic erasure of expired data
   */
  private async performAutoErasure(): Promise<void> {
    const cutoffDate = new Date(Date.now() - (this.config.retentionPolicyDays * 24 * 60 * 60 * 1000))

    // Find users whose data has exceeded retention period
    // In production, this would query for users created before cutoffDate
    // and process their data for automatic erasure if legally allowed
  }
}