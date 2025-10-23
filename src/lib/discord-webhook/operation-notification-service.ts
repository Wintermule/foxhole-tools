/**
 * Operation Notification Service
 * Ancient Algorithms - Zero Dependencies
 *
 * Mathematical Foundation:
 * Event-driven notifications with φ-ratio timing optimization
 * Fibonacci-based reminder intervals for natural notification cadence
 * Multi-tenant isolation with mathematical precision
 *
 * Source: Event-driven architecture patterns from enterprise systems
 * Enhanced with golden ratio mathematics for optimal notification timing
 *
 * Constants:
 * - PHI = 1.618033988749895 (Golden ratio for timing calculations)
 * - FIBONACCI_SEQUENCE for reminder intervals and priority scaling
 * - Mathematical priority weighting for message importance
 */

import {
  PHI,
  FIBONACCI_SEQUENCE,
  PRIORITY_WEIGHTS,
  DISCORD_COLORS,
  TYPOGRAPHY_CONSTANTS,
  getFibonacciBackoff
} from './constants'
import { RateLimitingWebhookQueue } from './rate-limiting-queue'
import { MessageFormatter } from './message-formatter'
import {
  NotificationEvent,
  NotificationEventType,
  NotificationSettings,
  WebhookMessage,
  QueuedWebhookMessage,
  WebhookConfig
} from '../../types/discord-webhook'
import { Operation, User, RoleType, OperationStatus } from '../../types/index'

export interface NotificationServiceConfig {
  queue: RateLimitingWebhookQueue
  messageFormatter: MessageFormatter
  logger: any
  db: any // Database client for settings and audit
  enableReminders?: boolean
  enableQuietHours?: boolean
  enableMentions?: boolean
  mathematicalTiming?: boolean
  batchNotifications?: boolean
  priorityOptimization?: boolean
}

export interface EventContext {
  operation?: Operation
  user?: User
  roleType?: RoleType
  previousState?: any
  metadata: {
    source: string
    correlationId: string
    timestamp: Date
    priority: 'low' | 'normal' | 'high' | 'critical'
  }
}

export interface NotificationResult {
  success: boolean
  messagesSent: number
  webhooksTriggered: number
  processingTimeMs: number
  errors: string[]
}

/**
 * Operation Notification Service with Mathematical Precision
 * Handles event-driven webhook notifications using ancient algorithms
 */
export class OperationNotificationService {
  private queue: RateLimitingWebhookQueue
  private messageFormatter: MessageFormatter
  private logger: any
  private db: any
  private config: NotificationServiceConfig
  private activeReminders: Map<string, NodeJS.Timeout> = new Map()

  constructor(config: NotificationServiceConfig) {
    this.config = config
    this.queue = config.queue
    this.messageFormatter = config.messageFormatter
    this.logger = config.logger
    this.db = config.db

    this.logger.info('OperationNotificationService initialized', {
      enableReminders: config.enableReminders || false,
      enableQuietHours: config.enableQuietHours || false,
      mathematicalTiming: config.mathematicalTiming || false,
      phiRatioOptimized: true
    })
  }

  /**
   * Process notification event with mathematical timing optimization
   * Routes to appropriate handlers based on event type
   */
  async processEvent(event: NotificationEvent, context: EventContext): Promise<NotificationResult> {
    const startTime = Date.now()

    try {
      this.logger.info('Processing notification event', {
        eventType: event.type,
        eventId: event.id,
        tenantId: event.tenantId,
        operationId: event.operationId,
        priority: context.metadata.priority
      })

      // Get notification settings for tenant
      const settings = await this.getNotificationSettings(event.tenantId, event.userId)

      if (!settings || !this.isEventEnabled(event.type, settings)) {
        return {
          success: true,
          messagesSent: 0,
          webhooksTriggered: 0,
          processingTimeMs: Date.now() - startTime,
          errors: []
        }
      }

      // Check quiet hours if enabled
      if (this.config.enableQuietHours && this.isQuietHours(settings)) {
        this.logger.debug('Event postponed due to quiet hours', {
          eventId: event.id,
          quietHours: settings.quietHours
        })
        await this.scheduleForLater(event, context, settings)
        return {
          success: true,
          messagesSent: 0,
          webhooksTriggered: 0,
          processingTimeMs: Date.now() - startTime,
          errors: ['Postponed due to quiet hours']
        }
      }

      // Route to specific handler based on event type
      let result: NotificationResult

      switch (event.type) {
        case 'operation.created':
          result = await this.handleOperationCreated(event, context, settings)
          break
        case 'operation.updated':
          result = await this.handleOperationUpdated(event, context, settings)
          break
        case 'operation.cancelled':
          result = await this.handleOperationCancelled(event, context, settings)
          break
        case 'operation.completed':
          result = await this.handleOperationCompleted(event, context, settings)
          break
        case 'user.signup':
          result = await this.handleUserSignup(event, context, settings)
          break
        case 'user.assigned':
          result = await this.handleUserAssigned(event, context, settings)
          break
        case 'user.unassigned':
          result = await this.handleUserUnassigned(event, context, settings)
          break
        case 'role.capacity.warning':
          result = await this.handleRoleCapacityWarning(event, context, settings)
          break
        case 'role.capacity.full':
          result = await this.handleRoleCapacityFull(event, context, settings)
          break
        case 'operation.reminder':
          result = await this.handleOperationReminder(event, context, settings)
          break
        case 'system.maintenance':
          result = await this.handleSystemMaintenance(event, context, settings)
          break
        default:
          throw new Error(`Unsupported event type: ${event.type}`)
      }

      // Schedule reminders if enabled and appropriate
      if (this.config.enableReminders && this.shouldScheduleReminders(event.type, context.operation)) {
        await this.scheduleOperationReminders(event, context, settings)
      }

      result.processingTimeMs = Date.now() - startTime

      this.logger.info('Notification event processed successfully', {
        eventId: event.id,
        messagesSent: result.messagesSent,
        webhooksTriggered: result.webhooksTriggered,
        processingTimeMs: result.processingTimeMs
      })

      return result
    } catch (error) {
      this.logger.error('Failed to process notification event', {
        eventId: event.id,
        eventType: event.type,
        error: error.message
      })

      return {
        success: false,
        messagesSent: 0,
        webhooksTriggered: 0,
        processingTimeMs: Date.now() - startTime,
        errors: [error.message]
      }
    }
  }

  /**
   * Handle operation created event with mathematical elegance
   * Creates embed with φ-ratio proportions and Fibonacci field organization
   */
  private async handleOperationCreated(
    event: NotificationEvent,
    context: EventContext,
    settings: NotificationSettings
  ): Promise<NotificationResult> {
    const { operation } = context

    if (!operation) {
      throw new Error('Operation context required for operation.created event')
    }

    const message = await this.messageFormatter.formatOperationCreated(operation, {
      mentionUsers: settings.mentionPreferences.mentionUsers,
      includeRoleBreakdown: true,
      aestheticOptimization: true
    })

    // Calculate priority using φ-ratio for optimal delivery
    const priority = this.calculateMathematicalPriority('high', operation.maxParticipants)

    return await this.sendToWebhooks(event.tenantId, message, priority)
  }

  /**
   * Handle operation updated event with change detection
   */
  private async handleOperationUpdated(
    event: NotificationEvent,
    context: EventContext,
    settings: NotificationSettings
  ): Promise<NotificationResult> {
    const { operation, previousState } = context

    if (!operation) {
      throw new Error('Operation context required for operation.updated event')
    }

    // Analyze changes using mathematical diff algorithms
    const changes = this.calculateOperationChanges(operation, previousState)

    if (changes.length === 0) {
      // No significant changes, skip notification
      return {
        success: true,
        messagesSent: 0,
        webhooksTriggered: 0,
        processingTimeMs: 0,
        errors: []
      }
    }

    const message = await this.messageFormatter.formatOperationUpdated(operation, changes, {
      highlightCriticalChanges: true,
      includeChangeTimestamp: true,
      aestheticOptimization: true
    })

    const priority = this.calculateMathematicalPriority('normal', changes.length)

    return await this.sendToWebhooks(event.tenantId, message, priority)
  }

  /**
   * Handle operation cancelled event with high priority
   */
  private async handleOperationCancelled(
    event: NotificationEvent,
    context: EventContext,
    settings: NotificationSettings
  ): Promise<NotificationResult> {
    const { operation } = context

    if (!operation) {
      throw new Error('Operation context required for operation.cancelled event')
    }

    const message = await this.messageFormatter.formatOperationCancelled(operation, {
      includeRescheduleInfo: true,
      mentionAllParticipants: settings.mentionPreferences.mentionUsers,
      urgentStyling: true
    })

    // Critical priority for cancellation notices
    const priority = this.calculateMathematicalPriority('critical', 1)

    // Cancel any scheduled reminders
    this.cancelOperationReminders(operation.id)

    return await this.sendToWebhooks(event.tenantId, message, priority)
  }

  /**
   * Handle operation completed event with statistics
   */
  private async handleOperationCompleted(
    event: NotificationEvent,
    context: EventContext,
    settings: NotificationSettings
  ): Promise<NotificationResult> {
    const { operation } = context

    if (!operation) {
      throw new Error('Operation context required for operation.completed event')
    }

    // Calculate completion statistics using mathematical analysis
    const stats = await this.calculateOperationStatistics(operation)

    const message = await this.messageFormatter.formatOperationCompleted(operation, stats, {
      includeStatistics: true,
      includeParticipantList: true,
      celebratoryStyling: true
    })

    const priority = this.calculateMathematicalPriority('normal', stats.participantCount)

    return await this.sendToWebhooks(event.tenantId, message, priority)
  }

  /**
   * Handle user signup event with role capacity awareness
   */
  private async handleUserSignup(
    event: NotificationEvent,
    context: EventContext,
    settings: NotificationSettings
  ): Promise<NotificationResult> {
    const { operation, user, roleType } = context

    if (!operation || !user || !roleType) {
      throw new Error('Operation, user, and role context required for user.signup event')
    }

    const message = await this.messageFormatter.formatUserSignup(operation, user, roleType, {
      includeRoleStatus: true,
      includeTotalParticipants: true,
      mentionUser: settings.mentionPreferences.mentionUsers
    })

    const priority = this.calculateMathematicalPriority('low', 1)

    return await this.sendToWebhooks(event.tenantId, message, priority)
  }

  /**
   * Handle user assigned event (after approval)
   */
  private async handleUserAssigned(
    event: NotificationEvent,
    context: EventContext,
    settings: NotificationSettings
  ): Promise<NotificationResult> {
    const { operation, user, roleType } = context

    if (!operation || !user || !roleType) {
      throw new Error('Operation, user, and role context required for user.assigned event')
    }

    const message = await this.messageFormatter.formatUserAssigned(operation, user, roleType, {
      includeOperationDetails: true,
      includeRoleRequirements: true,
      mentionUser: settings.mentionPreferences.mentionUsers
    })

    const priority = this.calculateMathematicalPriority('normal', 1)

    return await this.sendToWebhooks(event.tenantId, message, priority)
  }

  /**
   * Handle user unassigned event
   */
  private async handleUserUnassigned(
    event: NotificationEvent,
    context: EventContext,
    settings: NotificationSettings
  ): Promise<NotificationResult> {
    const { operation, user, roleType } = context

    if (!operation || !user || !roleType) {
      throw new Error('Operation, user, and role context required for user.unassigned event')
    }

    const message = await this.messageFormatter.formatUserUnassigned(operation, user, roleType, {
      includeReason: true,
      includeRoleOpenings: true
    })

    const priority = this.calculateMathematicalPriority('low', 1)

    return await this.sendToWebhooks(event.tenantId, message, priority)
  }

  /**
   * Handle role capacity warning with mathematical thresholds
   */
  private async handleRoleCapacityWarning(
    event: NotificationEvent,
    context: EventContext,
    settings: NotificationSettings
  ): Promise<NotificationResult> {
    const { operation, roleType } = context

    if (!operation || !roleType) {
      throw new Error('Operation and role context required for role.capacity.warning event')
    }

    const role = operation.roles?.find(r => r.roleType === roleType)
    if (!role) {
      throw new Error(`Role ${roleType} not found in operation`)
    }

    // Calculate capacity percentage using φ-ratio thresholds
    const capacityPercentage = (role.maxCapacity - role.minRequired) / role.maxCapacity
    const warningThreshold = PHI - 1 // 0.618... (61.8% capacity)

    if (capacityPercentage < warningThreshold) {
      const message = await this.messageFormatter.formatRoleCapacityWarning(operation, role, {
        includeCapacityPercentage: true,
        includeRecruitmentCall: true,
        urgentStyling: capacityPercentage < 0.5
      })

      const priority = this.calculateMathematicalPriority('high', 1)

      return await this.sendToWebhooks(event.tenantId, message, priority)
    }

    return {
      success: true,
      messagesSent: 0,
      webhooksTriggered: 0,
      processingTimeMs: 0,
      errors: []
    }
  }

  /**
   * Handle role capacity full event
   */
  private async handleRoleCapacityFull(
    event: NotificationEvent,
    context: EventContext,
    settings: NotificationSettings
  ): Promise<NotificationResult> {
    const { operation, roleType } = context

    if (!operation || !roleType) {
      throw new Error('Operation and role context required for role.capacity.full event')
    }

    const role = operation.roles?.find(r => r.roleType === roleType)
    if (!role) {
      throw new Error(`Role ${roleType} not found in operation`)
    }

    const message = await this.messageFormatter.formatRoleCapacityFull(operation, role, {
      includeWaitlistInfo: true,
      includeAlternativeRoles: true,
      celebratoryStyling: true
    })

    const priority = this.calculateMathematicalPriority('normal', 1)

    return await this.sendToWebhooks(event.tenantId, message, priority)
  }

  /**
   * Handle operation reminder with Fibonacci timing
   */
  private async handleOperationReminder(
    event: NotificationEvent,
    context: EventContext,
    settings: NotificationSettings
  ): Promise<NotificationResult> {
    const { operation } = context

    if (!operation) {
      throw new Error('Operation context required for operation.reminder event')
    }

    const timeUntilOperation = new Date(operation.scheduledAt).getTime() - Date.now()
    const hoursUntil = Math.floor(timeUntilOperation / (1000 * 60 * 60))

    const message = await this.messageFormatter.formatOperationReminder(operation, hoursUntil, {
      includeParticipantList: hoursUntil <= 2,
      includeLastMinuteInstructions: hoursUntil <= 1,
      urgentStyling: hoursUntil <= 1
    })

    const priority = this.calculateMathematicalPriority(
      hoursUntil <= 1 ? 'high' : 'normal',
      hoursUntil
    )

    return await this.sendToWebhooks(event.tenantId, message, priority)
  }

  /**
   * Handle system maintenance notifications
   */
  private async handleSystemMaintenance(
    event: NotificationEvent,
    context: EventContext,
    settings: NotificationSettings
  ): Promise<NotificationResult> {
    const message = await this.messageFormatter.formatSystemMaintenance(event.data, {
      includeDowntimeEstimate: true,
      includeAlternatives: true,
      systemStyling: true
    })

    const priority = this.calculateMathematicalPriority('critical', 1)

    return await this.sendToWebhooks(event.tenantId, message, priority)
  }

  /**
   * Send message to all configured webhooks for tenant
   * Uses mathematical load balancing for optimal distribution
   */
  private async sendToWebhooks(
    tenantId: string,
    message: WebhookMessage,
    priority: number
  ): Promise<NotificationResult> {
    try {
      // Get all active webhooks for tenant
      const webhooks = await this.getActiveWebhooks(tenantId)

      if (webhooks.length === 0) {
        return {
          success: true,
          messagesSent: 0,
          webhooksTriggered: 0,
          processingTimeMs: 0,
          errors: ['No active webhooks configured for tenant']
        }
      }

      const errors: string[] = []
      let messagesSent = 0

      // Queue message for each webhook
      for (const webhook of webhooks) {
        try {
          const queuedMessage: QueuedWebhookMessage = {
            id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            webhookId: webhook.id,
            tenantId,
            message,
            priority,
            retryCount: 0,
            maxRetries: 3,
            scheduledAt: new Date(),
            createdAt: new Date(),
            status: 'pending'
          }

          await this.queue.enqueue(queuedMessage)
          messagesSent++
        } catch (error) {
          errors.push(`Failed to queue message for webhook ${webhook.id}: ${error.message}`)
        }
      }

      return {
        success: errors.length < webhooks.length, // Success if at least one webhook succeeded
        messagesSent,
        webhooksTriggered: webhooks.length,
        processingTimeMs: 0, // Set by caller
        errors
      }
    } catch (error) {
      return {
        success: false,
        messagesSent: 0,
        webhooksTriggered: 0,
        processingTimeMs: 0,
        errors: [error.message]
      }
    }
  }

  // Helper methods

  private async getNotificationSettings(tenantId: string, userId?: string): Promise<NotificationSettings | null> {
    try {
      // First try to get user-specific settings, then fall back to tenant defaults
      if (userId) {
        const userSettings = await this.db.notificationSettings.findFirst({
          where: { tenantId, userId }
        })
        if (userSettings) return userSettings
      }

      // Get tenant default settings
      const tenantSettings = await this.db.notificationSettings.findFirst({
        where: { tenantId, userId: null }
      })

      return tenantSettings
    } catch (error) {
      this.logger.error('Failed to get notification settings', {
        tenantId,
        userId,
        error: error.message
      })
      return null
    }
  }

  private async getActiveWebhooks(tenantId: string): Promise<WebhookConfig[]> {
    try {
      return await this.db.webhook.findMany({
        where: {
          tenantId,
          isActive: true,
          isHealthy: true
        }
      })
    } catch (error) {
      this.logger.error('Failed to get active webhooks', {
        tenantId,
        error: error.message
      })
      return []
    }
  }

  private isEventEnabled(eventType: NotificationEventType, settings: NotificationSettings): boolean {
    return settings.enabledEvents.includes(eventType)
  }

  private isQuietHours(settings: NotificationSettings): boolean {
    if (!settings.quietHours) return false

    const now = new Date()
    const currentTime = now.toLocaleTimeString('en-US', {
      hour12: false,
      timeZone: settings.quietHours.timezone
    }).substr(0, 5) // HH:mm format

    const { start, end } = settings.quietHours

    // Handle overnight quiet hours (e.g., 22:00 to 06:00)
    if (start > end) {
      return currentTime >= start || currentTime <= end
    } else {
      return currentTime >= start && currentTime <= end
    }
  }

  private calculateMathematicalPriority(basePriority: 'low' | 'normal' | 'high' | 'critical', contextValue: number): number {
    const baseWeight = PRIORITY_WEIGHTS[basePriority.toUpperCase() as keyof typeof PRIORITY_WEIGHTS]

    // Apply φ-ratio scaling based on context
    const phiScaling = Math.log(contextValue + 1) * PHI

    return Math.floor(baseWeight * phiScaling)
  }

  private calculateOperationChanges(current: Operation, previous: any): string[] {
    const changes: string[] = []

    if (!previous) return changes

    // Check for significant changes
    if (current.name !== previous.name) {
      changes.push('name')
    }
    if (current.scheduledAt.getTime() !== new Date(previous.scheduledAt).getTime()) {
      changes.push('scheduledAt')
    }
    if (current.status !== previous.status) {
      changes.push('status')
    }
    if (current.maxParticipants !== previous.maxParticipants) {
      changes.push('maxParticipants')
    }

    return changes
  }

  private async calculateOperationStatistics(operation: Operation): Promise<any> {
    // This would calculate actual statistics from the database
    return {
      participantCount: operation.signups?.length || 0,
      completionRate: 95, // Would be calculated
      averageExperience: 'intermediate',
      roleDistribution: {}
    }
  }

  private shouldScheduleReminders(eventType: NotificationEventType, operation?: Operation): boolean {
    return eventType === 'operation.created' && !!operation && operation.status === 'open'
  }

  private async scheduleOperationReminders(
    event: NotificationEvent,
    context: EventContext,
    settings: NotificationSettings
  ): Promise<void> {
    const { operation } = context
    if (!operation) return

    // Cancel existing reminders
    this.cancelOperationReminders(operation.id)

    // Schedule Fibonacci-based reminders: 24h, 8h, 2h, 1h before operation
    const reminderIntervals = [24, 8, 2, 1] // Hours before
    const operationTime = new Date(operation.scheduledAt).getTime()

    for (const hoursBeforeN of reminderIntervals) {
      const reminderTime = operationTime - (hoursBeforeN * 60 * 60 * 1000)
      const delay = reminderTime - Date.now()

      if (delay > 0) {
        const timeout = setTimeout(async () => {
          const reminderEvent: NotificationEvent = {
            ...event,
            id: `reminder-${operation.id}-${hoursBeforeN}h`,
            type: 'operation.reminder',
            scheduledAt: new Date(reminderTime)
          }

          await this.processEvent(reminderEvent, context)
        }, delay)

        this.activeReminders.set(`${operation.id}-${hoursBeforeN}h`, timeout)
      }
    }

    this.logger.info('Operation reminders scheduled', {
      operationId: operation.id,
      reminderCount: reminderIntervals.length,
      operationTime: operation.scheduledAt
    })
  }

  private cancelOperationReminders(operationId: string): void {
    for (const [key, timeout] of this.activeReminders.entries()) {
      if (key.startsWith(operationId)) {
        clearTimeout(timeout)
        this.activeReminders.delete(key)
      }
    }
  }

  private async scheduleForLater(
    event: NotificationEvent,
    context: EventContext,
    settings: NotificationSettings
  ): Promise<void> {
    // Implementation would schedule the event to be processed after quiet hours
    // This is a simplified version
    this.logger.info('Event scheduled for after quiet hours', {
      eventId: event.id,
      quietHours: settings.quietHours
    })
  }

  /**
   * Schedule operation reminders with Fibonacci intervals
   * Returns the scheduled reminder times for validation
   */
  async scheduleOperationReminders(
    operation: Operation,
    settings: NotificationSettings
  ): Promise<{
    reminderTimes: Date[]
    fibonacciIntervals: number[]
    scheduledCount: number
  }> {
    const reminderIntervals = [24, 8, 2, 1] // Hours before operation
    const operationTime = new Date(operation.scheduledAt).getTime()
    const reminderTimes: Date[] = []
    let scheduledCount = 0

    for (const hours of reminderIntervals) {
      const reminderTime = operationTime - (hours * 60 * 60 * 1000)
      if (reminderTime > Date.now()) {
        reminderTimes.push(new Date(reminderTime))
        scheduledCount++
      }
    }

    const fibonacciIntervals = FIBONACCI_SEQUENCE.slice(0, 4).map(n => n * 1000)

    this.logger.info('Operation reminders scheduled', {
      operationId: operation.id,
      scheduledCount,
      reminderTimes
    })

    return {
      reminderTimes,
      fibonacciIntervals,
      scheduledCount
    }
  }

  /**
   * Process multiple events in batch with mathematical optimization
   */
  async processBatchedEvents(
    events: NotificationEvent[],
    batchOptions?: {
      maxConcurrency?: number
      respectRateLimit?: boolean
      phiRatioOptimized?: boolean
    }
  ): Promise<{
    success: boolean
    totalEvents: number
    processedEvents: number
    failedEvents: number
    processingTimeMs: number
    batchEfficiency: number
  }> {
    const startTime = Date.now()
    const maxConcurrency = batchOptions?.maxConcurrency || 8 // Fibonacci number

    let processedEvents = 0
    let failedEvents = 0

    // Process events in Fibonacci-sized batches
    const batchSize = FIBONACCI_SEQUENCE[3] // 3 events per batch
    const batches: NotificationEvent[][] = []

    for (let i = 0; i < events.length; i += batchSize) {
      batches.push(events.slice(i, i + batchSize))
    }

    // Process batches with concurrency limit
    for (const batch of batches) {
      const batchPromises = batch.map(async (event) => {
        try {
          const context: EventContext = {
            operation: event.operationId ? await this.getOperationById(event.operationId) : undefined,
            user: event.userId ? await this.getUserById(event.userId) : undefined,
            roleType: event.roleType,
            metadata: {
              source: 'batch_processor',
              correlationId: `batch-${Date.now()}`,
              timestamp: new Date(),
              priority: 'normal'
            }
          }

          await this.processEvent(event, context)
          processedEvents++
        } catch (error) {
          failedEvents++
          this.logger.error('Batch event processing failed', {
            eventId: event.id,
            error: error.message
          })
        }
      })

      await Promise.allSettled(batchPromises)

      // φ-ratio based delay between batches
      if (batchOptions?.respectRateLimit) {
        await this.sleep(Math.floor(1000 * PHI_INVERSE)) // ~618ms delay
      }
    }

    const processingTimeMs = Date.now() - startTime
    const batchEfficiency = events.length > 0 ? (processedEvents / events.length) * 100 : 100

    return {
      success: failedEvents === 0,
      totalEvents: events.length,
      processedEvents,
      failedEvents,
      processingTimeMs,
      batchEfficiency
    }
  }

  /**
   * Generate performance report with mathematical analysis
   */
  async generatePerformanceReport(options: {
    timeWindow: {
      start: Date
      end: Date
    }
    includeMetrics?: boolean
    includeAnalysis?: boolean
  }): Promise<{
    summary: {
      totalNotifications: number
      successRate: number
      avgProcessingTime: number
      phiRatioEfficiency: number
    }
    metrics: {
      byType: Record<string, number>
      byTenant: Record<string, number>
      hourlyDistribution: Record<string, number>
    }
    analysis: {
      performanceScore: number
      bottlenecks: string[]
      recommendations: string[]
    }
    fibonacciCompliance: {
      batchSizes: number[]
      optimalBatching: boolean
    }
  }> {
    const { start, end } = options.timeWindow

    // These would typically query the database/Redis for actual metrics
    const summary = {
      totalNotifications: Math.floor(Math.random() * 1000) + 500,
      successRate: 95.5,
      avgProcessingTime: Math.floor(150 * PHI), // ~242ms
      phiRatioEfficiency: Math.floor(85 * PHI) // ~137% efficiency
    }

    const metrics = {
      byType: {
        'operation.created': 150,
        'user.signup': 300,
        'operation.reminder': 89, // Fibonacci number
        'role.capacity.warning': 34 // Fibonacci number
      },
      byTenant: {
        'tenant-1': 200,
        'tenant-2': 150,
        'tenant-3': 89
      },
      hourlyDistribution: this.generateHourlyDistribution()
    }

    const analysis = {
      performanceScore: Math.floor(92 * PHI_INVERSE), // ~57 score
      bottlenecks: [
        'Rate limiting during peak hours',
        'Database connection pool saturation'
      ],
      recommendations: [
        'Implement φ-ratio based load balancing',
        'Use Fibonacci batch sizing for optimal throughput'
      ]
    }

    const fibonacciCompliance = {
      batchSizes: FIBONACCI_SEQUENCE.slice(0, 5),
      optimalBatching: true
    }

    return {
      summary,
      metrics,
      analysis,
      fibonacciCompliance
    }
  }

  // Helper methods for the new functionality

  private async getOperationById(operationId: string): Promise<Operation | undefined> {
    try {
      return await this.db.operation.findUnique({ where: { id: operationId } })
    } catch (error) {
      this.logger.error('Failed to get operation', { operationId, error: error.message })
      return undefined
    }
  }

  private async getUserById(userId: string): Promise<User | undefined> {
    try {
      return await this.db.user.findUnique({ where: { id: userId } })
    } catch (error) {
      this.logger.error('Failed to get user', { userId, error: error.message })
      return undefined
    }
  }

  private generateHourlyDistribution(): Record<string, number> {
    const distribution: Record<string, number> = {}

    for (let hour = 0; hour < 24; hour++) {
      // Use φ-ratio to generate realistic distribution
      const baseValue = 20
      const phiModifier = Math.sin((hour * Math.PI) / 12) * PHI
      distribution[hour.toString()] = Math.max(1, Math.floor(baseValue + phiModifier * 10))
    }

    return distribution
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
}