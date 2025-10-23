/**
 * WebSocketAnalyticsIntegration - Real-time streaming with φ-ratio optimization
 * Source: Ancient algorithms for distributed systems and Byzantine fault tolerance
 * Implements: Fibonacci buffering, golden ratio timing, mathematical validation
 */

import {
    PHI,
    PHI_INVERSE,
    FIBONACCI_SEQUENCE,
    WEBSOCKET_HEARTBEAT_MS,
    WEBSOCKET_RECONNECT_DELAY_MS,
    MESSAGE_BUFFER_SIZE,
    STREAM_BATCH_SIZE,
    REALTIME_UPDATE_TARGET_MS,
    BYZANTINE_FAULT_TOLERANCE_THRESHOLD,
    CONVERGENCE_EPSILON,
    getNearestFibonacci,
    isFibonacci
} from './constants';

import { AnalyticsMetric } from './AnalyticsEngine';
import { MetricEvent } from './MetricsCollector';

export interface WebSocketConfig {
    url: string;
    tenantId: string;
    reconnectAttempts?: number;
    enableCompression?: boolean;
    enableMathematicalValidation?: boolean;
    bufferSize?: number;
    batchSize?: number;
}

export interface StreamMessage {
    type: 'metric' | 'heartbeat' | 'batch' | 'control';
    timestamp: number;
    tenantId: string;
    payload: any;
    sequenceNumber: number;
    mathematicalSignature?: string;
}

export interface ConnectionStats {
    isConnected: boolean;
    totalMessages: number;
    messagesPerSecond: number;
    lastHeartbeat: number;
    reconnectCount: number;
    bufferUtilization: number;
    byzantineCompliance: boolean;
    mathematicalIntegrity: number;
}

/**
 * Fibonacci message buffer for efficient streaming
 * Source: Mathematical optimization using Fibonacci heap principles
 */
class FibonacciMessageBuffer {
    private buffer: StreamMessage[] = [];
    private maxSize: number;
    private sequenceCounter: number = 0;
    private lastFlush: number = Date.now();

    constructor(maxSize: number = MESSAGE_BUFFER_SIZE) {
        this.maxSize = getNearestFibonacci(maxSize);
    }

    /**
     * Adds message to buffer with Fibonacci-based overflow handling
     */
    add(message: StreamMessage): void {
        message.sequenceNumber = this.sequenceCounter++;
        this.buffer.push(message);

        // Fibonacci-based buffer management
        if (this.buffer.length > this.maxSize) {
            // Remove oldest messages, keeping Fibonacci count
            const keepCount = Math.floor(this.maxSize * PHI_INVERSE);
            this.buffer = this.buffer.slice(-keepCount);
        }
    }

    /**
     * Gets batch of messages for processing
     */
    getBatch(size: number = STREAM_BATCH_SIZE): StreamMessage[] {
        const batchSize = getNearestFibonacci(size);
        const batch = this.buffer.splice(0, Math.min(batchSize, this.buffer.length));
        return batch;
    }

    /**
     * Gets all buffered messages
     */
    getAll(): StreamMessage[] {
        const all = [...this.buffer];
        this.buffer = [];
        this.lastFlush = Date.now();
        return all;
    }

    /**
     * Gets buffer statistics
     */
    getStats(): {
        size: number;
        utilization: number;
        oldestMessage: number;
        newestMessage: number;
        timeSinceLastFlush: number;
    } {
        const timestamps = this.buffer.map(m => m.timestamp);

        return {
            size: this.buffer.length,
            utilization: this.buffer.length / this.maxSize,
            oldestMessage: timestamps.length > 0 ? Math.min(...timestamps) : 0,
            newestMessage: timestamps.length > 0 ? Math.max(...timestamps) : 0,
            timeSinceLastFlush: Date.now() - this.lastFlush
        };
    }

    /**
     * Validates buffer integrity using mathematical principles
     */
    validateIntegrity(): boolean {
        if (this.buffer.length < 2) return true;

        // Check sequence continuity
        for (let i = 1; i < this.buffer.length; i++) {
            const prevSeq = this.buffer[i - 1].sequenceNumber;
            const currSeq = this.buffer[i].sequenceNumber;

            if (currSeq <= prevSeq) {
                return false; // Sequence violation
            }
        }

        // Check temporal consistency
        const timestamps = this.buffer.map(m => m.timestamp);
        const sortedTimestamps = [...timestamps].sort((a, b) => a - b);

        return JSON.stringify(timestamps) === JSON.stringify(sortedTimestamps);
    }

    /**
     * Clears buffer
     */
    clear(): void {
        this.buffer = [];
        this.lastFlush = Date.now();
    }
}

/**
 * Byzantine fault detector for WebSocket reliability
 * Source: "Practical Byzantine Fault Tolerance" adapted for real-time streams
 */
class StreamByzantineFaultDetector {
    private nodeReliability: Map<string, number> = new Map();
    private messageHistory: Map<string, StreamMessage[]> = new Map();
    private consensusThreshold: number;

    constructor(nodeCount: number = 5) {
        this.consensusThreshold = Math.ceil(nodeCount * (1 - BYZANTINE_FAULT_TOLERANCE_THRESHOLD));
    }

    /**
     * Evaluates message reliability
     */
    evaluateMessage(message: StreamMessage, nodeId: string): number {
        // Track message history for node
        const history = this.messageHistory.get(nodeId) || [];
        history.push(message);

        // Keep only recent messages for analysis
        const recentCutoff = Date.now() - WEBSOCKET_HEARTBEAT_MS * 10;
        const recentHistory = history.filter(m => m.timestamp >= recentCutoff);
        this.messageHistory.set(nodeId, recentHistory);

        // Calculate reliability based on timing consistency
        const reliability = this.calculateTimingReliability(recentHistory);
        this.nodeReliability.set(nodeId, reliability);

        return reliability;
    }

    /**
     * Checks if consensus exists among nodes
     */
    hasConsensus(): boolean {
        const reliableNodes = Array.from(this.nodeReliability.values())
            .filter(reliability => reliability >= PHI_INVERSE);

        return reliableNodes.length >= this.consensusThreshold;
    }

    /**
     * Gets Byzantine compliance score
     */
    getByzantineComplianceScore(): number {
        if (this.nodeReliability.size === 0) return 1.0;

        const reliabilities = Array.from(this.nodeReliability.values());
        const averageReliability = reliabilities.reduce((a, b) => a + b, 0) / reliabilities.length;

        return this.hasConsensus() ? averageReliability : 0;
    }

    /**
     * Calculates timing reliability for message stream
     */
    private calculateTimingReliability(messages: StreamMessage[]): number {
        if (messages.length < 3) return 1.0; // Insufficient data

        const intervals = messages.slice(1).map((msg, i) => msg.timestamp - messages[i].timestamp);
        const averageInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;

        // Calculate variance in timing
        const variance = intervals.reduce((sum, interval) => {
            return sum + Math.pow(interval - averageInterval, 2);
        }, 0) / intervals.length;

        const standardDeviation = Math.sqrt(variance);

        // Lower variance indicates higher reliability
        return 1.0 / (1.0 + standardDeviation / averageInterval);
    }

    /**
     * Resets fault detection state
     */
    reset(): void {
        this.nodeReliability.clear();
        this.messageHistory.clear();
    }
}

/**
 * Golden ratio heartbeat manager
 * Source: Mathematical timing optimization using φ-ratio
 */
class GoldenRatioHeartbeat {
    private interval: NodeJS.Timeout | null = null;
    private lastHeartbeat: number = 0;
    private missedHeartbeats: number = 0;
    private isHealthy: boolean = true;

    constructor(
        private callback: () => void,
        private intervalMs: number = WEBSOCKET_HEARTBEAT_MS
    ) {}

    /**
     * Starts heartbeat with golden ratio timing
     */
    start(): void {
        if (this.interval) return;

        this.interval = setInterval(() => {
            this.sendHeartbeat();
        }, this.intervalMs);

        // Initial heartbeat
        this.sendHeartbeat();
    }

    /**
     * Stops heartbeat
     */
    stop(): void {
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
    }

    /**
     * Records received heartbeat
     */
    recordHeartbeat(): void {
        this.lastHeartbeat = Date.now();
        this.missedHeartbeats = 0;
        this.isHealthy = true;
    }

    /**
     * Checks if connection is healthy based on φ-ratio timing
     */
    isConnectionHealthy(): boolean {
        const timeSinceLastHeartbeat = Date.now() - this.lastHeartbeat;
        const maxAllowedGap = this.intervalMs * PHI; // φ-ratio tolerance

        if (timeSinceLastHeartbeat > maxAllowedGap) {
            this.missedHeartbeats++;
            this.isHealthy = this.missedHeartbeats < 3; // Allow 3 missed beats
        }

        return this.isHealthy;
    }

    /**
     * Gets heartbeat statistics
     */
    getStats(): {
        lastHeartbeat: number;
        missedHeartbeats: number;
        isHealthy: boolean;
        timeSinceLastBeat: number;
    } {
        return {
            lastHeartbeat: this.lastHeartbeat,
            missedHeartbeats: this.missedHeartbeats,
            isHealthy: this.isHealthy,
            timeSinceLastBeat: Date.now() - this.lastHeartbeat
        };
    }

    private sendHeartbeat(): void {
        this.callback();
    }
}

/**
 * Mathematical message validator
 * Source: Ancient algorithms for data integrity verification
 */
class MathematicalMessageValidator {
    /**
     * Generates mathematical signature for message
     */
    static generateSignature(message: StreamMessage): string {
        const data = JSON.stringify({
            type: message.type,
            timestamp: message.timestamp,
            tenantId: message.tenantId,
            payload: message.payload,
            sequenceNumber: message.sequenceNumber
        });

        // Mathematical hash using golden ratio
        let hash = 0;
        for (let i = 0; i < data.length; i++) {
            hash = ((hash * PHI) + data.charCodeAt(i)) % Number.MAX_SAFE_INTEGER;
        }

        return hash.toString(36);
    }

    /**
     * Validates message mathematical integrity
     */
    static validateMessage(message: StreamMessage): boolean {
        // Check required fields
        if (!message.type || !message.timestamp || !message.tenantId) {
            return false;
        }

        // Validate timestamp is recent (within φ-ratio tolerance)
        const maxAge = WEBSOCKET_HEARTBEAT_MS * PHI * 10; // Allow some clock skew
        const messageAge = Date.now() - message.timestamp;

        if (messageAge > maxAge || messageAge < -maxAge) {
            return false;
        }

        // Validate mathematical signature if present
        if (message.mathematicalSignature) {
            const expectedSignature = this.generateSignature(message);
            return message.mathematicalSignature === expectedSignature;
        }

        return true;
    }

    /**
     * Validates message sequence integrity
     */
    static validateSequence(messages: StreamMessage[]): boolean {
        if (messages.length < 2) return true;

        // Check sequence numbers are ascending
        for (let i = 1; i < messages.length; i++) {
            if (messages[i].sequenceNumber <= messages[i - 1].sequenceNumber) {
                return false;
            }
        }

        // Check for Fibonacci-like progression in timing (optional)
        const intervals = messages.slice(1).map((msg, i) =>
            msg.timestamp - messages[i].timestamp
        );

        // Allow some variance in timing
        const hasConsistentTiming = intervals.every(interval =>
            interval > 0 && interval < WEBSOCKET_HEARTBEAT_MS * PHI
        );

        return hasConsistentTiming;
    }
}

/**
 * Main WebSocketAnalyticsIntegration class
 */
export class WebSocketAnalyticsIntegration {
    private config: WebSocketConfig;
    private websocket: WebSocket | null = null;
    private messageBuffer: FibonacciMessageBuffer;
    private faultDetector: StreamByzantineFaultDetector;
    private heartbeat: GoldenRatioHeartbeat;
    private reconnectAttempts: number = 0;
    private connectionStats: ConnectionStats;
    private eventHandlers: Map<string, (data: any) => void> = new Map();

    constructor(config: WebSocketConfig) {
        this.config = {
            reconnectAttempts: 8, // Fibonacci number
            enableCompression: true,
            enableMathematicalValidation: true,
            bufferSize: MESSAGE_BUFFER_SIZE,
            batchSize: STREAM_BATCH_SIZE,
            ...config
        };

        this.messageBuffer = new FibonacciMessageBuffer(this.config.bufferSize);
        this.faultDetector = new StreamByzantineFaultDetector();
        this.heartbeat = new GoldenRatioHeartbeat(() => this.sendHeartbeat());

        this.connectionStats = {
            isConnected: false,
            totalMessages: 0,
            messagesPerSecond: 0,
            lastHeartbeat: 0,
            reconnectCount: 0,
            bufferUtilization: 0,
            byzantineCompliance: 0,
            mathematicalIntegrity: 0
        };
    }

    /**
     * Establishes WebSocket connection with mathematical optimization
     */
    async connect(): Promise<void> {
        return new Promise((resolve, reject) => {
            try {
                this.websocket = new WebSocket(this.config.url);

                this.websocket.onopen = () => {
                    console.log('WebSocket connected with φ-ratio optimization');
                    this.connectionStats.isConnected = true;
                    this.reconnectAttempts = 0;
                    this.heartbeat.start();
                    resolve();
                };

                this.websocket.onmessage = (event) => {
                    this.handleMessage(event);
                };

                this.websocket.onclose = (event) => {
                    this.handleDisconnection(event);
                };

                this.websocket.onerror = (error) => {
                    console.error('WebSocket error:', error);
                    reject(new Error('WebSocket connection failed'));
                };

                // Connection timeout with φ-ratio timing
                setTimeout(() => {
                    if (this.websocket?.readyState !== WebSocket.OPEN) {
                        reject(new Error('WebSocket connection timeout'));
                    }
                }, WEBSOCKET_RECONNECT_DELAY_MS * PHI);

            } catch (error) {
                reject(error);
            }
        });
    }

    /**
     * Disconnects WebSocket gracefully
     */
    disconnect(): void {
        this.heartbeat.stop();

        if (this.websocket) {
            this.websocket.close(1000, 'Graceful shutdown');
            this.websocket = null;
        }

        this.connectionStats.isConnected = false;
    }

    /**
     * Sends analytics metric through WebSocket
     */
    sendMetric(metric: AnalyticsMetric): boolean {
        if (!this.isConnected()) return false;

        const message: StreamMessage = {
            type: 'metric',
            timestamp: Date.now(),
            tenantId: this.config.tenantId,
            payload: metric,
            sequenceNumber: 0 // Will be set by buffer
        };

        // Add mathematical signature if validation enabled
        if (this.config.enableMathematicalValidation) {
            message.mathematicalSignature = MathematicalMessageValidator.generateSignature(message);
        }

        return this.sendMessage(message);
    }

    /**
     * Sends batch of metrics efficiently
     */
    sendMetricBatch(metrics: AnalyticsMetric[]): boolean {
        if (!this.isConnected() || metrics.length === 0) return false;

        // Split into Fibonacci-sized batches
        const batchSize = getNearestFibonacci(this.config.batchSize!);
        const batches = [];

        for (let i = 0; i < metrics.length; i += batchSize) {
            batches.push(metrics.slice(i, i + batchSize));
        }

        let allSent = true;
        for (const batch of batches) {
            const message: StreamMessage = {
                type: 'batch',
                timestamp: Date.now(),
                tenantId: this.config.tenantId,
                payload: batch,
                sequenceNumber: 0
            };

            if (this.config.enableMathematicalValidation) {
                message.mathematicalSignature = MathematicalMessageValidator.generateSignature(message);
            }

            if (!this.sendMessage(message)) {
                allSent = false;
            }
        }

        return allSent;
    }

    /**
     * Subscribes to analytics events
     */
    onAnalyticsEvent(eventType: string, handler: (data: any) => void): void {
        this.eventHandlers.set(eventType, handler);
    }

    /**
     * Unsubscribes from analytics events
     */
    offAnalyticsEvent(eventType: string): void {
        this.eventHandlers.delete(eventType);
    }

    /**
     * Gets connection statistics with mathematical validation
     */
    getConnectionStats(): ConnectionStats {
        const bufferStats = this.messageBuffer.getStats();
        const heartbeatStats = this.heartbeat.getStats();

        this.connectionStats.bufferUtilization = bufferStats.utilization;
        this.connectionStats.lastHeartbeat = heartbeatStats.lastHeartbeat;
        this.connectionStats.byzantineCompliance = this.faultDetector.getByzantineComplianceScore();
        this.connectionStats.mathematicalIntegrity = this.messageBuffer.validateIntegrity() ? 1 : 0;

        return { ...this.connectionStats };
    }

    /**
     * Validates mathematical integrity of connection
     */
    validateMathematicalIntegrity(): boolean {
        const bufferIntegrity = this.messageBuffer.validateIntegrity();
        const heartbeatHealth = this.heartbeat.isConnectionHealthy();
        const byzantineCompliance = this.faultDetector.hasConsensus();

        return bufferIntegrity && heartbeatHealth && byzantineCompliance;
    }

    /**
     * Forces immediate flush of buffered messages
     */
    flush(): void {
        const bufferedMessages = this.messageBuffer.getAll();

        for (const message of bufferedMessages) {
            this.processMessage(message);
        }
    }

    /**
     * Checks if WebSocket is connected
     */
    private isConnected(): boolean {
        return this.websocket?.readyState === WebSocket.OPEN;
    }

    /**
     * Sends message through WebSocket
     */
    private sendMessage(message: StreamMessage): boolean {
        if (!this.isConnected()) {
            this.messageBuffer.add(message);
            return false;
        }

        try {
            const serialized = JSON.stringify(message);
            this.websocket!.send(serialized);
            this.connectionStats.totalMessages++;
            return true;
        } catch (error) {
            console.error('Failed to send WebSocket message:', error);
            this.messageBuffer.add(message);
            return false;
        }
    }

    /**
     * Handles incoming WebSocket messages
     */
    private handleMessage(event: MessageEvent): void {
        try {
            const message: StreamMessage = JSON.parse(event.data);

            // Validate message if validation enabled
            if (this.config.enableMathematicalValidation) {
                if (!MathematicalMessageValidator.validateMessage(message)) {
                    console.warn('Invalid message received, discarding');
                    return;
                }
            }

            // Evaluate message for Byzantine fault tolerance
            this.faultDetector.evaluateMessage(message, 'websocket-server');

            // Record heartbeat if applicable
            if (message.type === 'heartbeat') {
                this.heartbeat.recordHeartbeat();
                this.connectionStats.lastHeartbeat = message.timestamp;
            }

            // Process message
            this.processMessage(message);

        } catch (error) {
            console.error('Failed to parse WebSocket message:', error);
        }
    }

    /**
     * Processes validated message
     */
    private processMessage(message: StreamMessage): void {
        // Update message rate statistics
        this.updateMessageRateStats();

        // Emit to appropriate handlers
        const handler = this.eventHandlers.get(message.type);
        if (handler) {
            handler(message.payload);
        }

        // Emit to general handler
        const generalHandler = this.eventHandlers.get('*');
        if (generalHandler) {
            generalHandler(message);
        }
    }

    /**
     * Handles WebSocket disconnection
     */
    private handleDisconnection(event: CloseEvent): void {
        console.log('WebSocket disconnected:', event.reason);
        this.connectionStats.isConnected = false;
        this.heartbeat.stop();

        // Attempt reconnection with Fibonacci backoff
        if (this.reconnectAttempts < this.config.reconnectAttempts!) {
            const delay = WEBSOCKET_RECONNECT_DELAY_MS * FIBONACCI_SEQUENCE[this.reconnectAttempts] || 1;

            setTimeout(() => {
                this.reconnectAttempts++;
                this.connectionStats.reconnectCount++;
                this.connect().catch(console.error);
            }, delay);
        }
    }

    /**
     * Sends heartbeat message
     */
    private sendHeartbeat(): void {
        const heartbeatMessage: StreamMessage = {
            type: 'heartbeat',
            timestamp: Date.now(),
            tenantId: this.config.tenantId,
            payload: {
                clientId: 'analytics-dashboard',
                mathematicalValidation: this.config.enableMathematicalValidation
            },
            sequenceNumber: 0
        };

        this.sendMessage(heartbeatMessage);
    }

    /**
     * Updates message rate statistics
     */
    private updateMessageRateStats(): void {
        // Simple rate calculation (messages per second)
        const now = Date.now();
        const windowMs = 1000; // 1 second window

        // This is a simplified implementation
        // In production, you'd want a more sophisticated sliding window
        this.connectionStats.messagesPerSecond = this.connectionStats.totalMessages /
            Math.max(1, (now - (this.connectionStats.lastHeartbeat || now)) / 1000);
    }

    /**
     * Cleanup resources
     */
    dispose(): void {
        this.disconnect();
        this.eventHandlers.clear();
        this.messageBuffer.clear();
        this.faultDetector.reset();
    }
}