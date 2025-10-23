/**
 * Circuit Breaker Pattern Implementation
 * Ancient Algorithms - Zero Dependencies
 *
 * Mathematical Foundation:
 * Fibonacci-based failure thresholds for natural escalation patterns
 * φ-ratio recovery timing for optimal service restoration
 * Mathematical state transitions based on ancient algorithms
 *
 * Source: Circuit breaker pattern from electrical engineering
 * Enhanced with golden ratio mathematics for optimal failure handling
 *
 * Constants:
 * - PHI = 1.618033988749895 (Golden ratio for recovery timing)
 * - FIBONACCI_SEQUENCE for failure thresholds and backoff intervals
 * - Mathematical precision for state management
 */

import {
  PHI,
  PHI_INVERSE,
  FIBONACCI_SEQUENCE,
  getFibonacciBackoff
} from '../constants'
import { CircuitBreakerState } from '../../../types/discord-webhook'

export type CircuitState = 'closed' | 'open' | 'half-open'

export interface CircuitBreakerConfig {
  failureThreshold?: number // Number of failures before opening
  recoveryTimeout?: number // Time before attempting recovery (ms)
  successThreshold?: number // Successes needed to close from half-open
  monitoringWindow?: number // Time window for failure tracking (ms)
  enableFibonacciBackoff?: boolean
  enablePhiRecovery?: boolean
}

export interface CircuitBreakerStats {
  state: CircuitState
  failureCount: number
  successCount: number
  totalRequests: number
  lastFailureTime?: Date
  lastSuccessTime?: Date
  recoveryAttempts: number
  uptime: number // percentage
  avgResponseTime: number
}

export interface ExecutionResult<T> {
  success: boolean
  result?: T
  error?: Error
  executionTime: number
  circuitState: CircuitState
}

/**
 * Circuit Breaker with Mathematical Precision
 * Implements failure detection and recovery using ancient algorithms
 */
export class CircuitBreaker {
  private state: CircuitState = 'closed'
  private failureCount: number = 0
  private successCount: number = 0
  private totalRequests: number = 0
  private lastFailureTime?: Date
  private lastSuccessTime?: Date
  private recoveryAttempts: number = 0
  private nextAttemptTime?: Date
  private requestHistory: Array<{ timestamp: Date; success: boolean; responseTime: number }> = []

  private readonly failureThreshold: number
  private readonly recoveryTimeout: number
  private readonly successThreshold: number
  private readonly monitoringWindow: number
  private readonly enableFibonacciBackoff: boolean
  private readonly enablePhiRecovery: boolean

  constructor(
    private readonly name: string,
    config: CircuitBreakerConfig = {}
  ) {
    // Use Fibonacci numbers for natural failure patterns
    this.failureThreshold = config.failureThreshold || FIBONACCI_SEQUENCE[3] // 3 failures
    this.successThreshold = config.successThreshold || FIBONACCI_SEQUENCE[2] // 2 successes
    this.monitoringWindow = config.monitoringWindow || 60000 // 1 minute
    this.enableFibonacciBackoff = config.enableFibonacciBackoff ?? true
    this.enablePhiRecovery = config.enablePhiRecovery ?? true

    // φ-ratio optimized recovery timeout
    this.recoveryTimeout = config.recoveryTimeout ||
      Math.floor(FIBONACCI_SEQUENCE[4] * 1000 * PHI) // 5 seconds * φ = ~8 seconds
  }

  /**
   * Execute operation with circuit breaker protection
   * Uses mathematical precision for state management
   */
  async execute<T>(operation: () => Promise<T>): Promise<ExecutionResult<T>> {
    const startTime = Date.now()
    this.totalRequests++

    // Check if circuit is open
    if (this.state === 'open') {
      if (this.canAttemptRecovery()) {
        this.transitionToHalfOpen()
      } else {
        return {
          success: false,
          error: new Error(`Circuit breaker '${this.name}' is OPEN. Next attempt: ${this.nextAttemptTime}`),
          executionTime: 0,
          circuitState: this.state
        }
      }
    }

    try {
      const result = await operation()
      const executionTime = Date.now() - startTime

      this.recordSuccess(executionTime)

      return {
        success: true,
        result,
        executionTime,
        circuitState: this.state
      }
    } catch (error) {
      const executionTime = Date.now() - startTime

      this.recordFailure(executionTime)

      return {
        success: false,
        error: error as Error,
        executionTime,
        circuitState: this.state
      }
    }
  }

  /**
   * Record successful operation with φ-ratio state management
   */
  private recordSuccess(responseTime: number): void {
    this.successCount++
    this.lastSuccessTime = new Date()

    this.requestHistory.push({
      timestamp: new Date(),
      success: true,
      responseTime
    })

    this.cleanupHistory()

    // Handle state transitions based on success
    switch (this.state) {
      case 'half-open':
        if (this.successCount >= this.successThreshold) {
          this.transitionToClosed()
        }
        break
      case 'open':
        // Should not happen, but handle gracefully
        this.transitionToHalfOpen()
        break
      // 'closed' state remains closed
    }
  }

  /**
   * Record failed operation with Fibonacci backoff calculation
   */
  private recordFailure(responseTime: number): void {
    this.failureCount++
    this.lastFailureTime = new Date()

    this.requestHistory.push({
      timestamp: new Date(),
      success: false,
      responseTime
    })

    this.cleanupHistory()

    // Check if we need to open the circuit
    if (this.shouldOpenCircuit()) {
      this.transitionToOpen()
    }
  }

  /**
   * Determine if circuit should open based on mathematical thresholds
   */
  private shouldOpenCircuit(): boolean {
    // Must be in closed or half-open state to transition to open
    if (this.state === 'open') {
      return false
    }

    // Check failure threshold
    if (this.failureCount >= this.failureThreshold) {
      return true
    }

    // Additional φ-ratio based failure rate check
    const recentRequests = this.getRecentRequests()
    if (recentRequests.length >= FIBONACCI_SEQUENCE[2]) { // At least 2 requests
      const failureRate = recentRequests.filter(r => !r.success).length / recentRequests.length

      // Open if failure rate exceeds φ-inverse threshold (61.8%)
      if (failureRate > PHI_INVERSE) {
        return true
      }
    }

    return false
  }

  /**
   * Check if recovery attempt can be made using φ-ratio timing
   */
  private canAttemptRecovery(): boolean {
    if (!this.nextAttemptTime) {
      return true
    }

    return Date.now() >= this.nextAttemptTime.getTime()
  }

  /**
   * Transition to CLOSED state with mathematical validation
   */
  private transitionToClosed(): void {
    this.state = 'closed'
    this.failureCount = 0
    this.recoveryAttempts = 0
    this.nextAttemptTime = undefined

    console.debug(`Circuit breaker '${this.name}' transitioned to CLOSED`)
  }

  /**
   * Transition to OPEN state with Fibonacci recovery scheduling
   */
  private transitionToOpen(): void {
    this.state = 'open'
    this.recoveryAttempts++

    // Calculate next attempt time using Fibonacci backoff or φ-ratio
    let recoveryDelay: number

    if (this.enableFibonacciBackoff) {
      // Use Fibonacci sequence for natural backoff progression
      const fibIndex = Math.min(this.recoveryAttempts - 1, FIBONACCI_SEQUENCE.length - 1)
      recoveryDelay = getFibonacciBackoff(fibIndex)
    } else if (this.enablePhiRecovery) {
      // Use φ-ratio for optimal recovery timing
      recoveryDelay = Math.floor(this.recoveryTimeout * Math.pow(PHI, this.recoveryAttempts - 1))
    } else {
      recoveryDelay = this.recoveryTimeout
    }

    this.nextAttemptTime = new Date(Date.now() + recoveryDelay)

    console.warn(`Circuit breaker '${this.name}' OPENED. Next attempt: ${this.nextAttemptTime}`)
  }

  /**
   * Transition to HALF-OPEN state for recovery testing
   */
  private transitionToHalfOpen(): void {
    this.state = 'half-open'
    this.successCount = 0 // Reset success count for half-open evaluation

    console.info(`Circuit breaker '${this.name}' transitioned to HALF-OPEN`)
  }

  /**
   * Get current circuit breaker state with mathematical metrics
   */
  getState(): CircuitBreakerStats {
    const recentRequests = this.getRecentRequests()
    const uptime = this.calculateUptime()
    const avgResponseTime = this.calculateAverageResponseTime()

    return {
      state: this.state,
      failureCount: this.failureCount,
      successCount: this.successCount,
      totalRequests: this.totalRequests,
      lastFailureTime: this.lastFailureTime,
      lastSuccessTime: this.lastSuccessTime,
      recoveryAttempts: this.recoveryAttempts,
      uptime,
      avgResponseTime
    }
  }

  /**
   * Get health score using φ-ratio mathematics
   * Returns score from 0 to 100 (higher is better)
   */
  getHealthScore(): number {
    if (this.totalRequests === 0) {
      return 100 // Perfect score for no requests
    }

    const recentRequests = this.getRecentRequests()
    if (recentRequests.length === 0) {
      return this.state === 'closed' ? 100 : 0
    }

    const successRate = recentRequests.filter(r => r.success).length / recentRequests.length
    const stateMultiplier = this.getStateHealthMultiplier()
    const responseTimeScore = this.calculateResponseTimeScore()

    // φ-weighted health calculation
    const healthScore = (
      (successRate * PHI) +
      (stateMultiplier * 1.0) +
      (responseTimeScore * PHI_INVERSE)
    ) / (PHI + 1.0 + PHI_INVERSE)

    return Math.floor(healthScore * 100)
  }

  /**
   * Reset circuit breaker to initial state
   */
  reset(): void {
    this.state = 'closed'
    this.failureCount = 0
    this.successCount = 0
    this.totalRequests = 0
    this.lastFailureTime = undefined
    this.lastSuccessTime = undefined
    this.recoveryAttempts = 0
    this.nextAttemptTime = undefined
    this.requestHistory = []

    console.info(`Circuit breaker '${this.name}' has been RESET`)
  }

  /**
   * Check if circuit breaker is healthy using mathematical thresholds
   */
  isHealthy(): boolean {
    return this.getHealthScore() >= 70 // φ-ratio based threshold (~70%)
  }

  // Private helper methods

  private getRecentRequests(): Array<{ timestamp: Date; success: boolean; responseTime: number }> {
    const cutoff = new Date(Date.now() - this.monitoringWindow)
    return this.requestHistory.filter(req => req.timestamp >= cutoff)
  }

  private cleanupHistory(): void {
    const cutoff = new Date(Date.now() - this.monitoringWindow)
    this.requestHistory = this.requestHistory.filter(req => req.timestamp >= cutoff)
  }

  private calculateUptime(): number {
    const recentRequests = this.getRecentRequests()
    if (recentRequests.length === 0) {
      return this.state === 'closed' ? 100 : 0
    }

    const successfulRequests = recentRequests.filter(r => r.success).length
    return (successfulRequests / recentRequests.length) * 100
  }

  private calculateAverageResponseTime(): number {
    const recentRequests = this.getRecentRequests()
    if (recentRequests.length === 0) {
      return 0
    }

    const totalTime = recentRequests.reduce((sum, req) => sum + req.responseTime, 0)
    return Math.floor(totalTime / recentRequests.length)
  }

  private getStateHealthMultiplier(): number {
    switch (this.state) {
      case 'closed': return 1.0
      case 'half-open': return PHI_INVERSE // 0.618
      case 'open': return 0.0
      default: return 0.0
    }
  }

  private calculateResponseTimeScore(): number {
    const avgResponseTime = this.calculateAverageResponseTime()
    if (avgResponseTime === 0) return 1.0

    // Score decreases as response time increases
    // φ-ratio based scoring: excellent < 1s, good < 3s, poor > 5s
    const excellent = 1000 // 1 second
    const poor = 5000 // 5 seconds

    if (avgResponseTime <= excellent) {
      return 1.0
    } else if (avgResponseTime >= poor) {
      return 0.0
    } else {
      // Linear interpolation with φ-ratio weighting
      const ratio = (poor - avgResponseTime) / (poor - excellent)
      return ratio * PHI_INVERSE + (1 - ratio) * 0.0
    }
  }
}

/**
 * Circuit Breaker Manager for Multiple Services
 * Manages circuit breakers with mathematical optimization
 */
export class CircuitBreakerManager {
  private breakers = new Map<string, CircuitBreaker>()
  private defaultConfig: CircuitBreakerConfig

  constructor(defaultConfig: CircuitBreakerConfig = {}) {
    this.defaultConfig = defaultConfig
  }

  /**
   * Get or create circuit breaker for service
   */
  getBreaker(name: string, config?: CircuitBreakerConfig): CircuitBreaker {
    if (!this.breakers.has(name)) {
      const breakerConfig = { ...this.defaultConfig, ...config }
      this.breakers.set(name, new CircuitBreaker(name, breakerConfig))
    }

    return this.breakers.get(name)!
  }

  /**
   * Get all circuit breaker states
   */
  getAllStates(): Record<string, CircuitBreakerStats> {
    const states: Record<string, CircuitBreakerStats> = {}

    for (const [name, breaker] of this.breakers.entries()) {
      states[name] = breaker.getState()
    }

    return states
  }

  /**
   * Get system-wide health score using φ-ratio averaging
   */
  getSystemHealthScore(): number {
    if (this.breakers.size === 0) {
      return 100 // Perfect score for no breakers
    }

    const scores = Array.from(this.breakers.values()).map(b => b.getHealthScore())
    const totalScore = scores.reduce((sum, score) => sum + score, 0)

    // φ-weighted average for mathematical precision
    const avgScore = totalScore / scores.length
    const stableBreakers = scores.filter(s => s >= 70).length
    const stabilityRatio = stableBreakers / scores.length

    return Math.floor(avgScore * (stabilityRatio * PHI_INVERSE + (1 - stabilityRatio) * 0.5))
  }

  /**
   * Reset all circuit breakers
   */
  resetAll(): void {
    for (const breaker of this.breakers.values()) {
      breaker.reset()
    }
  }

  /**
   * Remove circuit breaker
   */
  removeBreaker(name: string): boolean {
    return this.breakers.delete(name)
  }

  /**
   * Get count of breakers by state
   */
  getStateCounts(): Record<CircuitState, number> {
    const counts: Record<CircuitState, number> = {
      closed: 0,
      open: 0,
      'half-open': 0
    }

    for (const breaker of this.breakers.values()) {
      const state = breaker.getState().state
      counts[state]++
    }

    return counts
  }
}

// Export mathematical constants for testing
export const CIRCUIT_BREAKER_CONSTANTS = {
  DEFAULT_FAILURE_THRESHOLD: FIBONACCI_SEQUENCE[3], // 3
  DEFAULT_SUCCESS_THRESHOLD: FIBONACCI_SEQUENCE[2], // 2
  DEFAULT_RECOVERY_TIMEOUT: Math.floor(FIBONACCI_SEQUENCE[4] * 1000 * PHI), // ~8 seconds
  PHI_RECOVERY_MULTIPLIER: PHI,
  FIBONACCI_BACKOFF_SEQUENCE: FIBONACCI_SEQUENCE.slice(0, 8),
  HEALTH_THRESHOLD: 70,
  EXCELLENT_RESPONSE_TIME: 1000,
  POOR_RESPONSE_TIME: 5000
} as const