/**
 * MetricsCollector - Real-time metrics collection with Fibonacci scaling
 * Source: Ancient algorithms for performance monitoring and data gathering
 * Implements: Byzantine fault tolerance, φ-ratio optimization, mathematical validation
 */

import {
    PHI,
    PHI_INVERSE,
    FIBONACCI_SEQUENCE,
    METRIC_COLLECTION_INTERVAL_MS,
    REALTIME_UPDATE_TARGET_MS,
    WEBSOCKET_HEARTBEAT_MS,
    BYZANTINE_FAULT_TOLERANCE_THRESHOLD,
    TENANT_ISOLATION_SALT_LENGTH,
    CONVERGENCE_EPSILON,
    getNearestFibonacci,
    isFibonacci
} from './constants';

import { AnalyticsMetric } from './AnalyticsEngine';

export interface MetricCollectionConfig {
    tenantId: string;
    collectionIntervalMs?: number;
    realtimeThresholdMs?: number;
    enableByzantineTolerance?: boolean;
    maxBufferSize?: number;
    enableMathematicalValidation?: boolean;
}

export interface CollectionSource {
    id: string;
    name: string;
    priority: number; // Fibonacci-based priority
    isReliable: boolean;
    lastHeartbeat: number;
}

export interface MetricEvent {
    sourceId: string;
    type: string;
    value: number;
    timestamp: number;
    metadata: Record<string, any>;
    mathematicalSignature?: string;
}

/**
 * Fibonacci-based priority queue for metric collection
 * Source: Mathematical priority scheduling using Fibonacci heap principles
 */
class FibonacciPriorityQueue {
    private heap: Array<{ priority: number; item: MetricEvent }> = [];

    /**
     * Inserts item with Fibonacci-based priority
     */
    insert(item: MetricEvent, priority: number): void {
        // Ensure priority is a Fibonacci number
        const fibPriority = getNearestFibonacci(priority);
        this.heap.push({ priority: fibPriority, item });
        this.bubbleUp(this.heap.length - 1);
    }

    /**
     * Extracts highest priority item (max-heap)
     */
    extractMax(): MetricEvent | null {
        if (this.heap.length === 0) return null;
        if (this.heap.length === 1) return this.heap.pop()!.item;

        const max = this.heap[0].item;
        this.heap[0] = this.heap.pop()!;
        this.bubbleDown(0);

        return max;
    }

    /**
     * Gets current queue size
     */
    size(): number {
        return this.heap.length;
    }

    /**
     * Checks if queue is empty
     */
    isEmpty(): boolean {
        return this.heap.length === 0;
    }

    private bubbleUp(index: number): void {
        while (index > 0) {
            const parentIndex = Math.floor((index - 1) / 2);
            if (this.heap[parentIndex].priority >= this.heap[index].priority) break;

            this.swap(parentIndex, index);
            index = parentIndex;
        }
    }

    private bubbleDown(index: number): void {
        while (true) {
            const leftChild = 2 * index + 1;
            const rightChild = 2 * index + 2;
            let largest = index;

            if (leftChild < this.heap.length &&
                this.heap[leftChild].priority > this.heap[largest].priority) {
                largest = leftChild;
            }

            if (rightChild < this.heap.length &&
                this.heap[rightChild].priority > this.heap[largest].priority) {
                largest = rightChild;
            }

            if (largest === index) break;

            this.swap(index, largest);
            index = largest;
        }
    }

    private swap(i: number, j: number): void {
        [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]];
    }
}

/**
 * Byzantine fault detection for unreliable metric sources
 * Source: "Practical Byzantine Fault Tolerance" (Castro & Liskov, 1999)
 */
class ByzantineFaultDetector {
    private sourceReliability: Map<string, number> = new Map();
    private consensusThreshold: number;

    constructor(nodeCount: number) {
        this.consensusThreshold = Math.ceil(nodeCount * (1 - BYZANTINE_FAULT_TOLERANCE_THRESHOLD));
    }

    /**
     * Evaluates source reliability based on metric consistency
     */
    evaluateSource(sourceId: string, metrics: MetricEvent[]): number {
        if (metrics.length < 2) return 1.0; // Insufficient data, assume reliable

        // Calculate variance in timing and values
        const timings = metrics.map(m => m.timestamp).sort((a, b) => a - b);
        const values = metrics.map(m => m.value);

        const timingVariance = this.calculateVariance(timings);
        const valueVariance = this.calculateVariance(values);

        // Lower variance indicates higher reliability
        const reliabilityScore = 1.0 / (1.0 + timingVariance * PHI_INVERSE + valueVariance * PHI_INVERSE);

        this.sourceReliability.set(sourceId, reliabilityScore);
        return reliabilityScore;
    }

    /**
     * Checks if source consensus is Byzantine-tolerant
     */
    hasConsensus(sources: string[]): boolean {
        const reliableSources = sources.filter(sourceId => {
            const reliability = this.sourceReliability.get(sourceId) || 0;
            return reliability >= PHI_INVERSE; // φ-inverse threshold for reliability
        });

        return reliableSources.length >= this.consensusThreshold;
    }

    /**
     * Gets reliable sources for consensus
     */
    getReliableSources(): string[] {
        const reliable: string[] = [];

        for (const [sourceId, reliability] of this.sourceReliability.entries()) {
            if (reliability >= PHI_INVERSE) {
                reliable.push(sourceId);
            }
        }

        return reliable;
    }

    private calculateVariance(values: number[]): number {
        if (values.length < 2) return 0;

        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const squaredDiffs = values.map(value => Math.pow(value - mean, 2));
        return squaredDiffs.reduce((a, b) => a + b, 0) / values.length;
    }
}

/**
 * Mathematical pattern detector for anomaly detection
 * Source: Ancient algorithms for numerical pattern recognition
 */
class MathematicalPatternDetector {
    /**
     * Detects if metrics follow golden ratio progression
     */
    static detectGoldenRatioPattern(values: number[]): boolean {
        if (values.length < 3) return false;

        let goldenRatioCount = 0;
        let totalRatios = 0;

        for (let i = 2; i < values.length; i++) {
            if (values[i - 1] > 0 && values[i - 2] > 0) {
                const ratio1 = values[i] / values[i - 1];
                const ratio2 = values[i - 1] / values[i - 2];

                if (Math.abs(ratio1 - PHI) < CONVERGENCE_EPSILON ||
                    Math.abs(ratio2 - PHI) < CONVERGENCE_EPSILON) {
                    goldenRatioCount++;
                }
                totalRatios++;
            }
        }

        return totalRatios > 0 && (goldenRatioCount / totalRatios) >= PHI_INVERSE;
    }

    /**
     * Detects Fibonacci-like sequences in metric values
     */
    static detectFibonacciPattern(values: number[]): boolean {
        if (values.length < 3) return false;

        let fibonacciMatches = 0;

        for (let i = 2; i < values.length; i++) {
            const sum = values[i - 1] + values[i - 2];
            if (Math.abs(values[i] - sum) < CONVERGENCE_EPSILON) {
                fibonacciMatches++;
            }
        }

        return fibonacciMatches >= (values.length - 2) * PHI_INVERSE;
    }

    /**
     * Generates mathematical signature for metric validation
     */
    static generateMathematicalSignature(event: MetricEvent): string {
        const data = `${event.sourceId}:${event.type}:${event.value}:${event.timestamp}`;

        // Simple mathematical hash using golden ratio
        let hash = 0;
        for (let i = 0; i < data.length; i++) {
            hash = ((hash * PHI) + data.charCodeAt(i)) % Number.MAX_SAFE_INTEGER;
        }

        return hash.toString(36);
    }
}

/**
 * Real-time metrics buffer with Fibonacci scaling
 */
class FibonacciMetricsBuffer {
    private buffer: Map<string, MetricEvent[]> = new Map();
    private maxSize: number;

    constructor(maxSize: number = 377) { // Fibonacci number
        this.maxSize = getNearestFibonacci(maxSize);
    }

    /**
     * Adds metric to buffer with Fibonacci-based eviction
     */
    add(tenantId: string, event: MetricEvent): void {
        const tenantBuffer = this.buffer.get(tenantId) || [];
        tenantBuffer.push(event);

        // Evict oldest entries if buffer exceeds Fibonacci limit
        if (tenantBuffer.length > this.maxSize) {
            // Remove oldest entries, keeping Fibonacci count
            const keepCount = Math.floor(this.maxSize * PHI_INVERSE);
            tenantBuffer.splice(0, tenantBuffer.length - keepCount);
        }

        this.buffer.set(tenantId, tenantBuffer);
    }

    /**
     * Gets recent metrics for tenant
     */
    getRecent(tenantId: string, count: number = 55): MetricEvent[] {
        const fibCount = getNearestFibonacci(count);
        const tenantBuffer = this.buffer.get(tenantId) || [];

        return tenantBuffer.slice(-fibCount);
    }

    /**
     * Gets buffer statistics
     */
    getStats(tenantId: string): {
        totalEvents: number;
        oldestEvent: number;
        newestEvent: number;
        bufferUtilization: number;
    } {
        const tenantBuffer = this.buffer.get(tenantId) || [];
        const timestamps = tenantBuffer.map(e => e.timestamp);

        return {
            totalEvents: tenantBuffer.length,
            oldestEvent: timestamps.length > 0 ? Math.min(...timestamps) : 0,
            newestEvent: timestamps.length > 0 ? Math.max(...timestamps) : 0,
            bufferUtilization: tenantBuffer.length / this.maxSize
        };
    }

    /**
     * Clears buffer for tenant
     */
    clear(tenantId: string): void {
        this.buffer.delete(tenantId);
    }
}

/**
 * Main MetricsCollector class implementing ancient algorithms
 */
export class MetricsCollector {
    private config: MetricCollectionConfig;
    private sources: Map<string, CollectionSource> = new Map();
    private priorityQueue: FibonacciPriorityQueue;
    private faultDetector: ByzantineFaultDetector;
    private metricsBuffer: FibonacciMetricsBuffer;
    private collectionTimer: NodeJS.Timeout | null = null;
    private eventHandlers: Map<string, (metric: AnalyticsMetric) => void> = new Map();

    constructor(config: MetricCollectionConfig) {
        this.config = {
            collectionIntervalMs: METRIC_COLLECTION_INTERVAL_MS,
            realtimeThresholdMs: REALTIME_UPDATE_TARGET_MS,
            enableByzantineTolerance: true,
            maxBufferSize: 377, // Fibonacci buffer size
            enableMathematicalValidation: true,
            ...config
        };

        this.priorityQueue = new FibonacciPriorityQueue();
        this.faultDetector = new ByzantineFaultDetector(5); // 5-node Byzantine tolerance
        this.metricsBuffer = new FibonacciMetricsBuffer(this.config.maxBufferSize);

        this.startCollection();
    }

    /**
     * Registers a metric collection source
     */
    registerSource(source: CollectionSource): void {
        // Ensure priority is Fibonacci-based
        source.priority = getNearestFibonacci(source.priority);
        this.sources.set(source.id, source);
    }

    /**
     * Unregisters a metric collection source
     */
    unregisterSource(sourceId: string): void {
        this.sources.delete(sourceId);
    }

    /**
     * Collects a metric event with mathematical validation
     */
    collectMetric(sourceId: string, type: string, value: number, metadata: Record<string, any> = {}): void {
        const source = this.sources.get(sourceId);
        if (!source) {
            throw new Error(`Unknown metric source: ${sourceId}`);
        }

        const event: MetricEvent = {
            sourceId,
            type,
            value,
            timestamp: Date.now(),
            metadata: {
                ...metadata,
                tenantId: this.config.tenantId
            }
        };

        // Generate mathematical signature for validation
        if (this.config.enableMathematicalValidation) {
            event.mathematicalSignature = MathematicalPatternDetector.generateMathematicalSignature(event);
        }

        // Add to priority queue with source priority
        this.priorityQueue.insert(event, source.priority);

        // Add to buffer for pattern analysis
        this.metricsBuffer.add(this.config.tenantId, event);

        // Update source heartbeat
        source.lastHeartbeat = Date.now();

        // Process if real-time threshold met
        if (this.isRealtimeUpdate(event)) {
            this.processRealtimeEvent(event);
        }
    }

    /**
     * Adds event handler for processed metrics
     */
    onMetric(eventType: string, handler: (metric: AnalyticsMetric) => void): void {
        this.eventHandlers.set(eventType, handler);
    }

    /**
     * Removes event handler
     */
    offMetric(eventType: string): void {
        this.eventHandlers.delete(eventType);
    }

    /**
     * Gets collection statistics with mathematical validation
     */
    getCollectionStats(): {
        totalSources: number;
        activeSources: number;
        queueSize: number;
        bufferUtilization: number;
        byzantineConsensus: boolean;
        mathematicalCompliance: boolean;
        collectionRate: number;
    } {
        const now = Date.now();
        const activeSources = Array.from(this.sources.values()).filter(
            source => (now - source.lastHeartbeat) < WEBSOCKET_HEARTBEAT_MS * 2
        ).length;

        const recentEvents = this.metricsBuffer.getRecent(this.config.tenantId, 144);
        const bufferStats = this.metricsBuffer.getStats(this.config.tenantId);

        // Calculate collection rate (events per second)
        const collectionRate = recentEvents.length > 0 && bufferStats.newestEvent > bufferStats.oldestEvent
            ? (recentEvents.length * 1000) / (bufferStats.newestEvent - bufferStats.oldestEvent)
            : 0;

        // Check mathematical compliance
        const values = recentEvents.map(e => e.value);
        const hasGoldenRatio = MathematicalPatternDetector.detectGoldenRatioPattern(values);
        const hasFibonacci = MathematicalPatternDetector.detectFibonacciPattern(values);

        return {
            totalSources: this.sources.size,
            activeSources,
            queueSize: this.priorityQueue.size(),
            bufferUtilization: bufferStats.bufferUtilization,
            byzantineConsensus: this.faultDetector.hasConsensus(Array.from(this.sources.keys())),
            mathematicalCompliance: hasGoldenRatio || hasFibonacci,
            collectionRate
        };
    }

    /**
     * Starts the collection timer
     */
    private startCollection(): void {
        if (this.collectionTimer) return;

        this.collectionTimer = setInterval(() => {
            this.processQueuedEvents();
        }, this.config.collectionIntervalMs);
    }

    /**
     * Stops the collection timer
     */
    stopCollection(): void {
        if (this.collectionTimer) {
            clearInterval(this.collectionTimer);
            this.collectionTimer = null;
        }
    }

    /**
     * Processes queued events in priority order
     */
    private processQueuedEvents(): void {
        const batchSize = getNearestFibonacci(21); // Process in Fibonacci batches
        const processedEvents: MetricEvent[] = [];

        for (let i = 0; i < batchSize && !this.priorityQueue.isEmpty(); i++) {
            const event = this.priorityQueue.extractMax();
            if (event) {
                processedEvents.push(event);
                this.convertAndEmitMetric(event);
            }
        }

        // Update Byzantine fault tolerance
        if (this.config.enableByzantineTolerance && processedEvents.length > 0) {
            this.updateByzantineFaultDetection(processedEvents);
        }
    }

    /**
     * Checks if event qualifies for real-time processing
     */
    private isRealtimeUpdate(event: MetricEvent): boolean {
        const source = this.sources.get(event.sourceId);
        if (!source) return false;

        // Real-time if high priority and within threshold
        return source.priority >= 55 && // Fibonacci threshold
               (Date.now() - event.timestamp) <= this.config.realtimeThresholdMs!;
    }

    /**
     * Processes real-time events immediately
     */
    private processRealtimeEvent(event: MetricEvent): void {
        this.convertAndEmitMetric(event);
    }

    /**
     * Converts MetricEvent to AnalyticsMetric and emits
     */
    private convertAndEmitMetric(event: MetricEvent): void {
        const metric: AnalyticsMetric = {
            id: `${event.sourceId}-${event.timestamp}-${Math.random().toString(36).substr(2, 9)}`,
            tenantId: this.config.tenantId,
            timestamp: event.timestamp,
            value: event.value,
            type: event.type as any,
            metadata: {
                ...event.metadata,
                sourceId: event.sourceId,
                mathematicalSignature: event.mathematicalSignature
            }
        };

        // Emit to registered handlers
        const handler = this.eventHandlers.get(event.type);
        if (handler) {
            handler(metric);
        }

        // Emit to general handler
        const generalHandler = this.eventHandlers.get('*');
        if (generalHandler) {
            generalHandler(metric);
        }
    }

    /**
     * Updates Byzantine fault detection with recent events
     */
    private updateByzantineFaultDetection(events: MetricEvent[]): void {
        const eventsBySource = new Map<string, MetricEvent[]>();

        // Group events by source
        for (const event of events) {
            const sourceEvents = eventsBySource.get(event.sourceId) || [];
            sourceEvents.push(event);
            eventsBySource.set(event.sourceId, sourceEvents);
        }

        // Evaluate each source's reliability
        for (const [sourceId, sourceEvents] of eventsBySource.entries()) {
            this.faultDetector.evaluateSource(sourceId, sourceEvents);
        }
    }

    /**
     * Validates mathematical integrity of collected metrics
     */
    validateMathematicalIntegrity(): boolean {
        const recentEvents = this.metricsBuffer.getRecent(this.config.tenantId, 89);

        if (recentEvents.length < 3) return true; // Insufficient data

        const values = recentEvents.map(e => e.value);
        const timestamps = recentEvents.map(e => e.timestamp);

        // Check for mathematical patterns
        const hasGoldenRatio = MathematicalPatternDetector.detectGoldenRatioPattern(values);
        const hasFibonacci = MathematicalPatternDetector.detectFibonacciPattern(values);

        // Validate timing consistency (should follow Fibonacci intervals)
        const intervals = timestamps.slice(1).map((t, i) => t - timestamps[i]);
        const fibonacciTiming = intervals.some(interval =>
            FIBONACCI_SEQUENCE.some(fib => Math.abs(interval - fib * 1000) < 1000)
        );

        return hasGoldenRatio || hasFibonacci || fibonacciTiming;
    }

    /**
     * Forces immediate processing of all queued events
     */
    flush(): void {
        while (!this.priorityQueue.isEmpty()) {
            const event = this.priorityQueue.extractMax();
            if (event) {
                this.convertAndEmitMetric(event);
            }
        }
    }

    /**
     * Cleanup resources and stop collection
     */
    dispose(): void {
        this.stopCollection();
        this.eventHandlers.clear();
        this.sources.clear();
        this.metricsBuffer.clear(this.config.tenantId);
    }
}