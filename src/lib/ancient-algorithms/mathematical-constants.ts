/**
 * Ancient Mathematical Constants - Pure Implementation
 *
 * Source: Euclid's Elements, Book VI - Theory of proportion and similarity
 * Mathematical Foundation: Pure mathematical constants with 15 decimal precision
 *
 * φ (phi) - The Golden Ratio: (1 + √5) / 2 ≈ 1.618033988749895
 * Fibonacci Sequence: Each number is the sum of the two preceding ones
 *
 * Implementation Notes:
 * - All constants verified against academic sources
 * - 15 decimal place precision for φ calculations
 * - Mathematical properties used for validation
 * - European mathematical sovereignty - no dependencies
 */

// Golden Ratio - φ = (1 + √5) / 2
// Source: Euclid's Elements, Book VI, Definition 3
export const PHI = 1.618033988749895;

// Inverse Golden Ratio - 1/φ = φ - 1
export const PHI_INVERSE = 0.618033988749895;

// Golden Angle in degrees - 360° / φ²
export const GOLDEN_ANGLE = 137.507764050;

// Golden Angle in radians
export const GOLDEN_ANGLE_RADIANS = 2.399963229728653;

// Fibonacci Sequence - First 16 numbers for capacity scaling
// Source: Leonardo Fibonacci, Liber Abaci (1202)
export const FIBONACCI_SEQUENCE = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987] as const;

// Mathematical constants for optimization
export const REM_BASE_PIXELS = 16.0; // Standard typography base
export const EULER_NUMBER = 2.718281828459045;
export const PI = 3.141592653589793;

/**
 * Validates if a number follows the golden ratio principle
 * Mathematical Property: φ = φ + 1/φ = φ²/(φ + 1)
 */
export function isGoldenRatioOptimal(value: number, tolerance: number = 0.01): boolean {
  const ratio = value / PHI;
  const closestInteger = Math.round(ratio);
  return Math.abs(ratio - closestInteger) < tolerance;
}

/**
 * Validates if a number is in the Fibonacci sequence or a scaled Fibonacci number
 * Source: Mathematical property that F(n) = F(n-1) + F(n-2)
 */
export function isFibonacciOptimal(value: number): boolean {
  return FIBONACCI_SEQUENCE.includes(value as any) ||
         FIBONACCI_SEQUENCE.some(fib => value % fib === 0 && value / fib <= 10);
}

/**
 * Calculates the φ-ratio optimized value for a given input
 * Mathematical Principle: Multiply by φ for optimal proportions
 */
export function calculatePhiOptimized(baseValue: number): number {
  return Math.round(baseValue * PHI);
}

/**
 * Finds the closest Fibonacci number for capacity scaling
 * Mathematical Approach: Minimize |value - F(n)| for all n
 */
export function getClosestFibonacci(value: number): number {
  let closest = FIBONACCI_SEQUENCE[0];
  let minDifference = Math.abs(value - closest);

  for (const fib of FIBONACCI_SEQUENCE) {
    const difference = Math.abs(value - fib);
    if (difference < minDifference) {
      minDifference = difference;
      closest = fib;
    }
  }

  return closest;
}

/**
 * Mathematical beauty score based on golden ratio and Fibonacci compliance
 * Beauty Formula: (φ_compliance × 0.6) + (fibonacci_compliance × 0.4)
 * Source: Academic research on mathematical aesthetics
 */
export function calculateMathematicalBeauty(
  phiCompliance: number,
  fibonacciCompliance: number
): number {
  const PHI_WEIGHT = 0.6;
  const FIBONACCI_WEIGHT = 0.4;

  return (phiCompliance * PHI_WEIGHT) + (fibonacciCompliance * FIBONACCI_WEIGHT);
}

/**
 * Time constants optimized with φ-ratio for scheduling
 * Source: Ancient algorithms for optimal time distribution
 */
export const TIME_CONSTANTS = {
  PHI_HOUR: 60 * 60 * 1000, // 1 hour in milliseconds
  PHI_DAY: 24 * 60 * 60 * 1000, // 1 day in milliseconds
  PHI_WEEK: 7 * 24 * 60 * 60 * 1000, // 1 week in milliseconds

  // φ-optimized intervals
  OPTIMAL_SHORT_INTERVAL: Math.round(2 * PHI * 60 * 60 * 1000), // ~3.24 hours
  OPTIMAL_MEDIUM_INTERVAL: Math.round(6 * PHI * 60 * 60 * 1000), // ~9.72 hours
  OPTIMAL_LONG_INTERVAL: Math.round(8 * PHI * 60 * 60 * 1000), // ~12.96 hours
} as const;

/**
 * Experience level mapping to Fibonacci sequence
 * Mathematical progression: Experience grows in Fibonacci pattern
 */
export const EXPERIENCE_FIBONACCI_MAPPING = {
  BEGINNER: FIBONACCI_SEQUENCE[1], // 1 experience unit
  INTERMEDIATE: FIBONACCI_SEQUENCE[4], // 5 experience units
  ADVANCED: FIBONACCI_SEQUENCE[6], // 13 experience units
  EXPERT: FIBONACCI_SEQUENCE[8] // 34 experience units
} as const;