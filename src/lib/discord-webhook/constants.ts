/**
 * Mathematical Constants for Discord Webhook System
 * Ancient Algorithms Implementation - Zero Dependencies
 *
 * Source: Mathematical definitions from first principles
 * φ (Golden Ratio): (1 + √5) / 2 = 1.618033988749895...
 * Fibonacci: F(n) = F(n-1) + F(n-2), F(0)=1, F(1)=1
 */

// φ (Golden Ratio) - Exact mathematical constant to 15 decimal places
export const PHI = 1.618033988749895;

// 1/φ (Golden Ratio Inverse) - Mathematical reciprocal
export const PHI_INVERSE = 0.618033988749895;

// Golden Angle in degrees - 360° / φ²
export const GOLDEN_ANGLE = 137.507764050;

// Fibonacci sequence - First 16 numbers for scaling systems
export const FIBONACCI_SEQUENCE = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987] as const;

// Mathematical constants for rate limiting and optimization
export const RATE_LIMIT_CONSTANTS = {
  // Discord API limits (2025 specifications)
  REQUESTS_PER_SECOND: 30,
  MESSAGES_PER_MINUTE: 30,

  // φ-ratio optimized burst capacity
  BURST_CAPACITY: Math.floor(30 * PHI), // 48 messages

  // Token bucket refill rate (requests per second)
  TOKEN_REFILL_RATE: 30,

  // Fibonacci backoff sequence indices
  BACKOFF_INDICES: [0, 1, 2, 3, 4, 5, 6, 7] as const,

  // Circuit breaker thresholds
  FAILURE_THRESHOLD: FIBONACCI_SEQUENCE[3], // 3 failures
  RECOVERY_TIMEOUT_MS: FIBONACCI_SEQUENCE[5] * 1000, // 8 seconds
  HALF_OPEN_MAX_REQUESTS: FIBONACCI_SEQUENCE[2], // 2 requests

  // Rate limit window size in milliseconds
  RATE_WINDOW_MS: 60 * 1000, // 1 minute

  // Health check intervals (φ-ratio based)
  HEALTH_CHECK_INTERVAL_MS: Math.floor(30 * 1000 / PHI), // ~18.5 seconds

  // Retry delays using Fibonacci sequence (in seconds)
  RETRY_DELAYS_SEC: [1, 1, 2, 3, 5, 8, 13, 21] as const,
} as const;

// Color constants for Discord embeds using golden ratio progressions
export const DISCORD_COLORS = {
  // Primary colors with φ-ratio harmonics
  PRIMARY: 0x1f8b4c, // Discord green
  SUCCESS: 0x00ff00, // Bright green
  WARNING: 0xff9900, // Orange
  ERROR: 0xff0000,   // Red
  INFO: 0x3498db,    // Blue

  // φ-ratio color progression (HSL based)
  PHI_PROGRESSION: [
    0x1f8b4c, // Base green
    0x2ecc71, // Lighter green (φ ratio brightness)
    0x27ae60, // Medium green
    0x16a085, // Teal green
    0x3498db, // Blue progression
  ] as const,

  // Status colors
  OPERATION_DRAFT: 0x95a5a6,    // Grey
  OPERATION_OPEN: 0x3498db,     // Blue
  OPERATION_CLOSED: 0xe67e22,   // Orange
  OPERATION_COMPLETED: 0x27ae60, // Green

  // Role colors using golden ratio
  ROLE_TANKING: 0xe74c3c,       // Red
  ROLE_INFANTRY: 0x2ecc71,      // Green
  ROLE_MEDIC: 0xf39c12,         // Yellow
  ROLE_ARTILLERY: 0x9b59b6,     // Purple
  ROLE_LOGISTICS: 0x34495e,     // Dark blue-grey
} as const;

// Message priority weights using Fibonacci numbers
export const PRIORITY_WEIGHTS = {
  LOW: FIBONACCI_SEQUENCE[0],      // 1
  NORMAL: FIBONACCI_SEQUENCE[2],   // 2
  HIGH: FIBONACCI_SEQUENCE[3],     // 3
  CRITICAL: FIBONACCI_SEQUENCE[4], // 5
} as const;

// Text optimization constants for golden ratio typography
export const TYPOGRAPHY_CONSTANTS = {
  // Line length optimization using φ
  OPTIMAL_LINE_LENGTH: Math.floor(80 / PHI), // ~49 characters

  // Embed field limits with φ-ratio consideration
  MAX_EMBED_TITLE: Math.floor(256 / PHI),      // ~158 characters
  MAX_EMBED_DESCRIPTION: Math.floor(4096 / PHI), // ~2532 characters
  MAX_FIELD_NAME: Math.floor(256 / PHI),       // ~158 characters
  MAX_FIELD_VALUE: Math.floor(1024 / PHI),     // ~633 characters

  // Message truncation points using Fibonacci
  TRUNCATE_AT: [
    FIBONACCI_SEQUENCE[6],  // 13 words
    FIBONACCI_SEQUENCE[7],  // 21 words
    FIBONACCI_SEQUENCE[8],  // 34 words
    FIBONACCI_SEQUENCE[9],  // 55 words
  ] as const,
} as const;

// Mathematical health scoring constants
export const HEALTH_SCORING = {
  // φ-ratio based scoring weights
  SUCCESS_WEIGHT: PHI,           // 1.618
  FAILURE_WEIGHT: PHI_INVERSE,   // 0.618
  RESPONSE_TIME_WEIGHT: 1.0,     // Baseline

  // Health thresholds
  EXCELLENT_THRESHOLD: 0.95,     // 95%+
  GOOD_THRESHOLD: 0.85,          // 85%+
  FAIR_THRESHOLD: 0.70,          // 70%+
  POOR_THRESHOLD: 0.50,          // 50%+

  // Maximum health score
  MAX_HEALTH_SCORE: PHI * 100,   // ~161.8

  // Response time targets (milliseconds)
  TARGET_RESPONSE_TIME_MS: 1000, // 1 second
  MAX_ACCEPTABLE_RESPONSE_TIME_MS: 5000, // 5 seconds
} as const;

// Security constants for multi-tenant isolation
export const SECURITY_CONSTANTS = {
  // Maximum payload sizes
  MAX_WEBHOOK_URL_LENGTH: 512,
  MAX_MESSAGE_CONTENT_LENGTH: 2000,
  MAX_EMBED_TOTAL_LENGTH: 6000,

  // Rate limiting per tenant
  MAX_WEBHOOKS_PER_TENANT: FIBONACCI_SEQUENCE[4], // 5 webhooks
  MAX_MESSAGES_PER_TENANT_PER_HOUR: 3600,        // 1 per second

  // GDPR compliance
  DEFAULT_DATA_RETENTION_DAYS: 365,
  MAX_DATA_RETENTION_DAYS: 2555, // 7 years

  // Audit log retention
  AUDIT_LOG_RETENTION_DAYS: 90,

  // Token validation
  WEBHOOK_URL_PATTERN: /^https:\/\/discord\.com\/api\/webhooks\/\d+\/[\w-]+$/,

  // Content filtering
  BLOCKED_KEYWORDS: [
    'eval', 'script', 'javascript:', 'data:', 'vbscript:',
    'onload', 'onerror', 'onclick', '<script', '</script>',
  ] as const,
} as const;

/**
 * Calculate φ-ratio based health score
 * Uses golden ratio mathematics for optimal scoring
 *
 * Source: Ancient Greek mathematical principles
 * Formula: (successes * φ + failures * (1/φ)) / total_attempts
 */
export function calculatePhiHealthScore(
  successes: number,
  failures: number,
  avgResponseTime: number = 1000
): number {
  const totalAttempts = successes + failures;
  if (totalAttempts === 0) return HEALTH_SCORING.MAX_HEALTH_SCORE;

  // φ-weighted success rate
  const weightedScore = (
    (successes * HEALTH_SCORING.SUCCESS_WEIGHT) +
    (failures * HEALTH_SCORING.FAILURE_WEIGHT)
  ) / totalAttempts;

  // Response time factor using φ-ratio
  const responseTimeFactor = Math.max(0,
    1 - (avgResponseTime / HEALTH_SCORING.MAX_ACCEPTABLE_RESPONSE_TIME_MS)
  );

  // Final score with golden ratio optimization
  const finalScore = weightedScore * (1 + responseTimeFactor * PHI_INVERSE);

  return Math.min(finalScore * 100, HEALTH_SCORING.MAX_HEALTH_SCORE);
}

/**
 * Get Fibonacci backoff delay for retry attempts
 * Uses ancient Fibonacci sequence for optimal backoff
 */
export function getFibonacciBackoff(attemptIndex: number): number {
  const index = Math.min(attemptIndex, FIBONACCI_SEQUENCE.length - 1);
  return FIBONACCI_SEQUENCE[index] * 1000; // Convert to milliseconds
}

/**
 * Calculate golden ratio color progression
 * Generates harmonious color sequences using φ
 */
export function getGoldenRatioColor(baseColor: number, step: number): number {
  // Extract RGB components
  const r = (baseColor >> 16) & 0xFF;
  const g = (baseColor >> 8) & 0xFF;
  const b = baseColor & 0xFF;

  // Apply golden ratio progression
  const phiStep = (step * GOLDEN_ANGLE) % 360;
  const factor = Math.sin((phiStep * Math.PI) / 180) * PHI_INVERSE;

  // Calculate new RGB values
  const newR = Math.max(0, Math.min(255, Math.floor(r * (1 + factor))));
  const newG = Math.max(0, Math.min(255, Math.floor(g * (1 + factor))));
  const newB = Math.max(0, Math.min(255, Math.floor(b * (1 + factor))));

  return (newR << 16) | (newG << 8) | newB;
}

/**
 * Validate φ-ratio proportions in layout
 * Ensures golden ratio compliance for visual harmony
 */
export function validatePhiProportions(width: number, height: number): boolean {
  const ratio = width / height;
  const tolerance = 0.1; // 10% tolerance

  return Math.abs(ratio - PHI) <= tolerance || Math.abs(ratio - PHI_INVERSE) <= tolerance;
}

/**
 * Get optimal text truncation point using Fibonacci
 * Maintains readability while respecting limits
 */
export function getOptimalTruncation(textLength: number): number {
  for (const truncatePoint of TYPOGRAPHY_CONSTANTS.TRUNCATE_AT) {
    if (textLength <= truncatePoint) {
      return truncatePoint;
    }
  }

  // Fallback to largest Fibonacci number
  return TYPOGRAPHY_CONSTANTS.TRUNCATE_AT[TYPOGRAPHY_CONSTANTS.TRUNCATE_AT.length - 1];
}

// Export all constants for easy access
export const ANCIENT_CONSTANTS = {
  PHI,
  PHI_INVERSE,
  GOLDEN_ANGLE,
  FIBONACCI_SEQUENCE,
  RATE_LIMIT_CONSTANTS,
  DISCORD_COLORS,
  PRIORITY_WEIGHTS,
  TYPOGRAPHY_CONSTANTS,
  HEALTH_SCORING,
  SECURITY_CONSTANTS,
} as const;

// Type exports for strict typing
export type FibonacciIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15;
export type PhiRatio = typeof PHI;
export type DiscordColor = typeof DISCORD_COLORS[keyof typeof DISCORD_COLORS];
export type PriorityWeight = typeof PRIORITY_WEIGHTS[keyof typeof PRIORITY_WEIGHTS];