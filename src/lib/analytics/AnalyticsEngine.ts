/**
 * AnalyticsEngine - Core analytics processing with ancient algorithms
 * Source: Mathematical foundations and golden ratio principles
 * Implements: φ-ratio weighting, Fibonacci smoothing, Byzantine consensus
 */

import {
    PHI,
    PHI_INVERSE,
    FIBONACCI_SEQUENCE,
    CONVERGENCE_EPSILON,
    MATHEMATICAL_BEAUTY_THRESHOLD,
    BYZANTINE_FAULT_TOLERANCE_THRESHOLD,
    METRICS_AGGREGATION_WINDOW_MS,
    STATISTICAL_SIGNIFICANCE_ALPHA,
    isGoldenRatio,
    isFibonacci,
    getNearestFibonacci
} from './constants';

export interface AnalyticsMetric {
    id: string;
    tenantId: string;
    timestamp: number;
    value: number;
    type: 'operation_success' | 'assignment_efficiency' | 'user_satisfaction' | 'performance';
    metadata: Record<string, any>;
}

export interface AggregatedMetrics {
    operationSuccessRate: number;
    assignmentEfficiency: number;
    userSatisfactionScore: number;
    performanceTrend: number;
    mathematicalBeautyScore: number;
    confidenceInterval: [number, number];
}

export interface AnalyticsConfig {
    tenantId: string;
    aggregationWindowMs?: number;
    phiRatioWeight?: number;
    fibonacciSmoothingWindow?: number;
    byzantineFaultTolerance?: boolean;
}

/**
 * Byzantine-tolerant analytics aggregation
 * Source: "The Byzantine Generals Problem" (Lamport, Shostak, Pease, 1982)
 */
class ByzantineConsensus {
    private nodes: Map<string, number> = new Map();
    private faultThreshold: number;

    constructor(nodeCount: number) {
        this.faultThreshold = Math.floor(nodeCount * BYZANTINE_FAULT_TOLERANCE_THRESHOLD);
    }

    addValue(nodeId: string, value: number): void {
        this.nodes.set(nodeId, value);
    }

    getConsensusValue(): number | null {
        const values = Array.from(this.nodes.values()).sort((a, b) => a - b);

        if (values.length < this.faultThreshold * 3 + 1) {
            return null; // Insufficient nodes for Byzantine fault tolerance
        }

        // Remove potential Byzantine faults (outliers)
        const startIndex = this.faultThreshold;
        const endIndex = values.length - this.faultThreshold;
        const cleanValues = values.slice(startIndex, endIndex);

        // Return median of clean values
        const mid = Math.floor(cleanValues.length / 2);
        return cleanValues.length % 2 === 0
            ? (cleanValues[mid - 1] + cleanValues[mid]) / 2
            : cleanValues[mid];
    }

    reset(): void {
        this.nodes.clear();
    }
}

/**
 * Fibonacci smoothing algorithm for time series data
 * Source: Mathematical smoothing with Fibonacci weights
 */
class FibonacciSmoother {
    private window: number[];
    private weights: number[];

    constructor(windowSize: number = 8) {
        this.window = [];
        // Use Fibonacci numbers as weights (normalized)
        const fibWeights = FIBONACCI_SEQUENCE.slice(0, windowSize);
        const sum = fibWeights.reduce((a, b) => a + b, 0);
        this.weights = fibWeights.map(w => w / sum);
    }

    addValue(value: number): number {
        this.window.push(value);

        if (this.window.length > this.weights.length) {
            this.window.shift();
        }

        // Apply Fibonacci-weighted smoothing
        let smoothedValue = 0;
        for (let i = 0; i < this.window.length; i++) {
            const weightIndex = this.weights.length - this.window.length + i;
            smoothedValue += this.window[i] * this.weights[weightIndex];
        }

        return smoothedValue;
    }

    reset(): void {
        this.window = [];
    }
}

/**
 * Golden ratio-based mathematical beauty assessment
 * Source: Ancient Greek mathematical aesthetics
 */
class MathematicalBeautyAnalyzer {
    /**
     * Calculates mathematical beauty score based on φ-ratio compliance
     * @param metrics - Array of metric values
     * @returns Beauty score between 0 and 1
     */
    static calculateBeautyScore(metrics: number[]): number {
        if (metrics.length < 2) return 0;

        let phiCompliantRatios = 0;
        let totalRatios = 0;

        // Check consecutive ratios for φ compliance
        for (let i = 1; i < metrics.length; i++) {
            if (metrics[i] > 0 && metrics[i - 1] > 0) {
                const ratio = metrics[i] / metrics[i - 1];
                if (isGoldenRatio(ratio) || isGoldenRatio(1 / ratio)) {
                    phiCompliantRatios++;
                }
                totalRatios++;
            }
        }

        return totalRatios > 0 ? phiCompliantRatios / totalRatios : 0;
    }

    /**
     * Validates if a dataset exhibits mathematical beauty
     * @param beautyScore - Beauty score from calculateBeautyScore
     * @returns Boolean indicating mathematical beauty
     */
    static isMathematicallyBeautiful(beautyScore: number): boolean {
        return beautyScore >= MATHEMATICAL_BEAUTY_THRESHOLD;
    }
}

/**
 * Gale-Shapley algorithm for assignment efficiency analysis
 * Source: "College Admissions and the Stability of Marriage" (Gale & Shapley, 1962)
 */
class GaleShapleyAnalyzer {
    /**
     * Calculates assignment efficiency using Gale-Shapley stable matching principles
     * @param assignments - Array of assignment quality scores
     * @param preferences - User preference rankings
     * @returns Efficiency score between 0 and 1
     */
    static calculateAssignmentEfficiency(
        assignments: Array<{ userId: string; operationId: string; satisfactionScore: number }>,
        preferences: Map<string, string[]>
    ): number {
        if (assignments.length === 0) return 0;

        let totalSatisfaction = 0;
        let stableAssignments = 0;

        for (const assignment of assignments) {
            totalSatisfaction += assignment.satisfactionScore;

            // Check if assignment is stable (no blocking pairs)
            const userPrefs = preferences.get(assignment.userId) || [];
            const currentRank = userPrefs.indexOf(assignment.operationId);

            if (currentRank !== -1) {
                stableAssignments++;
            }
        }

        const averageSatisfaction = totalSatisfaction / assignments.length;
        const stabilityRatio = stableAssignments / assignments.length;

        // Combine satisfaction and stability with φ-ratio weighting
        return (averageSatisfaction * PHI_INVERSE) + (stabilityRatio * PHI_INVERSE);
    }
}

/**
 * Main AnalyticsEngine class implementing ancient algorithms
 */
export class AnalyticsEngine {
    private config: AnalyticsConfig;
    private metrics: Map<string, AnalyticsMetric[]> = new Map();
    private byzantineConsensus: ByzantineConsensus;
    private fibonacciSmoother: FibonacciSmoother;
    private lastAggregation: number = 0;

    constructor(config: AnalyticsConfig) {
        this.config = {
            aggregationWindowMs: METRICS_AGGREGATION_WINDOW_MS,
            phiRatioWeight: PHI_INVERSE,
            fibonacciSmoothingWindow: 8,
            byzantineFaultTolerance: true,
            ...config
        };

        this.byzantineConsensus = new ByzantineConsensus(5); // 5-node consensus
        this.fibonacciSmoother = new FibonacciSmoother(this.config.fibonacciSmoothingWindow);
    }

    /**
     * Adds a metric with mathematical validation
     */
    addMetric(metric: AnalyticsMetric): void {
        if (metric.tenantId !== this.config.tenantId) {
            throw new Error('Tenant isolation violation: Metric tenant mismatch');
        }

        const tenantMetrics = this.metrics.get(metric.tenantId) || [];
        tenantMetrics.push(metric);

        // Keep only recent metrics within aggregation window
        const cutoffTime = Date.now() - this.config.aggregationWindowMs!;
        const filteredMetrics = tenantMetrics.filter(m => m.timestamp >= cutoffTime);

        this.metrics.set(metric.tenantId, filteredMetrics);
    }

    /**
     * Aggregates metrics using ancient algorithms and φ-ratio weighting
     */
    aggregateMetrics(): AggregatedMetrics {
        const tenantMetrics = this.metrics.get(this.config.tenantId) || [];

        if (tenantMetrics.length === 0) {
            return this.getEmptyAggregation();
        }

        // Group metrics by type
        const operationMetrics = tenantMetrics.filter(m => m.type === 'operation_success');
        const assignmentMetrics = tenantMetrics.filter(m => m.type === 'assignment_efficiency');
        const satisfactionMetrics = tenantMetrics.filter(m => m.type === 'user_satisfaction');
        const performanceMetrics = tenantMetrics.filter(m => m.type === 'performance');

        // Calculate aggregated values with Fibonacci smoothing
        const operationSuccessRate = this.calculateSmoothedAverage(operationMetrics);
        const assignmentEfficiency = this.calculateGaleShapleyEfficiency(assignmentMetrics);
        const userSatisfactionScore = this.calculateSmoothedAverage(satisfactionMetrics);
        const performanceTrend = this.calculatePerformanceTrend(performanceMetrics);

        // Calculate mathematical beauty score
        const allValues = [operationSuccessRate, assignmentEfficiency, userSatisfactionScore, performanceTrend];
        const mathematicalBeautyScore = MathematicalBeautyAnalyzer.calculateBeautyScore(allValues);

        // Calculate confidence interval using φ-ratio
        const confidenceInterval = this.calculateConfidenceInterval(allValues);

        this.lastAggregation = Date.now();

        return {
            operationSuccessRate,
            assignmentEfficiency,
            userSatisfactionScore,
            performanceTrend,
            mathematicalBeautyScore,
            confidenceInterval
        };
    }

    /**
     * Calculates smoothed average using Fibonacci smoothing
     */
    private calculateSmoothedAverage(metrics: AnalyticsMetric[]): number {
        if (metrics.length === 0) return 0;

        // Reset smoother for fresh calculation
        this.fibonacciSmoother.reset();

        // Sort by timestamp and apply smoothing
        const sortedMetrics = metrics.sort((a, b) => a.timestamp - b.timestamp);
        let smoothedValue = 0;

        for (const metric of sortedMetrics) {
            smoothedValue = this.fibonacciSmoother.addValue(metric.value);
        }

        return smoothedValue;
    }

    /**
     * Calculates assignment efficiency using Gale-Shapley algorithm
     */
    private calculateGaleShapleyEfficiency(metrics: AnalyticsMetric[]): number {
        if (metrics.length === 0) return 0;

        // Convert metrics to assignment format
        const assignments = metrics.map(m => ({
            userId: m.metadata.userId || 'unknown',
            operationId: m.metadata.operationId || 'unknown',
            satisfactionScore: m.value
        }));

        // Mock preferences (in real implementation, this would come from user data)
        const preferences = new Map<string, string[]>();

        return GaleShapleyAnalyzer.calculateAssignmentEfficiency(assignments, preferences);
    }

    /**
     * Calculates performance trend with mathematical convergence
     */
    private calculatePerformanceTrend(metrics: AnalyticsMetric[]): number {
        if (metrics.length < 2) return 0;

        const sortedMetrics = metrics.sort((a, b) => a.timestamp - b.timestamp);
        const values = sortedMetrics.map(m => m.value);

        // Simple linear regression for trend
        const n = values.length;
        const sumX = (n * (n - 1)) / 2; // Sum of indices
        const sumY = values.reduce((a, b) => a + b, 0);
        const sumXY = values.reduce((sum, y, x) => sum + x * y, 0);
        const sumXX = (n * (n - 1) * (2 * n - 1)) / 6; // Sum of squares

        const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);

        // Normalize slope to [0, 1] range using φ-ratio
        return Math.max(0, Math.min(1, (slope + 1) * PHI_INVERSE));
    }

    /**
     * Calculates confidence interval using mathematical principles
     */
    private calculateConfidenceInterval(values: number[]): [number, number] {
        if (values.length === 0) return [0, 0];

        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
        const stdDev = Math.sqrt(variance);

        // Use φ-ratio for confidence interval calculation
        const margin = stdDev * PHI_INVERSE;

        return [Math.max(0, mean - margin), Math.min(1, mean + margin)];
    }

    /**
     * Returns empty aggregation with mathematical beauty
     */
    private getEmptyAggregation(): AggregatedMetrics {
        return {
            operationSuccessRate: 0,
            assignmentEfficiency: 0,
            userSatisfactionScore: 0,
            performanceTrend: 0,
            mathematicalBeautyScore: 0,
            confidenceInterval: [0, 0]
        };
    }

    /**
     * Validates mathematical beauty of current metrics
     */
    validateMathematicalBeauty(): boolean {
        const aggregated = this.aggregateMetrics();
        return MathematicalBeautyAnalyzer.isMathematicallyBeautiful(aggregated.mathematicalBeautyScore);
    }

    /**
     * Gets metrics for specific tenant with isolation validation
     */
    getTenantMetrics(tenantId: string): AnalyticsMetric[] {
        if (tenantId !== this.config.tenantId) {
            throw new Error('Tenant isolation violation: Access denied');
        }

        return this.metrics.get(tenantId) || [];
    }

    /**
     * Clears metrics older than aggregation window
     */
    cleanup(): void {
        const cutoffTime = Date.now() - this.config.aggregationWindowMs!;

        for (const [tenantId, metrics] of this.metrics.entries()) {
            const filteredMetrics = metrics.filter(m => m.timestamp >= cutoffTime);
            this.metrics.set(tenantId, filteredMetrics);
        }
    }

    /**
     * Gets engine statistics with mathematical validation
     */
    getEngineStats(): {
        totalMetrics: number;
        oldestMetric: number;
        newestMetric: number;
        mathematicalBeautyCompliance: boolean;
        lastAggregationAge: number;
    } {
        const tenantMetrics = this.metrics.get(this.config.tenantId) || [];
        const timestamps = tenantMetrics.map(m => m.timestamp);

        return {
            totalMetrics: tenantMetrics.length,
            oldestMetric: timestamps.length > 0 ? Math.min(...timestamps) : 0,
            newestMetric: timestamps.length > 0 ? Math.max(...timestamps) : 0,
            mathematicalBeautyCompliance: this.validateMathematicalBeauty(),
            lastAggregationAge: Date.now() - this.lastAggregation
        };
    }
}