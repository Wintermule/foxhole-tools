/**
 * Discord Webhook Notification System Types
 * Following Forge Protocol v3.0 with mathematical precision
 * European privacy compliance built-in
 */

import { Operation, User, RoleType, OperationStatus } from './index'

// Mathematical constants for optimization and aesthetics
export const PHI = 1.618033988749895 // Golden ratio (15 decimal precision)
export const FIBONACCI_SEQUENCE = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987]

// Discord API Rate Limits (2025 specifications)
export const DISCORD_WEBHOOK_RATE_LIMITS = {
  REQUESTS_PER_SECOND: 30, // Per webhook
  MESSAGES_PER_MINUTE: 30, // Per channel (shared)
  BURST_CAPACITY: Math.floor(30 * PHI), // 48 messages burst with φ-ratio
  BACKOFF_MULTIPLIER: PHI, // Golden ratio backoff
  MAX_RETRIES: 8, // Fibonacci number
} as const

// Webhook Configuration Types
export interface WebhookConfig {
  id: string
  url: string
  tenantId: string
  guildId: string
  channelId: string
  name: string
  avatar?: string
  isActive: boolean
  isHealthy: boolean
  createdAt: Date
  lastUsed?: Date
  lastHealthCheck?: Date
  errorCount: number
  successCount: number
  // GDPR compliance fields
  dataRetentionDays: number
  consentGiven: boolean
  consentTimestamp: Date
}

export type CreateWebhookConfig = Omit<WebhookConfig, 'id' | 'createdAt' | 'lastUsed' | 'lastHealthCheck' | 'errorCount' | 'successCount'>

// Rate Limiting Types
export interface RateLimitState {
  webhookId: string
  requestsInWindow: number
  windowStartTime: number
  lastRequestTime: number
  isRateLimited: boolean
  retryAfter?: number
  fibonacciBackoffIndex: number
}

export interface TokenBucketState {
  tokens: number
  lastRefill: number
  capacity: number
  refillRate: number // tokens per second
}

// Notification Event Types
export type NotificationEventType =
  | 'operation.created'
  | 'operation.updated'
  | 'operation.cancelled'
  | 'operation.completed'
  | 'user.signup'
  | 'user.assigned'
  | 'user.unassigned'
  | 'role.capacity.warning'
  | 'role.capacity.full'
  | 'operation.reminder'
  | 'system.maintenance'

export interface NotificationEvent {
  id: string
  type: NotificationEventType
  tenantId: string
  operationId?: string
  userId?: string
  roleType?: RoleType
  priority: 'low' | 'normal' | 'high' | 'critical'
  scheduledAt?: Date
  createdAt: Date
  data: Record<string, any>
  metadata: {
    source: string
    version: string
    correlationId: string
  }
}

// Message Formatting Types
export interface DiscordEmbed {
  title?: string
  description?: string
  url?: string
  timestamp?: string
  color?: number
  footer?: {
    text: string
    icon_url?: string
  }
  image?: {
    url: string
  }
  thumbnail?: {
    url: string
  }
  author?: {
    name: string
    url?: string
    icon_url?: string
  }
  fields?: {
    name: string
    value: string
    inline?: boolean
  }[]
}

export interface WebhookMessage {
  content?: string
  username?: string
  avatar_url?: string
  tts?: boolean
  embeds?: DiscordEmbed[]
  allowed_mentions?: {
    parse?: ('everyone' | 'users' | 'roles')[]
    users?: string[]
    roles?: string[]
    replied_user?: boolean
  }
}

export interface QueuedWebhookMessage {
  id: string
  webhookId: string
  tenantId: string
  message: WebhookMessage
  priority: number // Higher number = higher priority
  retryCount: number
  maxRetries: number
  scheduledAt: Date
  createdAt: Date
  lastAttempt?: Date
  error?: string
  status: 'pending' | 'sending' | 'sent' | 'failed' | 'cancelled'
}

// Message Processing Types
export interface MessageBatch {
  id: string
  tenantId: string
  messages: QueuedWebhookMessage[]
  batchSize: number
  priority: number
  scheduledAt: Date
  createdAt: Date
  status: 'pending' | 'processing' | 'completed' | 'failed'
}

export interface DeliveryResult {
  messageId: string
  webhookId: string
  success: boolean
  statusCode?: number
  responseTime: number
  rateLimited: boolean
  retryAfter?: number
  error?: {
    code: string
    message: string
    details?: any
  }
  deliveredAt: Date
}

// Circuit Breaker Types
export interface CircuitBreakerState {
  webhookId: string
  state: 'closed' | 'open' | 'half-open'
  failureCount: number
  lastFailureTime?: Date
  nextAttemptTime?: Date
  successCount: number
  failureThreshold: number
  recoveryTimeout: number
}

// Health Check Types
export interface WebhookHealthStatus {
  webhookId: string
  isHealthy: boolean
  lastCheck: Date
  responseTime?: number
  errorMessage?: string
  consecutiveFailures: number
  uptime: number // percentage
  avgResponseTime: number
}

// Analytics and Monitoring Types
export interface WebhookMetrics {
  webhookId: string
  tenantId: string
  timeWindow: {
    start: Date
    end: Date
  }
  totalMessages: number
  successfulDeliveries: number
  failedDeliveries: number
  rateLimitHits: number
  avgResponseTime: number
  p95ResponseTime: number
  errorsByType: Record<string, number>
  deliveryRate: number // messages per minute
}

// Security and Audit Types
export interface WebhookAuditLog {
  id: string
  webhookId: string
  tenantId: string
  action: 'created' | 'updated' | 'deleted' | 'message_sent' | 'health_check' | 'rate_limited'
  userId?: string
  details: Record<string, any>
  ipAddress?: string
  userAgent?: string
  timestamp: Date
  gdprRelevant: boolean
}

// Multi-tenant Security Types
export interface TenantWebhookPermissions {
  tenantId: string
  canCreateWebhooks: boolean
  canUpdateWebhooks: boolean
  canDeleteWebhooks: boolean
  maxWebhooksPerGuild: number
  maxMessagesPerDay: number
  allowedChannelTypes: ('text' | 'news' | 'voice')[]
  restrictedContent: string[]
}

// Configuration and Settings Types
export interface NotificationSettings {
  tenantId: string
  userId?: string
  guildId?: string
  channelId?: string
  enabledEvents: NotificationEventType[]
  quietHours?: {
    start: string // HH:mm format
    end: string // HH:mm format
    timezone: string
  }
  messageFormat: 'compact' | 'detailed' | 'embed'
  mentionPreferences: {
    mentionUsers: boolean
    mentionRoles: boolean
    mentionEveryone: boolean
  }
  rateLimitPreferences: {
    respectChannelLimits: boolean
    prioritizeImportantMessages: boolean
    batchSimilarMessages: boolean
  }
  gdprPreferences: {
    dataRetentionDays: number
    allowAnalytics: boolean
    allowPersonalization: boolean
  }
}

// API Response Types
export interface WebhookApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
    details?: any
  }
  metadata?: {
    rateLimitRemaining?: number
    rateLimitReset?: number
    requestId: string
    processingTime: number
  }
}

export interface PaginatedWebhookResponse<T> extends WebhookApiResponse<{
  items: T[]
  pagination: {
    page: number
    pageSize: number
    total: number
    hasNext: boolean
    hasPrev: boolean
  }
}> {}

// Utility Types for Mathematical Precision
export type FibonacciIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10
export type PhiRatio = typeof PHI
export type WebhookRateLimit = typeof DISCORD_WEBHOOK_RATE_LIMITS[keyof typeof DISCORD_WEBHOOK_RATE_LIMITS]

// Error Types
export class WebhookError extends Error {
  constructor(
    public code: string,
    message: string,
    public webhookId?: string,
    public tenantId?: string,
    public retryable: boolean = false
  ) {
    super(message)
    this.name = 'WebhookError'
  }
}

export class RateLimitError extends WebhookError {
  constructor(
    message: string,
    public retryAfter: number,
    webhookId?: string,
    tenantId?: string
  ) {
    super('RATE_LIMITED', message, webhookId, tenantId, true)
    this.name = 'RateLimitError'
  }
}

export class CircuitBreakerError extends WebhookError {
  constructor(
    message: string,
    public nextAttemptTime: Date,
    webhookId?: string,
    tenantId?: string
  ) {
    super('CIRCUIT_BREAKER_OPEN', message, webhookId, tenantId, true)
    this.name = 'CircuitBreakerError'
  }
}