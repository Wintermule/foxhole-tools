/**
 * Token Bucket Rate Limiting Algorithm
 * Ancient Algorithms Implementation - Zero Dependencies
 *
 * Source: Token bucket algorithm from computer science literature
 * Mathematical foundation: Leaky bucket with burst capacity
 * φ-ratio optimization for harmonious rate limiting
 */

import {
  PHI,
  PHI_INVERSE,
  FIBONACCI_SEQUENCE,
  RATE_LIMIT_CONSTANTS,
  calculatePhiHealthScore,
} from '../constants';
import type { TokenBucketState } from '../../../types/discord-webhook';

export interface TokenBucketConfig {
  capacity: number;           // Maximum tokens in bucket
  refillRate: number;         // Tokens added per second
  burstCapacity?: number;     // φ-ratio burst allowance
  windowSizeMs?: number;      // Rate limiting window
}

/**
 * Token Bucket Implementation with φ-ratio Optimization
 * Provides mathematically precise rate limiting using ancient algorithms
 */
export class TokenBucket {
  private tokens: number;
  private lastRefill: number;
  private requestHistory: number[] = [];
  private successCount = 0;
  private failureCount = 0;
  private avgResponseTime = 0;

  public readonly capacity: number;
  public readonly refillRate: number;
  public readonly burstCapacity: number;
  public readonly windowSizeMs: number;

  constructor(config: TokenBucketConfig) {
    // Mathematical validation using φ-ratio
    if (config.capacity <= 0) {
      throw new Error('Token bucket capacity must be positive');
    }
    if (config.refillRate <= 0) {
      throw new Error('Token bucket refill rate must be positive');
    }

    this.capacity = config.capacity;
    this.refillRate = config.refillRate;
    this.windowSizeMs = config.windowSizeMs || RATE_LIMIT_CONSTANTS.RATE_WINDOW_MS;

    // φ-ratio optimized burst capacity
    this.burstCapacity = config.burstCapacity ||
      Math.floor(config.capacity * PHI);

    // Initialize bucket as full
    this.tokens = Math.min(this.capacity, this.burstCapacity);
    this.lastRefill = Date.now();
  }

  /**
   * Attempt to consume tokens from the bucket
   * Uses ancient token bucket algorithm with φ-ratio optimization
   */
  public consume(tokens: number = 1): boolean {
    this.refillTokens();

    if (this.tokens >= tokens) {
      this.tokens -= tokens;
      this.recordSuccess();
      return true;
    }

    this.recordFailure();
    return false;
  }

  /**
   * Check if tokens are available without consuming them
   * Useful for pre-flight checks
   */
  public canConsume(tokens: number = 1): boolean {
    this.refillTokens();
    return this.tokens >= tokens;
  }

  /**
   * Get current token count
   * Returns available tokens after refill calculation
   */
  public getAvailableTokens(): number {
    this.refillTokens();
    return this.tokens;
  }

  /**
   * Get remaining time until next token is available
   * Uses mathematical precision for exact timing
   */
  public getTimeUntilNextToken(): number {
    if (this.tokens > 0) {
      return 0;
    }

    // Calculate time for single token refill
    const tokensNeeded = 1;
    const refillTimeMs = (tokensNeeded / this.refillRate) * 1000;

    return Math.ceil(refillTimeMs);
  }

  /**
   * Get φ-ratio based health score for the rate limiter
   * Higher scores indicate better rate limiting performance
   */
  public getHealthScore(): number {
    return calculatePhiHealthScore(
      this.successCount,
      this.failureCount,
      this.avgResponseTime
    );
  }

  /**
   * Get comprehensive token bucket state
   * Includes all metrics and mathematical indicators
   */
  public getState(): TokenBucketState & {
    utilization: number;
    healthScore: number;
    requestsInWindow: number;
    isHealthy: boolean;
  } {
    this.refillTokens();
    const utilization = 1 - (this.tokens / this.capacity);

    return {
      tokens: this.tokens,
      lastRefill: this.lastRefill,
      capacity: this.capacity,
      refillRate: this.refillRate,
      utilization,
      healthScore: this.getHealthScore(),
      requestsInWindow: this.getRequestsInWindow(),
      isHealthy: this.getHealthScore() > 70, // φ-ratio based threshold
    };
  }

  /**
   * Reset the token bucket to initial state
   * Useful for testing and emergency recovery
   */
  public reset(): void {
    this.tokens = Math.min(this.capacity, this.burstCapacity);
    this.lastRefill = Date.now();
    this.requestHistory = [];
    this.successCount = 0;
    this.failureCount = 0;
    this.avgResponseTime = 0;
  }

  /**
   * Get optimal refill rate using φ-ratio calculation
   * Provides mathematically harmonious rate limiting
   */
  public static calculateOptimalRefillRate(
    targetRequestsPerSecond: number
  ): number {
    // Apply φ-inverse for smooth rate limiting curve
    return targetRequestsPerSecond * PHI_INVERSE;
  }

  /**
   * Calculate burst capacity using Fibonacci sequence
   * Provides natural burst patterns based on ancient mathematics
   */
  public static calculateBurstCapacity(
    baseCapacity: number,
    fibonacciIndex: number = 4
  ): number {
    const safeIndex = Math.min(fibonacciIndex, FIBONACCI_SEQUENCE.length - 1);
    const multiplier = FIBONACCI_SEQUENCE[safeIndex] / FIBONACCI_SEQUENCE[2]; // Normalize to Fib(2)
    return Math.floor(baseCapacity * multiplier);
  }

  /**
   * Private method: Refill tokens based on time elapsed
   * Uses precise mathematical calculations for token replenishment
   */
  private refillTokens(): void {
    const now = Date.now();
    const elapsedMs = now - this.lastRefill;

    if (elapsedMs <= 0) {
      return; // No time has passed
    }

    // Calculate tokens to add based on elapsed time
    const tokensToAdd = (elapsedMs / 1000) * this.refillRate;

    // Add tokens with capacity limit
    this.tokens = Math.min(
      this.capacity,
      this.tokens + tokensToAdd
    );

    this.lastRefill = now;
  }

  /**
   * Private method: Record successful token consumption
   */
  private recordSuccess(): void {
    this.successCount++;
    const now = Date.now();
    this.requestHistory.push(now);
    this.cleanupHistory();
  }

  /**
   * Private method: Record failed token consumption
   */
  private recordFailure(): void {
    this.failureCount++;
  }

  /**
   * Private method: Clean up old request history
   * Maintains window-based metrics
   */
  private cleanupHistory(): void {
    const cutoff = Date.now() - this.windowSizeMs;
    this.requestHistory = this.requestHistory.filter(time => time > cutoff);
  }

  /**
   * Private method: Get request count in current window
   */
  private getRequestsInWindow(): number {
    this.cleanupHistory();
    return this.requestHistory.length;
  }

  /**
   * Update average response time for health scoring
   * Used by external components to track performance
   */
  public updateResponseTime(responseTime: number): void {
    // Use exponential moving average with φ-ratio smoothing
    const alpha = PHI_INVERSE; // 0.618 smoothing factor
    this.avgResponseTime = this.avgResponseTime === 0
      ? responseTime
      : (alpha * responseTime) + ((1 - alpha) * this.avgResponseTime);
  }
}

/**
 * Multi-Tenant Token Bucket Manager
 * Manages separate token buckets for different tenants
 */
export class TenantTokenBucketManager {
  private buckets = new Map<string, TokenBucket>();
  private defaultConfig: TokenBucketConfig;

  constructor(defaultConfig: TokenBucketConfig) {
    this.defaultConfig = defaultConfig;
  }

  /**
   * Get or create token bucket for tenant
   */
  public getBucket(tenantId: string, config?: TokenBucketConfig): TokenBucket {
    if (!this.buckets.has(tenantId)) {
      const bucketConfig = config || this.defaultConfig;
      this.buckets.set(tenantId, new TokenBucket(bucketConfig));
    }

    return this.buckets.get(tenantId)!;
  }

  /**
   * Remove token bucket for tenant
   * Useful for cleanup and memory management
   */
  public removeBucket(tenantId: string): boolean {
    return this.buckets.delete(tenantId);
  }

  /**
   * Get all tenant health scores
   * Useful for monitoring and alerting
   */
  public getAllHealthScores(): Record<string, number> {
    const scores: Record<string, number> = {};

    for (const [tenantId, bucket] of this.buckets.entries()) {
      scores[tenantId] = bucket.getHealthScore();
    }

    return scores;
  }

  /**
   * Reset all buckets
   * Emergency function for system recovery
   */
  public resetAll(): void {
    for (const bucket of this.buckets.values()) {
      bucket.reset();
    }
  }

  /**
   * Get system-wide statistics
   */
  public getSystemStats(): {
    totalTenants: number;
    avgHealthScore: number;
    healthyTenants: number;
    unhealthyTenants: number;
  } {
    const tenants = Array.from(this.buckets.values());
    const healthScores = tenants.map(bucket => bucket.getHealthScore());

    const avgHealthScore = healthScores.length > 0
      ? healthScores.reduce((sum, score) => sum + score, 0) / healthScores.length
      : 0;

    const healthyCount = healthScores.filter(score => score > 70).length;

    return {
      totalTenants: tenants.length,
      avgHealthScore,
      healthyTenants: healthyCount,
      unhealthyTenants: tenants.length - healthyCount,
    };
  }
}