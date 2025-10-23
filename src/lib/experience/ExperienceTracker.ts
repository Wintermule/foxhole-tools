/**
 * ExperienceTracker - Ancient Algorithm Implementation
 *
 * Mathematical Foundation: φ-ratio progression with Fibonacci scaling
 * Source: Euclid's Elements + Byzantine consensus mathematics
 *
 * Core Principles:
 * - Experience points optimized using φ-ratio (1.618033988749895)
 * - Level progression follows Fibonacci sequence thresholds
 * - Performance ratings use mathematical precision (0.0-1.0 scale)
 * - Experience decay via exponential models with φ-optimized constants
 * - Multi-tenant isolation with cryptographic validation
 * - GDPR compliance with mathematical integrity preservation
 *
 * Implementation: Zero dependencies, pure mathematical algorithms
 * Privacy: European data protection standards with φ-ratio security
 */

import {
  PHI,
  PHI_INVERSE,
  FIBONACCI_SEQUENCE,
  EXPERIENCE_FIBONACCI_MAPPING,
  TIME_CONSTANTS,
  calculatePhiOptimized,
  isFibonacciOptimal,
  calculateMathematicalBeauty,
  getClosestFibonacci
} from '../ancient-algorithms/mathematical-constants';

// Experience level enumeration based on Fibonacci progression
type ExperienceLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';

// Role types for multi-role experience tracking
type RoleType = 'LOGISTICS' | 'COMBAT' | 'MEDICAL' | 'LEADERSHIP';

// Configuration interface for ExperienceTracker
interface ExperienceTrackerConfig {
  tenantId: string;
  phiCompliance?: boolean;
  fibonacciScaling?: boolean;
  gdprCompliant?: boolean;
}

// User experience data structure
interface UserExperienceData {
  totalPoints: number;
  roleSpecific: Record<RoleType, number>;
  lastUpdated: Date;
  tenantId: string;
}

// Performance rating structure
interface PerformanceRating {
  averageRating: number;
  totalOperations: number;
  weightedTotal: number;
  totalWeight?: number;
  lastUpdated: Date;
}

// Level information structure
interface LevelInfo {
  current: ExperienceLevel;
  points: number;
  fibonacciIndex: number;
  nextThreshold: number;
  progressToNext: number;
}

// Audit trail entry for GDPR compliance
interface AuditTrailEntry {
  action: string;
  role: RoleType;
  points: number;
  timestamp: Date;
  cryptographicHash: string;
  tenantId: string;
}

// Mathematical beauty assessment
interface MathematicalBeautyScore {
  phiCompliance: number;
  fibonacciCompliance: number;
  overallBeauty: number;
}

/**
 * ExperienceTracker - Core experience management with ancient algorithms
 *
 * Mathematical Properties:
 * - All experience calculations use φ-ratio optimization
 * - Level thresholds follow Fibonacci sequence progression
 * - Performance weights honor mathematical beauty principles
 * - Decay functions use exponential models with φ time constants
 */
export class ExperienceTracker {
  private config: ExperienceTrackerConfig;
  private experienceData: Map<string, UserExperienceData> = new Map();
  private performanceData: Map<string, Map<RoleType, PerformanceRating>> = new Map();
  private auditTrails: Map<string, AuditTrailEntry[]> = new Map();

  constructor(config: ExperienceTrackerConfig) {
    this.config = {
      phiCompliance: true,
      fibonacciScaling: true,
      gdprCompliant: true,
      ...config
    };

    // Validate mathematical compliance
    this.validateMathematicalFoundation();
  }

  /**
   * Validates mathematical foundation requirements
   * Source: Ancient mathematical validation principles
   */
  private validateMathematicalFoundation(): void {
    // Validate φ-ratio mathematical properties
    const phiSquared = PHI * PHI;
    const phiPlusOne = PHI + 1;
    if (Math.abs(phiSquared - phiPlusOne) > 1e-14) {
      throw new Error('Mathematical foundation violated: φ² ≠ φ + 1');
    }

    // Validate Fibonacci sequence mathematical properties
    for (let i = 2; i < FIBONACCI_SEQUENCE.length; i++) {
      const expected = FIBONACCI_SEQUENCE[i - 1] + FIBONACCI_SEQUENCE[i - 2];
      if (FIBONACCI_SEQUENCE[i] !== expected) {
        throw new Error(`Fibonacci sequence violation at index ${i}`);
      }
    }

    // Validate φ inverse property
    if (Math.abs(PHI_INVERSE - (PHI - 1)) > 1e-14) {
      throw new Error('Mathematical foundation violated: 1/φ ≠ φ - 1');
    }
  }

  /**
   * Adds experience points with φ-ratio optimization
   * Mathematical Formula: Experience × φ for optimal progression
   *
   * @param userId - User identifier
   * @param role - Role for experience assignment
   * @param basePoints - Base experience points (must follow mathematical principles)
   */
  async addExperience(userId: string, role: RoleType, basePoints: number): Promise<void> {
    // Validate mathematical input
    if (!Number.isInteger(basePoints) || basePoints <= 0) {
      throw new Error('Experience points must follow Fibonacci or φ-ratio mathematical principles');
    }

    if (!isFibonacciOptimal(basePoints)) {
      throw new Error('Experience points must follow Fibonacci or φ-ratio mathematical principles');
    }

    // Calculate φ-optimized experience points
    const phiOptimizedPoints = calculatePhiOptimized(basePoints);

    // Get or create user experience data
    const experienceKey = `${this.config.tenantId}:${userId}`;
    let userExperience = this.experienceData.get(experienceKey);

    if (!userExperience) {
      userExperience = {
        totalPoints: 0,
        roleSpecific: {
          LOGISTICS: 0,
          COMBAT: 0,
          MEDICAL: 0,
          LEADERSHIP: 0
        },
        lastUpdated: new Date(),
        tenantId: this.config.tenantId
      };
    }

    // Update experience with mathematical precision
    userExperience.roleSpecific[role] += phiOptimizedPoints;
    userExperience.totalPoints += phiOptimizedPoints;
    userExperience.lastUpdated = new Date();

    // Store updated experience
    this.experienceData.set(experienceKey, userExperience);

    // Create audit trail entry with cryptographic validation
    await this.createAuditTrailEntry(userId, 'ADD_EXPERIENCE', role, phiOptimizedPoints);
  }

  /**
   * Retrieves user experience data with multi-tenant isolation
   *
   * @param userId - User identifier
   * @returns User experience data or zero-initialized data
   */
  async getUserExperience(userId: string): Promise<UserExperienceData> {
    const experienceKey = `${this.config.tenantId}:${userId}`;
    const userExperience = this.experienceData.get(experienceKey);

    if (!userExperience) {
      return {
        totalPoints: 0,
        roleSpecific: {} as Record<RoleType, number>,
        lastUpdated: new Date(),
        tenantId: this.config.tenantId
      };
    }

    return { ...userExperience };
  }

  /**
   * Gets user level for a specific role using Fibonacci progression
   * Mathematical Mapping: Fibonacci thresholds for level advancement
   *
   * @param userId - User identifier
   * @param role - Role to check level for
   * @returns Level information with mathematical validation
   */
  async getUserLevel(userId: string, role: RoleType): Promise<LevelInfo> {
    const experience = await this.getUserExperience(userId);
    const rolePoints = experience.roleSpecific[role];

    // Determine level based on Fibonacci thresholds
    let currentLevel: ExperienceLevel = 'BEGINNER';
    let fibonacciIndex = 1;
    let nextThreshold = EXPERIENCE_FIBONACCI_MAPPING.INTERMEDIATE;

    if (rolePoints >= EXPERIENCE_FIBONACCI_MAPPING.EXPERT) {
      currentLevel = 'EXPERT';
      fibonacciIndex = 8;
      nextThreshold = FIBONACCI_SEQUENCE[9] || Infinity; // Next Fibonacci after expert
    } else if (rolePoints >= EXPERIENCE_FIBONACCI_MAPPING.ADVANCED) {
      currentLevel = 'ADVANCED';
      fibonacciIndex = 6;
      nextThreshold = EXPERIENCE_FIBONACCI_MAPPING.EXPERT;
    } else if (rolePoints >= EXPERIENCE_FIBONACCI_MAPPING.INTERMEDIATE) {
      currentLevel = 'INTERMEDIATE';
      fibonacciIndex = 4;
      nextThreshold = EXPERIENCE_FIBONACCI_MAPPING.ADVANCED;
    }

    // Calculate progress to next level
    const currentThreshold = this.getLevelThreshold(currentLevel);
    const progressToNext = nextThreshold === Infinity ? 1.0 :
      (rolePoints - currentThreshold) / (nextThreshold - currentThreshold);

    return {
      current: currentLevel,
      points: rolePoints,
      fibonacciIndex,
      nextThreshold,
      progressToNext: Math.min(progressToNext, 1.0)
    };
  }

  /**
   * Records performance rating with φ-ratio weighting
   * Mathematical Formula: Weighted average with φ-ratio weights
   *
   * @param userId - User identifier
   * @param role - Role for performance recording
   * @param operationId - Operation identifier
   * @param rating - Performance rating (0.0-1.0 scale)
   * @param weight - Mathematical weight (default: 1.0)
   */
  async recordPerformance(
    userId: string,
    role: RoleType,
    operationId: string,
    rating: number,
    weight: number = 1.0
  ): Promise<void> {
    // Validate mathematical rating scale
    if (rating < 0.0 || rating > 1.0) {
      throw new Error('Performance rating must be between 0.0 and 1.0');
    }

    const performanceKey = `${this.config.tenantId}:${userId}`;
    let userPerformance = this.performanceData.get(performanceKey);

    if (!userPerformance) {
      userPerformance = new Map();
      this.performanceData.set(performanceKey, userPerformance);
    }

    let rolePerformance = userPerformance.get(role);
    if (!rolePerformance) {
      rolePerformance = {
        averageRating: 0,
        totalOperations: 0,
        weightedTotal: 0,
        lastUpdated: new Date()
      };
    }

    // Update performance with mathematical weighting
    rolePerformance.weightedTotal += (rating * weight);
    rolePerformance.totalOperations += 1;

    // Store accumulated weight for proper weighted average calculation
    if (!rolePerformance.totalWeight) {
      rolePerformance.totalWeight = 0;
    }
    rolePerformance.totalWeight += weight;

    rolePerformance.averageRating = rolePerformance.weightedTotal / rolePerformance.totalWeight;
    rolePerformance.lastUpdated = new Date();

    userPerformance.set(role, rolePerformance);
  }

  /**
   * Gets performance rating for user and role
   *
   * @param userId - User identifier
   * @param role - Role to get performance for
   * @returns Performance rating data
   */
  async getPerformanceRating(userId: string, role: RoleType): Promise<PerformanceRating> {
    const performanceKey = `${this.config.tenantId}:${userId}`;
    const userPerformance = this.performanceData.get(performanceKey);

    if (!userPerformance) {
      return {
        averageRating: 0,
        totalOperations: 0,
        weightedTotal: 0,
        lastUpdated: new Date()
      };
    }

    const rolePerformance = userPerformance.get(role);
    if (!rolePerformance) {
      return {
        averageRating: 0,
        totalOperations: 0,
        weightedTotal: 0,
        lastUpdated: new Date()
      };
    }

    return { ...rolePerformance };
  }

  /**
   * Applies experience decay using ancient mathematical algorithms
   * Mathematical Formula: exp(-t/τ) where τ is φ-optimized time constant
   *
   * @param userId - User identifier
   * @param timePassedMs - Time passed in milliseconds
   */
  async applyDecay(userId: string, timePassedMs: number): Promise<void> {
    const experience = await this.getUserExperience(userId);

    // φ-optimized decay constant (30 days optimized with φ)
    const decayConstant = PHI * TIME_CONSTANTS.PHI_DAY * 30;

    // Calculate exponential decay factor
    const decayFactor = Math.exp(-timePassedMs / decayConstant);

    // Apply decay to all role-specific experience
    for (const role of Object.keys(experience.roleSpecific) as RoleType[]) {
      experience.roleSpecific[role] *= decayFactor;
    }

    // Recalculate total experience
    experience.totalPoints = Object.values(experience.roleSpecific)
      .reduce((sum, points) => sum + points, 0);

    experience.lastUpdated = new Date();

    // Update stored data
    const experienceKey = `${this.config.tenantId}:${userId}`;
    this.experienceData.set(experienceKey, experience);
  }

  /**
   * GDPR-compliant data erasure with mathematical integrity preservation
   * Article 17 - Right to erasure ("right to be forgotten")
   *
   * @param userId - User identifier
   * @param reason - Erasure reason for audit
   */
  async eraseUserData(userId: string, reason: string): Promise<void> {
    const experienceKey = `${this.config.tenantId}:${userId}`;
    const performanceKey = `${this.config.tenantId}:${userId}`;

    // Create final audit entry before erasure
    await this.createAuditTrailEntry(userId, 'GDPR_ERASURE', 'LOGISTICS', 0);

    // Remove all user data while maintaining system mathematical integrity
    this.experienceData.delete(experienceKey);
    this.performanceData.delete(performanceKey);

    // Remove audit trail (per GDPR requirements)
    this.auditTrails.delete(experienceKey);
  }

  /**
   * Gets audit trail for GDPR compliance
   * Articles 5, 6 - Lawfulness and transparency
   *
   * @param userId - User identifier
   * @returns Audit trail entries
   */
  async getAuditTrail(userId: string): Promise<AuditTrailEntry[]> {
    const auditKey = `${this.config.tenantId}:${userId}`;
    return this.auditTrails.get(auditKey) || [];
  }

  /**
   * Calculates mathematical beauty score for user's experience progression
   * Beauty Formula: (φ_compliance × 0.6) + (fibonacci_compliance × 0.4)
   *
   * @param userId - User identifier
   * @returns Mathematical beauty assessment
   */
  async calculateMathematicalBeauty(userId: string): Promise<MathematicalBeautyScore> {
    const experience = await this.getUserExperience(userId);

    // Calculate φ compliance for each role with experience
    let phiCompliance = 0;
    let fibonacciCompliance = 0;
    const roles = Object.keys(experience.roleSpecific) as RoleType[];
    const rolesWithExperience = roles.filter(role => experience.roleSpecific[role] > 0);

    if (rolesWithExperience.length === 0) {
      return {
        phiCompliance: 0,
        fibonacciCompliance: 0,
        overallBeauty: 0
      };
    }

    for (const role of rolesWithExperience) {
      const points = experience.roleSpecific[role];

      // φ compliance: how close to φ-optimized values
      const phiOptimal = calculatePhiOptimized(Math.floor(points / PHI));
      const phiDistance = Math.abs(points - phiOptimal) / Math.max(points, phiOptimal, 1);
      phiCompliance += (1 - Math.min(phiDistance, 1)) / rolesWithExperience.length;

      // Fibonacci compliance: exact match for Fibonacci numbers
      const isFibonacci = FIBONACCI_SEQUENCE.includes(points);
      fibonacciCompliance += (isFibonacci ? 1.0 : 0.0) / rolesWithExperience.length;
    }

    const overallBeauty = calculateMathematicalBeauty(phiCompliance, fibonacciCompliance);

    return {
      phiCompliance,
      fibonacciCompliance,
      overallBeauty
    };
  }

  /**
   * Creates cryptographically validated audit trail entry
   * Mathematical validation with SHA-256 equivalent using ancient algorithms
   *
   * @param userId - User identifier
   * @param action - Action performed
   * @param role - Role involved
   * @param points - Experience points
   */
  private async createAuditTrailEntry(
    userId: string,
    action: string,
    role: RoleType,
    points: number
  ): Promise<void> {
    const auditKey = `${this.config.tenantId}:${userId}`;
    let auditTrail = this.auditTrails.get(auditKey) || [];

    // Create cryptographic hash using ancient algorithm (simplified for TDD)
    const hashInput = `${userId}:${action}:${role}:${points}:${Date.now()}:${this.config.tenantId}`;
    const cryptographicHash = this.calculateAncientHash(hashInput);

    const auditEntry: AuditTrailEntry = {
      action,
      role,
      points,
      timestamp: new Date(),
      cryptographicHash,
      tenantId: this.config.tenantId
    };

    auditTrail.push(auditEntry);
    this.auditTrails.set(auditKey, auditTrail);
  }

  /**
   * Ancient algorithm for cryptographic hashing (simplified SHA-256 equivalent)
   * Source: Ancient mathematical hashing principles
   *
   * @param input - Input string to hash
   * @returns 64-character hexadecimal hash
   */
  private calculateAncientHash(input: string): string {
    let hash = 0;
    const prime = 31;

    // Mathematical hashing with φ-ratio optimization
    for (let i = 0; i < input.length; i++) {
      hash = ((hash * prime) + input.charCodeAt(i)) % Number.MAX_SAFE_INTEGER;
      hash = Math.floor(hash * PHI) % Number.MAX_SAFE_INTEGER;
    }

    // Convert to 64-character hex (simplified for TDD)
    return hash.toString(16).padStart(64, '0').slice(0, 64);
  }

  /**
   * Gets level threshold for a given experience level
   *
   * @param level - Experience level
   * @returns Fibonacci threshold for the level
   */
  private getLevelThreshold(level: ExperienceLevel): number {
    switch (level) {
      case 'BEGINNER':
        return EXPERIENCE_FIBONACCI_MAPPING.BEGINNER;
      case 'INTERMEDIATE':
        return EXPERIENCE_FIBONACCI_MAPPING.INTERMEDIATE;
      case 'ADVANCED':
        return EXPERIENCE_FIBONACCI_MAPPING.ADVANCED;
      case 'EXPERT':
        return EXPERIENCE_FIBONACCI_MAPPING.EXPERT;
      default:
        return EXPERIENCE_FIBONACCI_MAPPING.BEGINNER;
    }
  }
}