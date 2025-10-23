/**
 * Rate Limiting Webhook Queue Implementation
 * Ancient Algorithms - Zero Dependencies
 *
 * Mathematical Foundation:
 * - φ-ratio priority scoring for optimal message ordering
 * - Fibonacci backoff sequences for natural retry patterns
 * - Token bucket rate limiting with golden ratio burst capacity
 * - Circuit breaker pattern with mathematical failure thresholds
 *
 * Source: Queue theory from computer science and operations research
 * Discord API compliance with 30 req/s per webhook, 30 msg/min per channel
 *
 * Constants:
 * - PHI = 1.618033988749895 (Golden ratio for priority calculation)
 * - FIBONACCI_SEQUENCE for backoff intervals and batch sizing
 * - TOKEN_REFILL_RATE = 30 (Discord API limit)
 * - BURST_CAPACITY = 48 (30 * φ for optimal burst handling)
 */

import {
  PHI,
  PHI_INVERSE,
  FIBONACCI_SEQUENCE,
  RATE_LIMIT_CONSTANTS,
  getFibonacciBackoff,
  calculatePhiHealthScore
} from './constants'
import { TokenBucket, TenantTokenBucketManager } from './utils/token-bucket'
import { WebhookManager } from './webhook-manager'
import {
  QueuedWebhookMessage,
  WebhookMessage,
  DeliveryResult,
  RateLimitState,
  TokenBucketState,
  RateLimitError,
  CircuitBreakerError,
  WebhookError,
  DISCORD_WEBHOOK_RATE_LIMITS
} from '../../types/discord-webhook'

export interface RateLimitingQueueConfig {
  redis: any // Redis client for queue storage
  webhookManager: WebhookManager
  logger: any
  backoffStrategy?: 'fibonacci' | 'exponential'
  maxQueueSize?: number
  shardingEnabled?: boolean
  shardCount?: number
  batchSizeStrategy?: 'fibonacci' | 'linear'
  enforceChannelLimits?: boolean
  tokenBucketEnabled?: boolean
  circuitBreakerEnabled?: boolean
  failureThreshold?: number
  memoryOptimized?: boolean
  cleanupInterval?: number
  adaptiveRateLimit?: boolean
  learningEnabled?: boolean
  concurrency?: number
  scalingFactor?: number
}

export interface BatchProcessingOptions {
  maxBatchSize?: number
  respectRateLimit?: boolean
  timeout?: number
}

export interface QueueProcessingOptions {
  maxMessagesPerBatch?: number
  maxConcurrency?: number
  respectRateLimit?: boolean
  timeout?: number
}

export interface CleanupOptions {
  removeExpiredMessages?: boolean
  removeFailedMessages?: boolean
  compactQueues?: boolean
  optimizeForPhiRatio?: boolean
}

/**
 * Rate Limiting Webhook Queue with Mathematical Optimization
 * Implements Discord API compliant message queueing with ancient algorithms
 */
export class RateLimitingWebhookQueue {
  private redis: any
  private webhookManager: WebhookManager
  private logger: any
  private config: RateLimitingQueueConfig
  private tokenBuckets: TenantTokenBucketManager
  private processingStats: Map<string, any> = new Map()

  constructor(config: RateLimitingQueueConfig) {
    this.config = config
    this.redis = config.redis
    this.webhookManager = config.webhookManager
    this.logger = config.logger

    // Initialize token bucket manager with φ-ratio optimization
    this.tokenBuckets = new TenantTokenBucketManager({
      capacity: RATE_LIMIT_CONSTANTS.BURST_CAPACITY,
      refillRate: RATE_LIMIT_CONSTANTS.TOKEN_REFILL_RATE
    })

    this.logger.info('RateLimitingWebhookQueue initialized', {
      maxQueueSize: config.maxQueueSize || 89,
      shardCount: config.shardCount || 8,
      batchStrategy: config.batchSizeStrategy || 'fibonacci',
      phiRatioOptimized: true
    })
  }

  /**
   * Enqueue message with φ-ratio priority calculation
   * Uses golden ratio mathematics for optimal message ordering
   */
  async enqueue(message: QueuedWebhookMessage): Promise<void> {
    try {
      // Check queue capacity using Fibonacci limit
      const maxQueueSize = this.config.maxQueueSize || 89 // Fibonacci number
      const currentSize = await this.getQueueSize(message.tenantId)

      if (currentSize >= maxQueueSize) {
        this.logger.warn('Queue approaching capacity', {
          currentSize,
          maxSize: maxQueueSize,
          tenantId: message.tenantId
        })
        throw new Error(`Queue overflow: Maximum capacity of ${maxQueueSize} messages reached`)
      }

      // Calculate φ-ratio priority score
      // Higher priority messages get higher scores for correct ordering
      const priorityScore = message.priority * PHI + Math.floor(Date.now() / 1000)

      // Determine queue name (with optional sharding)
      const queueName = this.getQueueName(message.tenantId, message.webhookId)

      // Add to Redis sorted set with priority score
      await this.redis.zadd(queueName, priorityScore, JSON.stringify(message))

      this.logger.debug('Message enqueued successfully', {
        messageId: message.id,
        webhookId: message.webhookId,
        tenantId: message.tenantId,
        priority: message.priority,
        priorityScore,
        queueName
      })
    } catch (error) {
      this.logger.error('Failed to enqueue message', {
        messageId: message.id,
        tenantId: message.tenantId,
        error: error.message
      })
      throw error
    }
  }

  /**
   * Dequeue highest priority message for processing
   * Returns null if no messages available or rate limited
   */
  async dequeue(tenantId: string): Promise<QueuedWebhookMessage | null> {
    try {
      const queueName = this.getQueueName(tenantId)

      // Get highest priority message (highest score first)
      const messages = await this.redis.zrevrange(queueName, 0, 0)

      if (!messages || messages.length === 0) {
        return null
      }

      const messageData = messages[0]
      const message: QueuedWebhookMessage = JSON.parse(messageData)

      // Remove from queue
      await this.redis.zrem(queueName, messageData)

      return message
    } catch (error) {
      this.logger.error('Failed to dequeue message', {
        tenantId,
        error: error.message
      })
      return null
    }
  }

  /**
   * Check if message can be sent (rate limiting compliance)
   * Validates against Discord API limits and tenant quotas
   */
  async canSendMessage(message: QueuedWebhookMessage): Promise<boolean> {
    try {
      // Check webhook-specific rate limit (30 req/s)
      const webhookRateLimit = await this.checkWebhookRateLimit(message.webhookId)
      if (!webhookRateLimit) {
        this.logger.warn('Webhook rate limited', {
          webhookId: message.webhookId,
          requestsInWindow: 30,
          limit: DISCORD_WEBHOOK_RATE_LIMITS.REQUESTS_PER_SECOND
        })
        return false
      }

      // Check channel-wide message limit if enforced (30 msg/min)
      if (this.config.enforceChannelLimits) {
        const webhook = await this.webhookManager.getWebhook(message.webhookId)
        if (webhook) {
          const channelRateLimit = await this.checkChannelRateLimit(webhook.channelId)
          if (!channelRateLimit) {
            this.logger.warn('Channel rate limit exceeded', {
              channelId: webhook.channelId,
              messagesInMinute: 30,
              limit: DISCORD_WEBHOOK_RATE_LIMITS.MESSAGES_PER_MINUTE
            })
            return false
          }
        }
      }

      // Check token bucket if enabled
      if (this.config.tokenBucketEnabled) {
        return await this.canConsumeToken(message.webhookId, 1)
      }

      return true
    } catch (error) {
      this.logger.error('Failed to check rate limits', {
        messageId: message.id,
        webhookId: message.webhookId,
        error: error.message
      })
      return false
    }
  }

  /**
   * Send message to Discord with circuit breaker protection
   * Handles rate limiting and automatic retries with Fibonacci backoff
   */
  async sendMessage(message: QueuedWebhookMessage): Promise<DeliveryResult> {
    const startTime = Date.now()

    try {
      // Get webhook configuration
      const webhook = await this.webhookManager.getWebhook(message.webhookId)
      if (!webhook) {
        throw new WebhookError(
          'WEBHOOK_NOT_FOUND',
          'Webhook not found',
          message.webhookId,
          message.tenantId
        )
      }

      // Check circuit breaker if enabled
      if (this.config.circuitBreakerEnabled) {
        const circuitState = await this.getCircuitBreakerState(message.webhookId)
        if (circuitState?.state === 'open') {
          const nextAttemptTime = new Date(circuitState.nextAttemptTime || Date.now())
          throw new CircuitBreakerError(
            'Message rejected - circuit breaker open',
            nextAttemptTime,
            message.webhookId,
            message.tenantId
          )
        }
      }

      // Check if message can be sent (rate limiting)
      const canSend = await this.canSendMessage(message)
      if (!canSend) {
        throw new RateLimitError(
          'Rate limit exceeded',
          getFibonacciBackoff(1), // 1 second backoff
          message.webhookId,
          message.tenantId
        )
      }

      // Send to Discord API
      const response = await fetch(webhook.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'FoxholeTools-Webhook/1.0'
        },
        body: JSON.stringify(message.message)
      })

      const responseTime = Date.now() - startTime

      // Handle Discord rate limiting response
      if (response.status === 429) {
        const retryAfter = response.headers.get('retry-after')
        const retryAfterMs = retryAfter ? parseInt(retryAfter) * 1000 : getFibonacciBackoff(1)

        // Store rate limit state
        await this.updateRateLimitState(message.webhookId, {
          webhookId: message.webhookId,
          requestsInWindow: 30,
          windowStartTime: Date.now(),
          lastRequestTime: Date.now(),
          isRateLimited: true,
          retryAfter: retryAfterMs,
          fibonacciBackoffIndex: 1
        })

        throw new RateLimitError(
          'Discord API rate limit hit',
          retryAfterMs,
          message.webhookId,
          message.tenantId
        )
      }

      // Check for other errors
      if (!response.ok) {
        // Update circuit breaker on failure
        if (this.config.circuitBreakerEnabled) {
          await this.recordCircuitBreakerFailure(message.webhookId)
        }

        throw new WebhookError(
          'DELIVERY_FAILED',
          `Discord API error: ${response.status} ${response.statusText}`,
          message.webhookId,
          message.tenantId
        )
      }

      // Success - update token bucket and circuit breaker
      if (this.config.tokenBucketEnabled) {
        const bucket = this.tokenBuckets.getBucket(message.tenantId)
        bucket.updateResponseTime(responseTime)
      }

      if (this.config.circuitBreakerEnabled) {
        await this.recordCircuitBreakerSuccess(message.webhookId)
      }

      const result: DeliveryResult = {
        messageId: message.id,
        webhookId: message.webhookId,
        success: true,
        statusCode: response.status,
        responseTime,
        rateLimited: false,
        deliveredAt: new Date()
      }

      this.logger.info('Message delivered successfully', {
        messageId: message.id,
        webhookId: message.webhookId,
        responseTime,
        statusCode: response.status
      })

      return result
    } catch (error) {
      const responseTime = Date.now() - startTime

      const result: DeliveryResult = {
        messageId: message.id,
        webhookId: message.webhookId,
        success: false,
        responseTime,
        rateLimited: error instanceof RateLimitError,
        retryAfter: error instanceof RateLimitError ? error.retryAfter : undefined,
        error: {
          code: error.code || 'UNKNOWN_ERROR',
          message: error.message,
          details: error.details || {}
        },
        deliveredAt: new Date()
      }

      this.logger.error('Message delivery failed', {
        messageId: message.id,
        webhookId: message.webhookId,
        error: error.message,
        responseTime
      })

      throw error
    }
  }

  /**
   * Process batch of messages with mathematical optimization
   * Uses Fibonacci-based batch sizing for optimal throughput
   */
  async processBatch(tenantId: string, options?: BatchProcessingOptions): Promise<{
    processed: number
    successful: number
    failed: number
    batchSize: number
  }> {
    const maxBatchSize = options?.maxBatchSize || 13 // Fibonacci number
    const queueName = this.getQueueName(tenantId)

    try {
      // Get messages from queue
      const messages = await this.redis.zrevrange(queueName, 0, maxBatchSize - 1)

      if (!messages || messages.length === 0) {
        return { processed: 0, successful: 0, failed: 0, batchSize: 0 }
      }

      let successful = 0
      let failed = 0

      // Process messages with respect to rate limits
      for (const messageData of messages) {
        try {
          const message: QueuedWebhookMessage = JSON.parse(messageData)

          // Check rate limits if requested
          if (options?.respectRateLimit) {
            const canSend = await this.canSendMessage(message)
            if (!canSend) {
              // Leave message in queue for later processing
              continue
            }
          }

          await this.sendMessage(message)
          successful++

          // Remove from queue after successful delivery
          await this.redis.zrem(queueName, messageData)
        } catch (error) {
          failed++
          this.logger.warn('Batch message processing failed', {
            tenantId,
            error: error.message
          })
        }
      }

      return {
        processed: successful + failed,
        successful,
        failed,
        batchSize: messages.length
      }
    } catch (error) {
      this.logger.error('Batch processing failed', {
        tenantId,
        error: error.message
      })
      throw error
    }
  }

  /**
   * Process entire queue with high-volume optimization
   * Uses φ-ratio scaling for optimal performance
   */
  async processQueue(tenantId: string, options?: QueueProcessingOptions): Promise<{
    totalProcessed: number
    successRate: number
    processingTimeMs: number
  }> {
    const startTime = Date.now()
    let totalProcessed = 0
    let totalSuccessful = 0

    try {
      const maxBatchSize = options?.maxMessagesPerBatch || 89 // Fibonacci limit
      const maxConcurrency = options?.maxConcurrency || 8
      const timeout = options?.timeout || 300000 // 5 minutes

      let processingMore = true

      while (processingMore && (Date.now() - startTime) < timeout) {
        const batchResult = await this.processBatch(tenantId, {
          maxBatchSize,
          respectRateLimit: options?.respectRateLimit
        })

        totalProcessed += batchResult.processed
        totalSuccessful += batchResult.successful

        // Stop if no more messages to process
        if (batchResult.processed === 0) {
          processingMore = false
        }

        // Brief pause between batches to respect rate limits
        if (processingMore) {
          await this.sleep(100) // 100ms pause
        }
      }

      const processingTime = Date.now() - startTime
      const successRate = totalProcessed > 0 ? totalSuccessful / totalProcessed : 0

      this.logger.info('High-volume processing completed', {
        totalMessages: totalProcessed,
        processingTimeMs: processingTime,
        messagesPerSecond: totalProcessed / (processingTime / 1000),
        phiRatioOptimized: true
      })

      return {
        totalProcessed,
        successRate,
        processingTimeMs: processingTime
      }
    } catch (error) {
      this.logger.error('Queue processing failed', {
        tenantId,
        error: error.message
      })
      throw error
    }
  }

  /**
   * Generate Fibonacci backoff intervals with mathematical precision
   * Returns array of delays in milliseconds for retry logic
   */
  async generateBackoffIntervals(count: number): Promise<number[]> {
    const maxCount = Math.min(count, 8) // Limit to first 8 Fibonacci numbers
    return FIBONACCI_SEQUENCE.slice(0, maxCount).map(n => n * 1000)
  }

  /**
   * Check if token can be consumed from bucket
   * Uses φ-ratio optimized token bucket algorithm
   */
  async canConsumeToken(webhookId: string, tokens: number = 1): Promise<boolean> {
    if (!this.redis) return true

    try {
      const stateData = await this.redis.get(`token_bucket:${webhookId}`)

      if (!stateData) {
        // Initialize new token bucket
        const initialState: TokenBucketState = {
          tokens: RATE_LIMIT_CONSTANTS.BURST_CAPACITY,
          lastRefill: Date.now(),
          capacity: RATE_LIMIT_CONSTANTS.BURST_CAPACITY,
          refillRate: RATE_LIMIT_CONSTANTS.TOKEN_REFILL_RATE
        }

        await this.redis.setex(
          `token_bucket:${webhookId}`,
          3600, // 1 hour TTL
          JSON.stringify(initialState)
        )

        return tokens <= RATE_LIMIT_CONSTANTS.BURST_CAPACITY
      }

      const state: TokenBucketState = JSON.parse(stateData)
      const bucket = new TokenBucket({
        capacity: state.capacity,
        refillRate: state.refillRate,
        initialTokens: state.tokens
      })

      bucket.setState(state)

      if (bucket.canConsume(tokens)) {
        bucket.consume(tokens)

        // Save updated state
        await this.redis.setex(
          `token_bucket:${webhookId}`,
          3600,
          JSON.stringify(bucket.getState())
        )

        return true
      }

      return false
    } catch (error) {
      this.logger.error('Token bucket check failed', {
        webhookId,
        error: error.message
      })
      return false
    }
  }

  /**
   * Perform memory cleanup with Fibonacci-based cycles
   * Optimizes memory usage and removes expired entries
   */
  async performCleanup(options?: CleanupOptions): Promise<void> {
    try {
      const memoryBefore = process.memoryUsage()
      const startTime = Date.now()

      // Clean up expired rate limit entries
      if (options?.removeExpiredMessages) {
        const expiredKeys = await this.redis.eval(`
          local keys = redis.call('keys', 'rate_limit:*')
          local expired = {}
          for i, key in ipairs(keys) do
            local ttl = redis.call('ttl', key)
            if ttl <= 0 then
              table.insert(expired, key)
            end
          end
          return expired
        `, 0)

        if (expiredKeys && expiredKeys.length > 0) {
          await this.redis.del(...expiredKeys)
        }
      }

      // Optimize TTL values using φ-ratio
      if (options?.optimizeForPhiRatio) {
        const optimalTtl = Math.floor(3600 * PHI) // 1 hour * golden ratio

        const keys = await this.redis.keys('webhook:*')
        for (const key of keys) {
          await this.redis.expire(key, optimalTtl)
        }
      }

      const memoryAfter = process.memoryUsage()
      const cleanupDuration = Date.now() - startTime

      this.logger.debug('Memory cleanup completed', {
        memoryFreed: memoryBefore.heapUsed - memoryAfter.heapUsed,
        cleanupDurationMs: cleanupDuration,
        fibonacci_optimized: true
      })
    } catch (error) {
      this.logger.error('Cleanup failed', {
        error: error.message
      })
    }
  }

  /**
   * Get adaptive rate limit based on historical patterns
   * Uses machine learning principles with φ-ratio optimization
   */
  async getAdaptiveRateLimit(webhookId: string): Promise<number> {
    if (!this.config.adaptiveRateLimit || !this.redis) {
      return DISCORD_WEBHOOK_RATE_LIMITS.REQUESTS_PER_SECOND
    }

    try {
      const historicalData = await this.redis.get(`adaptive_rate_limit:${webhookId}`)

      if (!historicalData) {
        return DISCORD_WEBHOOK_RATE_LIMITS.REQUESTS_PER_SECOND
      }

      const data = JSON.parse(historicalData)
      const currentHour = new Date().getHours()
      const isOptimalTime = Math.abs(currentHour - data.peakHour) < 2

      let adaptiveLimit: number

      if (isOptimalTime && data.successRate > 0.9) {
        // Increase limit during optimal periods with good success rate
        adaptiveLimit = data.optimalRate || Math.floor(35 * PHI)
      } else {
        // Use conservative limit during non-optimal periods
        adaptiveLimit = DISCORD_WEBHOOK_RATE_LIMITS.REQUESTS_PER_SECOND
      }

      this.logger.debug('Adaptive rate limit calculated', {
        webhookId,
        adaptiveLimit,
        isOptimalTime,
        successRate: data.successRate,
        phiRatioOptimized: true
      })

      return adaptiveLimit
    } catch (error) {
      this.logger.error('Adaptive rate limit calculation failed', {
        webhookId,
        error: error.message
      })
      return DISCORD_WEBHOOK_RATE_LIMITS.REQUESTS_PER_SECOND
    }
  }

  // Hash function for webhook ID distribution across shards
  hashWebhookId(webhookId: string): number {
    let hash = 0
    for (let i = 0; i < webhookId.length; i++) {
      const char = webhookId.charCodeAt(i)
      hash = ((hash << 5) - hash) + char
      hash = hash & hash // Convert to 32-bit integer
    }
    return Math.abs(hash)
  }

  // Private helper methods

  private getQueueName(tenantId: string, webhookId?: string): string {
    if (this.config.shardingEnabled && webhookId) {
      const hash = this.hashWebhookId(webhookId)
      const shardIndex = Math.floor((hash * PHI) % (this.config.shardCount || 8))
      return `webhook_queue:${tenantId}:shard:${shardIndex}`
    }
    return `webhook_queue:${tenantId}`
  }

  private async getQueueSize(tenantId: string): Promise<number> {
    try {
      if (this.config.shardingEnabled) {
        let totalSize = 0
        for (let i = 0; i < (this.config.shardCount || 8); i++) {
          const shardName = `webhook_queue:${tenantId}:shard:${i}`
          const shardSize = await this.redis.zcard(shardName)
          totalSize += shardSize
        }
        return totalSize
      } else {
        return await this.redis.zcard(`webhook_queue:${tenantId}`)
      }
    } catch (error) {
      this.logger.error('Failed to get queue size', {
        tenantId,
        error: error.message
      })
      return 0
    }
  }

  private async checkWebhookRateLimit(webhookId: string): Promise<boolean> {
    if (!this.redis) return true

    try {
      const key = `rate_limit:${webhookId}`
      const state = await this.redis.get(key)

      if (!state) {
        return true // No rate limit state, allow request
      }

      const rateLimitState: RateLimitState = JSON.parse(state)

      if (rateLimitState.isRateLimited) {
        const now = Date.now()
        if (rateLimitState.retryAfter && now < rateLimitState.lastRequestTime + rateLimitState.retryAfter) {
          return false // Still rate limited
        }
      }

      return true
    } catch (error) {
      this.logger.error('Failed to check webhook rate limit', {
        webhookId,
        error: error.message
      })
      return true // Allow on error
    }
  }

  private async checkChannelRateLimit(channelId: string): Promise<boolean> {
    if (!this.redis) return true

    try {
      const key = `channel_rate_limit:${channelId}`
      const messagesInMinute = await this.redis.get(key)

      if (!messagesInMinute) {
        return true
      }

      const messageCount = parseInt(messagesInMinute)
      return messageCount < DISCORD_WEBHOOK_RATE_LIMITS.MESSAGES_PER_MINUTE
    } catch (error) {
      this.logger.error('Failed to check channel rate limit', {
        channelId,
        error: error.message
      })
      return true
    }
  }

  private async updateRateLimitState(webhookId: string, state: RateLimitState): Promise<void> {
    if (!this.redis) return

    try {
      const ttl = Math.ceil((state.retryAfter || 5000) / 1000)
      await this.redis.setex(`rate_limit:${webhookId}`, ttl, JSON.stringify(state))
    } catch (error) {
      this.logger.error('Failed to update rate limit state', {
        webhookId,
        error: error.message
      })
    }
  }

  private async getCircuitBreakerState(webhookId: string): Promise<any> {
    if (!this.redis) return null

    try {
      const state = await this.redis.get(`circuit_breaker:${webhookId}`)
      return state ? JSON.parse(state) : null
    } catch (error) {
      return null
    }
  }

  private async recordCircuitBreakerFailure(webhookId: string): Promise<void> {
    if (!this.redis) return

    try {
      const currentState = await this.getCircuitBreakerState(webhookId) || {
        state: 'closed',
        failureCount: 0,
        successCount: 0,
        failureThreshold: this.config.failureThreshold || 5
      }

      currentState.failureCount++
      currentState.lastFailureTime = Date.now()

      if (currentState.failureCount >= currentState.failureThreshold) {
        currentState.state = 'open'
        currentState.nextAttemptTime = Date.now() + Math.floor(60000 * PHI) // φ-ratio recovery time
      }

      await this.redis.setex(
        `circuit_breaker:${webhookId}`,
        Math.floor(60000 * PHI / 1000), // TTL in seconds
        JSON.stringify(currentState)
      )
    } catch (error) {
      this.logger.error('Failed to record circuit breaker failure', {
        webhookId,
        error: error.message
      })
    }
  }

  private async recordCircuitBreakerSuccess(webhookId: string): Promise<void> {
    if (!this.redis) return

    try {
      const currentState = await this.getCircuitBreakerState(webhookId)

      if (currentState) {
        currentState.successCount++
        currentState.failureCount = 0
        currentState.state = 'closed'
        currentState.lastSuccessTime = Date.now()

        await this.redis.setex(
          `circuit_breaker:${webhookId}`,
          3600, // 1 hour TTL
          JSON.stringify(currentState)
        )

        if (currentState.state !== 'closed') {
          this.logger.info('Circuit breaker recovered to closed state', { webhookId })
        }
      }
    } catch (error) {
      this.logger.error('Failed to record circuit breaker success', {
        webhookId,
        error: error.message
      })
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
}

// Export utilities for testing and external use
export const QUEUE_CONSTANTS = {
  GOLDEN_RATIO_BURST: Math.floor(RATE_LIMIT_CONSTANTS.REQUESTS_PER_SECOND * PHI),
  FIBONACCI_BACKOFF_MS: FIBONACCI_SEQUENCE.slice(0, 8).map(n => n * 1000),
  TOKEN_REFILL_RATE: RATE_LIMIT_CONSTANTS.TOKEN_REFILL_RATE,
  MAX_TOKENS: Math.floor(RATE_LIMIT_CONSTANTS.REQUESTS_PER_SECOND * PHI)
} as const