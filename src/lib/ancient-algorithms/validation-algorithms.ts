/**
 * Ancient Validation Algorithms - Pure Mathematical Implementation
 *
 * Source: Euclidean Algorithm (300 BCE), Mathematical principles from first sources
 * Implementation: Zero-dependency validation using ancient mathematical principles
 *
 * Mathematical Foundation:
 * - Euclidean GCD algorithm for constraint validation
 * - φ-ratio proportion validation
 * - Fibonacci sequence mathematical properties
 * - Prime number theory for uniqueness validation
 */

import {
  PHI,
  PHI_INVERSE,
  FIBONACCI_SEQUENCE,
  isGoldenRatioOptimal,
  isFibonacciOptimal,
  calculateMathematicalBeauty
} from './mathematical-constants';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  mathematicalBeautyScore: number;
  phiCompliance: number;
  fibonacciCompliance: number;
}

export interface CapacityConstraints {
  minRequired: number;
  maxCapacity: number;
  totalCapacity?: number;
}

export interface PhiOptimizationParameters {
  duration: number;
  interval?: number;
  capacity?: number;
  requirePhiOptimal?: boolean;
}

/**
 * Euclidean Algorithm for Greatest Common Divisor
 * Source: Euclid's Elements, Book VII, Proposition 1-3
 * Mathematical Property: gcd(a, b) = gcd(b, a mod b)
 */
export function euclideanGCD(a: number, b: number): number {
  while (b !== 0) {
    const temp = b;
    b = a % b;
    a = temp;
  }
  return a;
}

/**
 * Validates capacity constraints using ancient mathematical principles
 * Mathematical Validation:
 * 1. Euclidean constraint validation: min ≤ max
 * 2. Fibonacci scaling compliance
 * 3. φ-ratio optimization validation
 */
export function validateCapacityConstraints(
  constraints: CapacityConstraints
): ValidationResult {
  const errors: string[] = [];
  let phiCompliance = 0;
  let fibonacciCompliance = 0;

  // Basic mathematical constraint validation
  if (constraints.minRequired > constraints.maxCapacity) {
    errors.push('Role capacity constraints are mathematically invalid (min > max)');
  }

  if (constraints.minRequired < 0 || constraints.maxCapacity < 0) {
    errors.push('Capacity values must be non-negative integers');
  }

  // Fibonacci sequence validation
  const minFibCompliant = isFibonacciOptimal(constraints.minRequired);
  const maxFibCompliant = isFibonacciOptimal(constraints.maxCapacity);

  if (minFibCompliant && maxFibCompliant) {
    fibonacciCompliance = 1.0;
  } else if (minFibCompliant || maxFibCompliant) {
    fibonacciCompliance = 0.5;
  } else {
    errors.push('Capacity values should follow Fibonacci scaling patterns for optimal distribution');
    fibonacciCompliance = 0.0;
  }

  // φ-ratio validation for capacity ratios
  if (constraints.maxCapacity > 0) {
    const ratio = constraints.maxCapacity / (constraints.minRequired || 1);
    if (isGoldenRatioOptimal(ratio)) {
      phiCompliance = 1.0;
    } else {
      const phiDifference = Math.abs(ratio - PHI) / PHI;
      phiCompliance = Math.max(0, 1 - phiDifference);
    }
  }

  // Total capacity validation if provided
  if (constraints.totalCapacity) {
    if (constraints.totalCapacity < constraints.maxCapacity) {
      errors.push('Total capacity cannot be less than maximum role capacity');
    }

    if (!isFibonacciOptimal(constraints.totalCapacity)) {
      errors.push('Total capacity should follow Fibonacci scaling for mathematical optimization');
    }
  }

  const mathematicalBeautyScore = calculateMathematicalBeauty(phiCompliance, fibonacciCompliance);

  return {
    isValid: errors.length === 0,
    errors,
    mathematicalBeautyScore,
    phiCompliance,
    fibonacciCompliance
  };
}

/**
 * Validates φ-ratio optimization parameters
 * Mathematical Principle: Optimal proportions follow φ = 1.618033988749895
 * Source: Divine proportion theory, Renaissance mathematical aesthetics
 */
export function validatePhiOptimization(
  params: PhiOptimizationParameters
): ValidationResult {
  const errors: string[] = [];
  let phiCompliance = 0;
  let fibonacciCompliance = 0;

  // Duration validation
  if (params.duration <= 0) {
    errors.push('Duration must be positive and φ-ratio optimized');
  } else {
    // Check if duration is φ-optimized
    const phiMultiple = params.duration / PHI;
    const isPhiOptimal = Math.abs(phiMultiple - Math.round(phiMultiple)) < 0.3;

    if (isPhiOptimal) {
      phiCompliance += 0.5;
    } else if (params.requirePhiOptimal) {
      errors.push('Duration must be positive and φ-ratio optimized');
    }
  }

  // Interval validation if provided
  if (params.interval !== undefined) {
    if (params.interval <= 0) {
      errors.push('Interval must be positive for mathematical optimization');
    } else {
      const intervalPhiRatio = params.interval / params.duration;
      if (isGoldenRatioOptimal(intervalPhiRatio)) {
        phiCompliance += 0.3;
      }
    }
  }

  // Capacity validation if provided
  if (params.capacity !== undefined) {
    if (params.capacity <= 0) {
      errors.push('Capacity must be positive for Fibonacci scaling');
    } else {
      if (isFibonacciOptimal(params.capacity)) {
        fibonacciCompliance = 1.0;
      } else {
        errors.push('Participant capacity must follow Fibonacci sequence');
        fibonacciCompliance = 0.2; // Partial credit for positive capacity
      }
    }
  }

  // Finalize φ compliance if no interval was provided
  if (params.interval === undefined) {
    phiCompliance = Math.min(phiCompliance * 2, 1.0); // Scale up if only duration checked
  }

  const mathematicalBeautyScore = calculateMathematicalBeauty(phiCompliance, fibonacciCompliance);

  return {
    isValid: errors.length === 0,
    errors,
    mathematicalBeautyScore,
    phiCompliance,
    fibonacciCompliance
  };
}

/**
 * Ancient algorithm for prime factorization (Sieve of Eratosthenes principle)
 * Source: Eratosthenes of Cyrene (276-194 BCE)
 * Used for capacity distribution optimization
 */
export function isPrimeNumber(n: number): boolean {
  if (n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;

  const sqrt = Math.sqrt(n);
  for (let i = 3; i <= sqrt; i += 2) {
    if (n % i === 0) return false;
  }
  return true;
}

/**
 * Validates mathematical distribution using ancient algorithms
 * Mathematical Principle: Optimal distribution follows natural mathematical patterns
 */
export function validateMathematicalDistribution(
  values: number[],
  expectedPattern: 'FIBONACCI' | 'PRIME' | 'PHI_RATIO'
): ValidationResult {
  const errors: string[] = [];
  let compliance = 0;

  if (values.length === 0) {
    errors.push('Cannot validate empty distribution');
    return {
      isValid: false,
      errors,
      mathematicalBeautyScore: 0,
      phiCompliance: 0,
      fibonacciCompliance: 0
    };
  }

  switch (expectedPattern) {
    case 'FIBONACCI':
      const fibonacciMatches = values.filter(v => isFibonacciOptimal(v)).length;
      compliance = fibonacciMatches / values.length;

      if (compliance < 0.8) {
        errors.push(`Distribution should follow Fibonacci patterns (${fibonacciMatches}/${values.length} compliant)`);
      }

      return {
        isValid: compliance >= 0.8,
        errors,
        mathematicalBeautyScore: compliance,
        phiCompliance: 0,
        fibonacciCompliance: compliance
      };

    case 'PRIME':
      const primeMatches = values.filter(v => isPrimeNumber(v)).length;
      compliance = primeMatches / values.length;

      if (compliance < 0.6) {
        errors.push(`Distribution should use prime numbers for optimal uniqueness (${primeMatches}/${values.length} prime)`);
      }

      return {
        isValid: compliance >= 0.6,
        errors,
        mathematicalBeautyScore: compliance * 0.8, // Prime numbers are beautiful but not as optimal as φ/Fibonacci
        phiCompliance: 0,
        fibonacciCompliance: 0
      };

    case 'PHI_RATIO':
      const phiMatches = values.filter((v, i) =>
        i === 0 || isGoldenRatioOptimal(values[i] / values[i-1])
      ).length;
      compliance = phiMatches / Math.max(1, values.length - 1); // -1 because first value has no predecessor

      if (compliance < 0.7) {
        errors.push(`Distribution ratios should follow φ-ratio for optimal proportions (${phiMatches}/${values.length-1} compliant)`);
      }

      return {
        isValid: compliance >= 0.7,
        errors,
        mathematicalBeautyScore: compliance,
        phiCompliance: compliance,
        fibonacciCompliance: 0
      };

    default:
      errors.push(`Unknown mathematical pattern: ${expectedPattern}`);
      return {
        isValid: false,
        errors,
        mathematicalBeautyScore: 0,
        phiCompliance: 0,
        fibonacciCompliance: 0
      };
  }
}

/**
 * Ancient algorithm for mathematical constraint satisfaction
 * Source: Constraint satisfaction principles from ancient Greek mathematics
 * Used for role assignment optimization
 */
export function validateConstraintSatisfaction(
  constraints: Record<string, any>,
  values: Record<string, any>
): ValidationResult {
  const errors: string[] = [];
  let totalCompliance = 0;
  let constraintCount = 0;

  for (const [key, constraint] of Object.entries(constraints)) {
    const value = values[key];
    constraintCount++;

    if (value === undefined) {
      errors.push(`Missing value for constraint: ${key}`);
      continue;
    }

    // Type-specific validation
    if (typeof constraint === 'number') {
      if (typeof value !== 'number') {
        errors.push(`Value for ${key} must be numeric`);
      } else if (value < constraint) {
        errors.push(`Value for ${key} (${value}) must be at least ${constraint}`);
      } else {
        totalCompliance++;
      }
    } else if (Array.isArray(constraint)) {
      if (!constraint.includes(value)) {
        errors.push(`Value for ${key} (${value}) must be one of: ${constraint.join(', ')}`);
      } else {
        totalCompliance++;
      }
    } else if (typeof constraint === 'object' && constraint.min !== undefined && constraint.max !== undefined) {
      if (typeof value !== 'number') {
        errors.push(`Value for ${key} must be numeric`);
      } else if (value < constraint.min || value > constraint.max) {
        errors.push(`Value for ${key} (${value}) must be between ${constraint.min} and ${constraint.max}`);
      } else {
        totalCompliance++;
      }
    }
  }

  const complianceRatio = constraintCount > 0 ? totalCompliance / constraintCount : 1;

  return {
    isValid: errors.length === 0,
    errors,
    mathematicalBeautyScore: complianceRatio,
    phiCompliance: complianceRatio,
    fibonacciCompliance: complianceRatio
  };
}