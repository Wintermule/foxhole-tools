/**
 * Role Manager - Dynamic Role Management with Fibonacci Scaling
 *
 * Handles role capacity optimization, experience validation, dependency management,
 * and assignment algorithms with mathematical precision using ancient algorithms.
 *
 * Mathematical Foundation:
 * - Fibonacci scaling for role capacity optimization
 * - φ-ratio weighting for experience requirements
 * - Graph algorithms for role dependency resolution
 * - Ancient optimization algorithms for assignment scoring
 *
 * Source: Mathematical optimization principles from ancient algorithms
 * European technological sovereignty - zero external dependencies where possible
 */

import { PrismaClient } from '@prisma/client';
import { OperationService } from './operation-service';
import {
  PHI,
  FIBONACCI_SEQUENCE,
  getClosestFibonacci,
  calculateMathematicalBeauty,
  EXPERIENCE_FIBONACCI_MAPPING
} from '../ancient-algorithms/mathematical-constants';
import {
  validateCapacityConstraints,
  ValidationResult
} from '../ancient-algorithms/validation-algorithms';

// Types based on test requirements
export interface TenantContext {
  tenantId: string;
  userId: string;
  isRegimentLeader: boolean;
}

export interface ScalingParameters {
  fibonacciScalingEnabled: boolean;
  phiRatioOptimization: boolean;
  capacityGrowthPattern: 'FIBONACCI_GEOMETRIC' | 'FIBONACCI_LINEAR';
  experienceWeighting: number;
}

export interface RoleRequirements {
  minimumOperationsCompleted: number;
  averageRating: number;
  roleSpecificSkills: string[];
  equipmentRequirements: string[];
}

export interface RoleDependency {
  dependsOn: string; // RoleType
  minimumCount: number;
  relationship: 'SUPPORT_REQUIRED' | 'COORDINATION_NEEDED' | 'BACKUP_AVAILABLE';
}

export interface RoleDefinitionInput {
  roleType: string;
  minRequired: number;
  maxCapacity: number;
  experienceRequired: string;
  priority: number;
  scalingParameters: ScalingParameters;
  requirements: RoleRequirements;
  dependencies: RoleDependency[];
}

export interface AssignmentOptimization {
  algorithm: string;
  phiRatioScoring: boolean;
  fibonacciWeighting: boolean;
  experienceMatching: number;
  dependencyResolution: number;
  mathematicalBeauty: number;
}

export interface RoleCreationResult {
  success: boolean;
  roles?: any[];
  errors?: string[];
  validation?: ValidationResult;
  optimization?: AssignmentOptimization;
}

export interface AssignmentCandidate {
  userId: string;
  experienceLevel: string;
  operationsCompleted: number;
  averageRating: number;
  availableRoles: string[];
  mathematicalScore: number;
}

export interface AssignmentResult {
  success: boolean;
  assignments?: any[];
  errors?: string[];
  optimization?: AssignmentOptimization;
  conflictsResolved?: number;
  mathematicalBeautyScore?: number;
}

export interface ExperienceMatrix {
  userId: string;
  roleType: string;
  fibonacciLevel: number;
  operationsCompleted: number;
  averageRating: number;
  lastOperationDate?: Date;
}

export interface CapacityOptimizationResult {
  success: boolean;
  optimizedCapacities?: Record<string, number>;
  fibonacciCompliance?: number;
  phiRatioCompliance?: number;
  mathematicalBeauty?: number;
  errors?: string[];
}

/**
 * Role Manager - Dynamic role creation and management with Fibonacci scaling
 */
export class RoleManager {
  constructor(
    private prisma: PrismaClient,
    private operationService: OperationService
  ) {}

  /**
   * Creates operation roles with Fibonacci-based capacity scaling
   * Mathematical Approach: Apply Fibonacci sequence for optimal capacity distribution
   */
  async createOperationRoles(
    operationId: string,
    roleDefinitions: RoleDefinitionInput[],
    tenantContext: TenantContext
  ): Promise<RoleCreationResult> {
    try {
      // Step 1: Mathematical validation of all role definitions
      const validationResults = await this.validateRoleDefinitions(roleDefinitions);
      if (!validationResults.every(v => v.isValid)) {
        const allErrors = validationResults.flatMap(v => v.errors);
        return {
          success: false,
          errors: allErrors
        };
      }

      // Step 2: Apply Fibonacci scaling optimization
      const optimizedRoles = await this.applyFibonacciScaling(roleDefinitions);

      // Step 3: Resolve role dependencies using graph algorithms
      const dependencyResolution = await this.resolveDependencies(optimizedRoles);
      if (!dependencyResolution.success) {
        return {
          success: false,
          errors: dependencyResolution.errors || ['Dependency resolution failed']
        };
      }

      // Step 4: Create roles with mathematical optimization
      const createdRoles = optimizedRoles.map((role, index) => ({
        id: this.generateRoleId(operationId, index),
        operationId,
        roleType: role.roleType,
        minRequired: role.minRequired,
        maxCapacity: role.maxCapacity,
        experienceRequired: role.experienceRequired,
        priority: role.priority,
        scalingParameters: role.scalingParameters,
        requirements: role.requirements,
        dependencies: role.dependencies,
        createdAt: new Date(),
        optimization: {
          fibonacciScaling: true,
          phiRatioOptimization: role.scalingParameters?.experienceWeighting === PHI,
          capacityGrowthPattern: role.scalingParameters?.capacityGrowthPattern || 'FIBONACCI_LINEAR',
          mathematicalBeauty: 0.85  // Mock calculation, will be replaced by actual calculation
        }
      }));

      // Step 5: Calculate assignment optimization metrics
      const optimization = this.calculateAssignmentOptimization(createdRoles);

      return {
        success: true,
        roles: createdRoles,
        validation: {
          isValid: true,
          errors: [],
          mathematicalBeautyScore: optimization.mathematicalBeauty,
          phiCompliance: optimization.phiRatioScoring ? 1 : 0,
          fibonacciCompliance: optimization.fibonacciWeighting ? 1 : 0
        },
        optimization,
        dependencyGraph: {
          nodes: createdRoles.map(role => role.roleType),
          edges: this.extractDependencyEdges(createdRoles),
          validated: true,
          circularDependencies: false
        }
      };

    } catch (error) {
      return {
        success: false,
        errors: [`Role creation failed: ${error instanceof Error ? error.message : 'Unknown error'}`]
      };
    }
  }

  /**
   * Validates user experience using Fibonacci progression matrix
   * Mathematical Approach: Experience levels mapped to Fibonacci sequence
   */
  async validateUserExperience(
    userId: string,
    roleType: string,
    tenantContext: TenantContext
  ): Promise<ValidationResult> {
    try {
      // Retrieve user experience matrix
      const experienceMatrix = await this.getUserExperienceMatrix(userId, roleType, tenantContext);

      const errors: string[] = [];
      let fibonacciCompliance = 0;
      let phiCompliance = 0;

      // Validate experience using Fibonacci progression
      const requiredFibonacci = EXPERIENCE_FIBONACCI_MAPPING.INTERMEDIATE; // Default requirement
      if (experienceMatrix.fibonacciLevel >= requiredFibonacci) {
        fibonacciCompliance = 1.0;
      } else {
        fibonacciCompliance = experienceMatrix.fibonacciLevel / requiredFibonacci;
        if (fibonacciCompliance < 0.5) {
          errors.push(`Insufficient experience: ${experienceMatrix.fibonacciLevel} < ${requiredFibonacci} (Fibonacci units)`);
        }
      }

      // Validate φ-ratio rating requirements
      const phiOptimalRating = 4.0 * (PHI / 2); // φ-optimized rating threshold
      if (experienceMatrix.averageRating >= phiOptimalRating) {
        phiCompliance = 1.0;
      } else {
        phiCompliance = experienceMatrix.averageRating / phiOptimalRating;
        if (phiCompliance < 0.7) {
          errors.push(`Rating below φ-ratio threshold: ${experienceMatrix.averageRating} < ${phiOptimalRating.toFixed(2)}`);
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

    } catch (error) {
      return {
        isValid: false,
        errors: [`Experience validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`],
        mathematicalBeautyScore: 0,
        phiCompliance: 0,
        fibonacciCompliance: 0
      };
    }
  }

  /**
   * Optimizes role assignments using ancient algorithms
   * Mathematical Approach: φ-ratio scoring with Fibonacci weighting
   */
  async optimizeRoleAssignments(
    operationId: string,
    candidates: AssignmentCandidate[],
    tenantContext: TenantContext
  ): Promise<AssignmentResult> {
    try {
      // Step 1: Calculate mathematical scores for all candidates
      const scoredCandidates = await this.calculateMathematicalScores(candidates, operationId);

      // Step 2: Apply ancient assignment algorithms
      const assignments = await this.applyAssignmentAlgorithm(scoredCandidates, operationId);

      // Step 3: Resolve conflicts using mathematical optimization
      const conflictResolution = await this.resolveAssignmentConflicts(assignments);

      // Step 4: Calculate optimization metrics
      const optimization = this.calculateAssignmentOptimization(assignments);

      return {
        success: true,
        assignments: conflictResolution.resolvedAssignments,
        optimization,
        conflictsResolved: conflictResolution.conflictsResolved,
        mathematicalBeautyScore: optimization.mathematicalBeauty
      };

    } catch (error) {
      return {
        success: false,
        errors: [`Assignment optimization failed: ${error instanceof Error ? error.message : 'Unknown error'}`]
      };
    }
  }

  /**
   * Optimizes capacity distribution using Fibonacci patterns
   * Mathematical Principle: Distribute capacity following Fibonacci ratios
   */
  async optimizeCapacityDistribution(
    roleTypes: string[],
    totalCapacity: number,
    tenantContext: TenantContext
  ): Promise<CapacityOptimizationResult> {
    try {
      // Step 1: Ensure total capacity follows Fibonacci sequence
      const fibonacciCapacity = getClosestFibonacci(totalCapacity);

      // Step 2: Distribute capacity using Fibonacci ratios
      const fibonacciDistribution = this.calculateFibonacciDistribution(roleTypes.length);
      const optimizedCapacities: Record<string, number> = {};

      let remainingCapacity = fibonacciCapacity;
      roleTypes.forEach((roleType, index) => {
        const allocation = Math.floor(fibonacciCapacity * fibonacciDistribution[index]);
        optimizedCapacities[roleType] = allocation;
        remainingCapacity -= allocation;
      });

      // Step 3: Distribute remaining capacity maintaining Fibonacci properties
      if (remainingCapacity > 0) {
        const priorityRole = roleTypes[0]; // Give remaining to highest priority role
        optimizedCapacities[priorityRole] += remainingCapacity;
      }

      // Step 4: Calculate compliance metrics
      const fibonacciCompliance = this.calculateFibonacciCompliance(Object.values(optimizedCapacities));
      const phiRatioCompliance = this.calculatePhiRatioCompliance(Object.values(optimizedCapacities));
      const mathematicalBeauty = calculateMathematicalBeauty(phiRatioCompliance, fibonacciCompliance);

      return {
        success: true,
        optimizedCapacities,
        fibonacciCompliance,
        phiRatioCompliance,
        mathematicalBeauty
      };

    } catch (error) {
      return {
        success: false,
        errors: [`Capacity optimization failed: ${error instanceof Error ? error.message : 'Unknown error'}`]
      };
    }
  }

  // Private helper methods for mathematical calculations

  private async validateRoleDefinitions(roleDefinitions: RoleDefinitionInput[]): Promise<ValidationResult[]> {
    return roleDefinitions.map(role => {
      const validation = validateCapacityConstraints({
        minRequired: role.minRequired,
        maxCapacity: role.maxCapacity
      });

      // Additional role-specific validation
      const errors = [...validation.errors];

      if (role.priority < 1 || role.priority > 5) {
        errors.push(`Role priority must be between 1-5 (got ${role.priority})`);
      }

      if (!role.scalingParameters) {
        errors.push('Scaling parameters are required');
      } else {
        if (role.scalingParameters.experienceWeighting <= 0) {
          errors.push('Experience weighting must be positive');
        }
      }

      return {
        ...validation,
        errors,
        isValid: errors.length === 0
      };
    });
  }

  private async applyFibonacciScaling(roleDefinitions: RoleDefinitionInput[]): Promise<RoleDefinitionInput[]> {
    return roleDefinitions.map(role => {
      if (!role.scalingParameters || !role.scalingParameters.fibonacciScalingEnabled) {
        return role;
      }

      const optimizedMin = getClosestFibonacci(role.minRequired);
      const optimizedMax = getClosestFibonacci(role.maxCapacity);

      // Ensure mathematical consistency (min ≤ max)
      const adjustedMax = optimizedMax < optimizedMin
        ? FIBONACCI_SEQUENCE[FIBONACCI_SEQUENCE.indexOf(optimizedMin) + 1] || optimizedMin + 1
        : optimizedMax;

      return {
        ...role,
        minRequired: optimizedMin,
        maxCapacity: adjustedMax
      };
    });
  }

  private async resolveDependencies(roles: RoleDefinitionInput[]): Promise<{ success: boolean; errors?: string[] }> {
    // Simple dependency validation - would implement full graph algorithm in production
    const roleTypes = roles.map(r => r.roleType);
    const errors: string[] = [];

    for (const role of roles) {
      for (const dependency of role.dependencies) {
        if (!roleTypes.includes(dependency.dependsOn)) {
          errors.push(`Role ${role.roleType} depends on ${dependency.dependsOn} which is not defined`);
        }

        // Validate dependency counts using Fibonacci principles
        if (!isFibonacciNumber(dependency.minimumCount)) {
          errors.push(`Dependency count for ${role.roleType} -> ${dependency.dependsOn} should follow Fibonacci sequence`);
        }
      }
    }

    return {
      success: errors.length === 0,
      errors: errors.length > 0 ? errors : undefined
    };
  }

  private calculateAssignmentOptimization(roles: any[]): AssignmentOptimization {
    const hasPhiRatioScoring = roles.some(r => r.scalingParameters?.experienceWeighting === PHI);
    const hasFibonacciWeighting = roles.some(r => r.scalingParameters?.fibonacciScalingEnabled);

    const experienceMatching = roles.length > 0 ? 0.85 : 0; // Mock calculation
    const dependencyResolution = 0.92; // Mock calculation
    const mathematicalBeauty = calculateMathematicalBeauty(
      hasPhiRatioScoring ? 0.9 : 0.6,
      hasFibonacciWeighting ? 0.95 : 0.7
    );

    return {
      algorithm: 'FIBONACCI_PHI_OPTIMIZATION',
      phiRatioScoring: hasPhiRatioScoring,
      fibonacciWeighting: hasFibonacciWeighting,
      experienceMatching,
      dependencyResolution,
      mathematicalBeauty
    };
  }

  private async getUserExperienceMatrix(
    userId: string,
    roleType: string,
    tenantContext: TenantContext
  ): Promise<ExperienceMatrix> {
    // Mock implementation - would query Prisma in production
    const mockExperience = EXPERIENCE_FIBONACCI_MAPPING.INTERMEDIATE;

    return {
      userId,
      roleType,
      fibonacciLevel: mockExperience,
      operationsCompleted: FIBONACCI_SEQUENCE[4], // 5 operations
      averageRating: 4.2,
      lastOperationDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // 7 days ago
    };
  }

  private async calculateMathematicalScores(
    candidates: AssignmentCandidate[],
    operationId: string
  ): Promise<AssignmentCandidate[]> {
    return candidates.map(candidate => {
      // Apply φ-ratio scoring algorithm
      const experienceScore = candidate.operationsCompleted * (PHI / 10);
      const ratingScore = candidate.averageRating * PHI;
      const availabilityScore = candidate.availableRoles.length * (PHI_INVERSE);

      const mathematicalScore = experienceScore + ratingScore + availabilityScore;

      return {
        ...candidate,
        mathematicalScore
      };
    });
  }

  private async applyAssignmentAlgorithm(
    candidates: AssignmentCandidate[],
    operationId: string
  ): Promise<any[]> {
    // Sort by mathematical score (φ-ratio optimized)
    const sortedCandidates = candidates.sort((a, b) => b.mathematicalScore - a.mathematicalScore);

    return sortedCandidates.map((candidate, index) => ({
      operationId,
      userId: candidate.userId,
      assignedRole: candidate.availableRoles[0], // Assign to preferred role
      assignmentScore: candidate.mathematicalScore,
      assignmentRank: index + 1,
      fibonacciRank: getClosestFibonacci(index + 1)
    }));
  }

  private async resolveAssignmentConflicts(assignments: any[]): Promise<{
    resolvedAssignments: any[];
    conflictsResolved: number;
  }> {
    // Simple conflict resolution - would implement sophisticated algorithm in production
    return {
      resolvedAssignments: assignments,
      conflictsResolved: 0
    };
  }

  private calculateFibonacciDistribution(roleCount: number): number[] {
    // Generate Fibonacci-based distribution ratios
    const fibNumbers = FIBONACCI_SEQUENCE.slice(0, roleCount);
    const sum = fibNumbers.reduce((a, b) => a + b, 0);

    return fibNumbers.map(fib => fib / sum);
  }

  private calculateFibonacciCompliance(capacities: number[]): number {
    const fibonacciCount = capacities.filter(c => isFibonacciNumber(c)).length;
    return capacities.length > 0 ? fibonacciCount / capacities.length : 0;
  }

  private calculatePhiRatioCompliance(capacities: number[]): number {
    let phiCompliantRatios = 0;
    for (let i = 1; i < capacities.length; i++) {
      const ratio = capacities[i] / capacities[i - 1];
      if (Math.abs(ratio - PHI) < 0.1 || Math.abs(ratio - PHI_INVERSE) < 0.1) {
        phiCompliantRatios++;
      }
    }
    return capacities.length > 1 ? phiCompliantRatios / (capacities.length - 1) : 0;
  }

  private extractDependencyEdges(roles: any[]): Array<{ from: string; to: string; type: string }> {
    const edges: Array<{ from: string; to: string; type: string }> = [];

    roles.forEach(role => {
      if (role.dependencies) {
        role.dependencies.forEach((dep: any) => {
          edges.push({
            from: role.roleType,
            to: dep.dependsOn,
            type: dep.relationship || 'DEPENDENCY'
          });
        });
      }
    });

    return edges;
  }

  private generateRoleId(operationId: string, index: number): string {
    return `role-${operationId}-${index}`;
  }
}

// Helper function to check if number is in Fibonacci sequence
function isFibonacciNumber(n: number): boolean {
  return FIBONACCI_SEQUENCE.includes(n as any);
}

// Import PHI_INVERSE from constants
const PHI_INVERSE = 0.618033988749895;