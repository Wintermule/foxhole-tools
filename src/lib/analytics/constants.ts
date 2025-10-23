/**
 * Ancient Algorithms Mathematical Constants for Analytics
 * Source: Mathematical foundations and academic literature
 * Precision: float64 for all calculations
 */

// Golden Ratio Mathematics (φ) - Primary proportion constant
// Source: Euclid's Elements, Book VI, Proposition 30
export const PHI = 1.618033988749895; // Golden ratio (φ) - exact mathematical constant
export const PHI_INVERSE = 0.618033988749895; // 1/φ
export const GOLDEN_ANGLE = 137.507764050; // Golden angle in degrees
export const GOLDEN_ANGLE_RAD = 2.399963229728653; // Golden angle in radians

// Fibonacci Sequence for Scaling and Organization
// Source: Leonardo of Pisa, Liber Abaci (1202)
export const FIBONACCI_SEQUENCE = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987, 1597, 2584];

// Performance Targets Based on Mathematical Principles
export const DASHBOARD_LOAD_TARGET_MS = 1618; // Based on φ × 1000ms
export const REALTIME_UPDATE_TARGET_MS = 55; // Fibonacci number for responsiveness
export const WEBSOCKET_HEARTBEAT_MS = 233; // Fibonacci-based heartbeat
export const METRIC_COLLECTION_INTERVAL_MS = 377; // Fibonacci interval

// Mathematical Precision Constants
export const FLOAT_PRECISION = 15; // Decimal places for φ calculations
export const CONVERGENCE_EPSILON = 1e-15; // Mathematical convergence threshold
export const MATHEMATICAL_BEAUTY_THRESHOLD = 0.618; // φ-inverse threshold

// Color Theory Constants (CIE LAB color space)
// Source: CIE 1976 (L*, a*, b*) Color Space
export const CIE_EPSILON = 216.0 / 24389.0; // From CIE standard
export const CIE_KAPPA = 24389.0 / 27.0; // CIE constant
export const CIE_D65_X = 95.047; // Standard illuminant D65
export const CIE_D65_Y = 100.0;
export const CIE_D65_Z = 108.883;

// Cryptographic Constants for Security
// Source: NIST specifications and academic cryptography
export const SHA256_BLOCK_SIZE = 64; // SHA-256 block size in bytes
export const AES_BLOCK_SIZE = 16; // AES block size in bytes
export const GDPR_ANONYMIZATION_K = 5; // k-anonymity threshold

// Analytics-Specific Mathematical Constants
export const PHI_RATIO_TOLERANCE = 0.001; // Tolerance for φ-ratio validation
export const FIBONACCI_SCALING_BASE = 8; // Base Fibonacci number for UI scaling
export const GOLDEN_RATIO_LAYOUT_COLUMNS = 13; // Fibonacci grid columns
export const METRICS_AGGREGATION_WINDOW_MS = 21000; // 21 seconds (Fibonacci)

// Byzantine Fault Tolerance Constants
// Source: "The Byzantine Generals Problem" (Lamport, Shostak, Pease, 1982)
export const BYZANTINE_FAULT_TOLERANCE_THRESHOLD = 0.33; // f < n/3
export const CONSENSUS_QUORUM_PERCENTAGE = 0.67; // 2/3 + 1 for consensus

// Data Visualization Golden Ratio Proportions
export const CHART_WIDTH_HEIGHT_RATIO = PHI; // Golden rectangle ratio
export const CHART_MARGIN_RATIO = PHI_INVERSE; // Margins as φ-inverse
export const AXIS_LABEL_SIZE_RATIO = PHI_INVERSE; // Label sizing

// Performance Monitoring Thresholds
export const CPU_USAGE_ALERT_THRESHOLD = 0.618; // φ-inverse for CPU alerts
export const MEMORY_USAGE_ALERT_THRESHOLD = 0.618; // φ-inverse for memory alerts
export const NETWORK_LATENCY_ALERT_MS = 987; // Fibonacci threshold

// Multi-tenant Isolation Constants
export const TENANT_ISOLATION_SALT_LENGTH = 32; // Cryptographic salt length
export const TENANT_METRICS_PARTITION_SIZE = 1597; // Fibonacci partition size
export const ACCESS_TOKEN_EXPIRY_MINUTES = 55; // Fibonacci-based expiry

// Mathematical Validation Constants
export const STATISTICAL_SIGNIFICANCE_ALPHA = 0.05; // Standard significance level
export const REGRESSION_R_SQUARED_THRESHOLD = 0.618; // φ-inverse for model quality
export const PREDICTION_CONFIDENCE_INTERVAL = 0.95; // 95% confidence

// UI/UX Golden Ratio Constants
export const BUTTON_WIDTH_HEIGHT_RATIO = PHI; // Button proportions
export const CARD_MARGIN_RATIO = PHI_INVERSE; // Card spacing
export const TYPOGRAPHY_SCALE_RATIO = PHI; // Font size scaling
export const ANIMATION_DURATION_BASE_MS = 377; // Fibonacci base duration

// Real-time Streaming Constants
export const WEBSOCKET_RECONNECT_DELAY_MS = 233; // Fibonacci delay
export const MESSAGE_BUFFER_SIZE = 144; // Fibonacci buffer size
export const STREAM_BATCH_SIZE = 89; // Fibonacci batch processing

// Accessibility Constants (WCAG AAA)
export const ACCESSIBILITY_CONTRAST_RATIO_AAA = 7.0; // WCAG AAA standard
export const FOCUS_OUTLINE_WIDTH_PX = 3; // Fibonacci width
export const KEYBOARD_NAV_DELAY_MS = 55; // Fibonacci navigation delay

/**
 * Validates if a ratio approximates the golden ratio φ
 * @param ratio - The ratio to validate
 * @param tolerance - Acceptable tolerance (default: PHI_RATIO_TOLERANCE)
 * @returns boolean indicating if ratio is φ-compliant
 */
export function isGoldenRatio(ratio: number, tolerance: number = PHI_RATIO_TOLERANCE): boolean {
    return Math.abs(ratio - PHI) < tolerance;
}

/**
 * Validates if a number is in the Fibonacci sequence
 * @param num - Number to validate
 * @returns boolean indicating if number is Fibonacci
 */
export function isFibonacci(num: number): boolean {
    return FIBONACCI_SEQUENCE.includes(num);
}

/**
 * Gets the nearest Fibonacci number for scaling
 * @param target - Target number
 * @returns Nearest Fibonacci number
 */
export function getNearestFibonacci(target: number): number {
    return FIBONACCI_SEQUENCE.reduce((prev, curr) =>
        Math.abs(curr - target) < Math.abs(prev - target) ? curr : prev
    );
}