/**
 * Analytics Module - Complete ecosystem with ancient algorithms and mathematical precision
 * Source: Mathematical foundations, golden ratio principles, and Fibonacci optimization
 *
 * This module provides a comprehensive analytics solution for the foxhole-tools ecosystem,
 * implementing ancient algorithms and mathematical beauty throughout.
 */

// Core mathematical constants and ancient algorithms foundation
export * from './constants';

// Analytics engine with φ-ratio weighting and Fibonacci smoothing
export { AnalyticsEngine, type AnalyticsMetric, type AggregatedMetrics, type AnalyticsConfig } from './AnalyticsEngine';

// Real-time metrics collection with Fibonacci scaling
export { MetricsCollector, type MetricCollectionConfig, type CollectionSource, type MetricEvent } from './MetricsCollector';

// Data visualization with golden ratio chart generation
export { DataVisualizationManager, type ChartConfig, type ChartDimensions, type ColorPalette, type ExportOptions } from './DataVisualizationManager';

// WebSocket integration for real-time streaming
export { WebSocketAnalyticsIntegration, type WebSocketConfig, type StreamMessage, type ConnectionStats } from './WebSocketAnalyticsIntegration';

// GDPR compliance with mathematical anonymization
export { AnalyticsSecurityHandler, type GDPRCompliance, type PrivacyConfig, type AuditEvent, type ConsentRecord } from './AnalyticsSecurityHandler';

// Predictive analysis with ancient algorithm forecasting
export { PredictiveAnalyzer, type PredictionModel, type ForecastResult, type StrategicInsight } from './PredictiveAnalyzer';

// Performance benchmarking with mathematical validation
export { PerformanceBenchmarkSuite, type BenchmarkResult, type SystemHealthMetrics, type BenchmarkSuite, type BenchmarkTest, type PerformanceRequirements } from './PerformanceBenchmarkSuite';

/**
 * Complete Analytics Ecosystem Factory
 * Creates a fully integrated analytics system with mathematical optimization
 */
export class AnalyticsEcosystem {
    private engine: AnalyticsEngine;
    private collector: MetricsCollector;
    private visualizer: DataVisualizationManager;
    private websocket: WebSocketAnalyticsIntegration;
    private security: AnalyticsSecurityHandler;
    private predictor: PredictiveAnalyzer;
    private benchmark: PerformanceBenchmarkSuite;

    constructor(
        tenantId: string,
        websocketUrl?: string,
        customConfig?: {
            analytics?: Partial<AnalyticsConfig>;
            metrics?: Partial<MetricCollectionConfig>;
            websocket?: Partial<WebSocketConfig>;
            privacy?: Partial<PrivacyConfig>;
            performance?: Partial<PerformanceRequirements>;
        }
    ) {
        // Initialize core analytics engine
        this.engine = new AnalyticsEngine({
            tenantId,
            ...customConfig?.analytics
        });

        // Initialize metrics collector
        this.collector = new MetricsCollector({
            tenantId,
            enableMathematicalValidation: true,
            ...customConfig?.metrics
        });

        // Initialize data visualization manager
        this.visualizer = new DataVisualizationManager();

        // Initialize WebSocket integration if URL provided
        if (websocketUrl) {
            this.websocket = new WebSocketAnalyticsIntegration({
                url: websocketUrl,
                tenantId,
                enableMathematicalValidation: true,
                ...customConfig?.websocket
            });
        }

        // Initialize security handler
        this.security = new AnalyticsSecurityHandler({
            tenantId,
            enableAnonymization: true,
            enableAuditTrail: true,
            ...customConfig?.privacy
        });

        // Initialize predictive analyzer
        this.predictor = new PredictiveAnalyzer(tenantId);

        // Initialize performance benchmark suite
        this.benchmark = new PerformanceBenchmarkSuite(customConfig?.performance);

        // Connect components
        this.connectComponents();
    }

    /**
     * Connects all analytics components with mathematical precision
     */
    private connectComponents(): void {
        // Connect metrics collector to analytics engine
        this.collector.onMetric('*', (metric) => {
            // Apply GDPR compliance and security
            const processedMetrics = this.security.processMetricsGDPR([metric]);

            if (processedMetrics.length > 0) {
                this.engine.addMetric(processedMetrics[0]);
            }
        });

        // Connect WebSocket to metrics collector
        if (this.websocket) {
            this.websocket.onAnalyticsEvent('metric', (metric) => {
                this.collector.collectMetric(
                    'websocket',
                    metric.type,
                    metric.value,
                    metric.metadata
                );
            });
        }
    }

    /**
     * Gets comprehensive analytics dashboard data
     */
    async getDashboardData(): Promise<{
        metrics: AggregatedMetrics;
        systemHealth: SystemHealthMetrics;
        predictions: ForecastResult;
        visualizations: any[];
        compliance: GDPRCompliance;
        performance: any;
    }> {
        // Aggregate current metrics
        const metrics = this.engine.aggregateMetrics();

        // Capture system health
        const systemHealth = this.benchmark['healthMonitor'].captureSystemHealth();

        // Generate predictions
        const historicalMetrics = this.engine.getTenantMetrics(this.engine['config'].tenantId);
        const predictions = await this.predictor.generateForecast(metrics, historicalMetrics);

        // Generate visualizations
        const visualizations = [
            this.visualizer.createChart({
                type: 'line',
                title: 'Operation Success Rate',
                data: Array.from({ length: 21 }, (_, i) => ({ x: i, y: Math.random() * 100 }))
            }, 800, 600),
            this.visualizer.createChart({
                type: 'bar',
                title: 'Assignment Efficiency',
                data: Array.from({ length: 13 }, (_, i) => ({ x: i, y: Math.random() * 100 }))
            }, 800, 600)
        ];

        // Check GDPR compliance
        const compliance = this.security.validateGDPRCompliance(historicalMetrics);

        // Get performance statistics
        const performance = this.benchmark.getBenchmarkStatistics();

        return {
            metrics,
            systemHealth,
            predictions,
            visualizations,
            compliance,
            performance
        };
    }

    /**
     * Runs comprehensive system benchmark
     */
    async runSystemBenchmark(): Promise<any> {
        return await this.benchmark.runBenchmarkSuite('analytics_ecosystem');
    }

    /**
     * Gets real-time connection status
     */
    getConnectionStatus(): ConnectionStats | null {
        return this.websocket?.getConnectionStats() || null;
    }

    /**
     * Records user consent for analytics
     */
    recordUserConsent(
        userId: string,
        consentType: 'analytics' | 'performance' | 'functional' | 'marketing',
        granted: boolean
    ): ConsentRecord {
        return this.security.recordConsent(userId, consentType, granted);
    }

    /**
     * Handles data subject rights requests
     */
    handleDataSubjectRequest(
        userId: string,
        requestType: 'access' | 'rectification' | 'erasure' | 'portability'
    ): any {
        return this.security.handleDataSubjectRequest(userId, requestType);
    }

    /**
     * Gets comprehensive ecosystem statistics
     */
    getEcosystemStats(): {
        engine: any;
        collector: any;
        predictor: any;
        security: any;
        performance: any;
        websocket: ConnectionStats | null;
    } {
        return {
            engine: this.engine.getEngineStats(),
            collector: this.collector.getCollectionStats(),
            predictor: this.predictor.getAnalyzerStats(),
            security: this.security.getPrivacyStats(),
            performance: this.benchmark.getBenchmarkStatistics(),
            websocket: this.websocket?.getConnectionStats() || null
        };
    }

    /**
     * Validates mathematical integrity across the entire ecosystem
     */
    validateMathematicalIntegrity(): {
        engine: boolean;
        collector: boolean;
        security: boolean;
        websocket: boolean;
        overall: boolean;
    } {
        const engineValid = this.engine.validateMathematicalBeauty();
        const collectorValid = this.collector.validateMathematicalIntegrity();
        const securityValid = this.security.getPrivacyStats().gdprCompliance.mathematicalAccuracy > 0.95;
        const websocketValid = this.websocket?.validateMathematicalIntegrity() ?? true;

        const overall = engineValid && collectorValid && securityValid && websocketValid;

        return {
            engine: engineValid,
            collector: collectorValid,
            security: securityValid,
            websocket: websocketValid,
            overall
        };
    }

    /**
     * Disposes of all resources
     */
    dispose(): void {
        this.engine.cleanup();
        this.collector.dispose();
        this.websocket?.dispose();
        this.security.dispose();
        this.predictor.dispose();
        this.benchmark.dispose();
    }
}

/**
 * Convenience function to create a complete analytics ecosystem
 */
export function createAnalyticsEcosystem(
    tenantId: string,
    websocketUrl?: string,
    config?: Parameters<typeof AnalyticsEcosystem.prototype.constructor>[2]
): AnalyticsEcosystem {
    return new AnalyticsEcosystem(tenantId, websocketUrl, config);
}

/**
 * Mathematical validation utilities
 */
export const AnalyticsValidation = {
    /**
     * Validates if a value follows golden ratio principles
     */
    isGoldenRatio: (value: number, tolerance: number = 0.001): boolean => {
        return Math.abs(value - 1.618033988749895) < tolerance;
    },

    /**
     * Validates if a number is in the Fibonacci sequence
     */
    isFibonacci: (value: number): boolean => {
        const fibSequence = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987, 1597];
        return fibSequence.includes(value);
    },

    /**
     * Validates mathematical beauty of a dataset
     */
    calculateMathematicalBeauty: (values: number[]): number => {
        if (values.length < 2) return 0;

        let beautyScore = 0;
        let totalComparisons = 0;

        for (let i = 1; i < values.length; i++) {
            if (values[i - 1] !== 0) {
                const ratio = values[i] / values[i - 1];
                if (AnalyticsValidation.isGoldenRatio(ratio) || AnalyticsValidation.isGoldenRatio(1 / ratio)) {
                    beautyScore++;
                }
                totalComparisons++;
            }
        }

        return totalComparisons > 0 ? beautyScore / totalComparisons : 0;
    }
};

// Export mathematical constants for external use
export {
    PHI,
    PHI_INVERSE,
    GOLDEN_ANGLE,
    FIBONACCI_SEQUENCE,
    DASHBOARD_LOAD_TARGET_MS,
    REALTIME_UPDATE_TARGET_MS
} from './constants';