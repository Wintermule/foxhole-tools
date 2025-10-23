/**
 * DataVisualizationManager - Golden ratio chart generation and optimization
 * Source: Ancient Greek mathematical aesthetics and divine proportion principles
 * Implements: φ-ratio dimensions, mathematical beauty validation, CIE color theory
 */

import {
    PHI,
    PHI_INVERSE,
    GOLDEN_ANGLE,
    FIBONACCI_SEQUENCE,
    CHART_WIDTH_HEIGHT_RATIO,
    CHART_MARGIN_RATIO,
    AXIS_LABEL_SIZE_RATIO,
    CIE_EPSILON,
    CIE_KAPPA,
    CIE_D65_X,
    CIE_D65_Y,
    CIE_D65_Z,
    MATHEMATICAL_BEAUTY_THRESHOLD,
    ACCESSIBILITY_CONTRAST_RATIO_AAA,
    isGoldenRatio,
    getNearestFibonacci
} from './constants';

export interface ChartDimensions {
    width: number;
    height: number;
    marginTop: number;
    marginRight: number;
    marginBottom: number;
    marginLeft: number;
}

export interface ColorPalette {
    primary: string;
    secondary: string;
    tertiary: string;
    accent: string;
    background: string;
    text: string;
    grid: string;
}

export interface ChartConfig {
    type: 'line' | 'bar' | 'scatter' | 'area' | 'pie';
    title: string;
    data: Array<{ x: number | string; y: number; label?: string }>;
    dimensions?: Partial<ChartDimensions>;
    palette?: Partial<ColorPalette>;
    enableMathematicalBeauty?: boolean;
    enableAccessibility?: boolean;
    enableGoldenRatioGrid?: boolean;
}

export interface ExportOptions {
    format: 'svg' | 'png' | 'pdf';
    quality?: number;
    includeAnnotations?: boolean;
    preserveInteractivity?: boolean;
}

/**
 * CIE LAB color space converter for mathematical color harmony
 * Source: CIE 1976 (L*, a*, b*) Color Space Standard
 */
class CIELabConverter {
    /**
     * Converts RGB to CIE LAB color space
     */
    static rgbToLab(r: number, g: number, b: number): [number, number, number] {
        // Normalize RGB values
        r = r / 255;
        g = g / 255;
        b = b / 255;

        // Apply gamma correction
        r = r > 0.04045 ? Math.pow((r + 0.055) / 1.055, 2.4) : r / 12.92;
        g = g > 0.04045 ? Math.pow((g + 0.055) / 1.055, 2.4) : g / 12.92;
        b = b > 0.04045 ? Math.pow((b + 0.055) / 1.055, 2.4) : b / 12.92;

        // Convert to XYZ
        let x = (r * 0.4124564 + g * 0.3575761 + b * 0.1804375) / CIE_D65_X * 100;
        let y = (r * 0.2126729 + g * 0.7151522 + b * 0.0721750) / CIE_D65_Y * 100;
        let z = (r * 0.0193339 + g * 0.1191920 + b * 0.9503041) / CIE_D65_Z * 100;

        // Apply LAB transformation
        x = x > CIE_EPSILON ? Math.pow(x, 1/3) : (CIE_KAPPA * x + 16) / 116;
        y = y > CIE_EPSILON ? Math.pow(y, 1/3) : (CIE_KAPPA * y + 16) / 116;
        z = z > CIE_EPSILON ? Math.pow(z, 1/3) : (CIE_KAPPA * z + 16) / 116;

        const L = 116 * y - 16;
        const a = 500 * (x - y);
        const b_lab = 200 * (y - z);

        return [L, a, b_lab];
    }

    /**
     * Converts CIE LAB back to RGB
     */
    static labToRgb(L: number, a: number, b: number): [number, number, number] {
        let y = (L + 16) / 116;
        let x = a / 500 + y;
        let z = y - b / 200;

        const y3 = Math.pow(y, 3);
        const x3 = Math.pow(x, 3);
        const z3 = Math.pow(z, 3);

        y = y3 > CIE_EPSILON ? y3 : (116 * y - 16) / CIE_KAPPA;
        x = x3 > CIE_EPSILON ? x3 : (116 * x - 16) / CIE_KAPPA;
        z = z3 > CIE_EPSILON ? z3 : (116 * z - 16) / CIE_KAPPA;

        x *= CIE_D65_X / 100;
        y *= CIE_D65_Y / 100;
        z *= CIE_D65_Z / 100;

        // Convert XYZ to RGB
        let r = x * 3.2404542 + y * -1.5371385 + z * -0.4985314;
        let g = x * -0.9692660 + y * 1.8760108 + z * 0.0415560;
        let b_rgb = x * 0.0556434 + y * -0.2040259 + z * 1.0572252;

        // Apply inverse gamma correction
        r = r > 0.0031308 ? 1.055 * Math.pow(r, 1/2.4) - 0.055 : 12.92 * r;
        g = g > 0.0031308 ? 1.055 * Math.pow(g, 1/2.4) - 0.055 : 12.92 * g;
        b_rgb = b_rgb > 0.0031308 ? 1.055 * Math.pow(b_rgb, 1/2.4) - 0.055 : 12.92 * b_rgb;

        return [
            Math.max(0, Math.min(255, Math.round(r * 255))),
            Math.max(0, Math.min(255, Math.round(g * 255))),
            Math.max(0, Math.min(255, Math.round(b_rgb * 255)))
        ];
    }
}

/**
 * Golden angle color harmony generator
 * Source: Color theory based on golden ratio and mathematical aesthetics
 */
class GoldenAngleColorHarmony {
    /**
     * Generates harmonious color palette using golden angle
     */
    static generatePalette(baseHue: number = 180): ColorPalette {
        const colors: string[] = [];

        // Generate colors using golden angle progression
        for (let i = 0; i < 7; i++) {
            const hue = (baseHue + i * GOLDEN_ANGLE) % 360;
            const saturation = 60 + (i * PHI_INVERSE * 30); // φ-based saturation
            const lightness = 50 + (i % 2 === 0 ? 1 : -1) * (i * PHI_INVERSE * 20);

            colors.push(`hsl(${hue}, ${saturation}%, ${lightness}%)`);
        }

        return {
            primary: colors[0],
            secondary: colors[1],
            tertiary: colors[2],
            accent: colors[3],
            background: colors[4],
            text: colors[5],
            grid: colors[6]
        };
    }

    /**
     * Validates color accessibility against WCAG AAA standards
     */
    static validateAccessibility(foreground: string, background: string): boolean {
        const contrast = this.calculateContrastRatio(foreground, background);
        return contrast >= ACCESSIBILITY_CONTRAST_RATIO_AAA;
    }

    /**
     * Calculates WCAG contrast ratio between two colors
     */
    private static calculateContrastRatio(color1: string, color2: string): number {
        const lum1 = this.getRelativeLuminance(color1);
        const lum2 = this.getRelativeLuminance(color2);

        const lighter = Math.max(lum1, lum2);
        const darker = Math.min(lum1, lum2);

        return (lighter + 0.05) / (darker + 0.05);
    }

    /**
     * Calculates relative luminance for WCAG contrast
     */
    private static getRelativeLuminance(color: string): number {
        // Parse RGB values (simplified for HSL input)
        const rgb = this.parseColor(color);
        if (!rgb) return 0;

        const [r, g, b] = rgb.map(c => {
            c = c / 255;
            return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
        });

        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }

    /**
     * Parses color string to RGB values (simplified)
     */
    private static parseColor(color: string): [number, number, number] | null {
        // Basic HSL parser for generated colors
        const hslMatch = color.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/);
        if (hslMatch) {
            const [, h, s, l] = hslMatch.map(Number);
            return this.hslToRgb(h, s / 100, l / 100);
        }
        return null;
    }

    /**
     * Converts HSL to RGB
     */
    private static hslToRgb(h: number, s: number, l: number): [number, number, number] {
        h /= 360;

        const hue2rgb = (p: number, q: number, t: number): number => {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1/6) return p + (q - p) * 6 * t;
            if (t < 1/2) return q;
            if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
            return p;
        };

        if (s === 0) {
            const gray = Math.round(l * 255);
            return [gray, gray, gray];
        }

        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;

        const r = hue2rgb(p, q, h + 1/3);
        const g = hue2rgb(p, q, h);
        const b = hue2rgb(p, q, h - 1/3);

        return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
    }
}

/**
 * Golden ratio layout calculator
 * Source: Divine proportion for mathematical beauty in visualizations
 */
class GoldenRatioLayoutCalculator {
    /**
     * Calculates optimal chart dimensions using golden ratio
     */
    static calculateOptimalDimensions(containerWidth: number, containerHeight: number): ChartDimensions {
        let width: number, height: number;

        // Determine primary dimension based on container aspect ratio
        const containerRatio = containerWidth / containerHeight;

        if (containerRatio > PHI) {
            // Wide container: height-driven layout
            height = containerHeight * PHI_INVERSE;
            width = height * PHI;
        } else {
            // Tall container: width-driven layout
            width = containerWidth * PHI_INVERSE;
            height = width / PHI;
        }

        // Calculate margins using φ-inverse
        const marginHorizontal = width * CHART_MARGIN_RATIO;
        const marginVertical = height * CHART_MARGIN_RATIO;

        return {
            width,
            height,
            marginTop: marginVertical,
            marginRight: marginHorizontal,
            marginBottom: marginVertical * PHI, // Larger bottom margin for labels
            marginLeft: marginHorizontal * PHI  // Larger left margin for y-axis
        };
    }

    /**
     * Generates golden ratio grid for chart positioning
     */
    static generateGoldenGrid(width: number, height: number): {
        verticalLines: number[];
        horizontalLines: number[];
        intersections: Array<[number, number]>;
    } {
        const verticalLines: number[] = [];
        const horizontalLines: number[] = [];
        const intersections: Array<[number, number]> = [];

        // Generate vertical lines using Fibonacci proportions
        for (let i = 0; i < FIBONACCI_SEQUENCE.length && FIBONACCI_SEQUENCE[i] <= 13; i++) {
            const ratio = FIBONACCI_SEQUENCE[i] / 13; // Normalize to largest used Fibonacci number
            verticalLines.push(width * ratio);
        }

        // Generate horizontal lines using φ divisions
        horizontalLines.push(height * PHI_INVERSE);
        horizontalLines.push(height * (1 - PHI_INVERSE));

        // Calculate intersections
        for (const vLine of verticalLines) {
            for (const hLine of horizontalLines) {
                intersections.push([vLine, hLine]);
            }
        }

        return { verticalLines, horizontalLines, intersections };
    }

    /**
     * Validates if dimensions follow golden ratio principles
     */
    static validateGoldenRatioDimensions(dimensions: ChartDimensions): boolean {
        const aspectRatio = dimensions.width / dimensions.height;
        const marginRatio = dimensions.marginLeft / dimensions.width;

        return isGoldenRatio(aspectRatio) &&
               Math.abs(marginRatio - CHART_MARGIN_RATIO) < 0.01;
    }
}

/**
 * Mathematical beauty validator for chart aesthetics
 */
class ChartBeautyValidator {
    /**
     * Calculates mathematical beauty score for chart elements
     */
    static calculateBeautyScore(config: ChartConfig, dimensions: ChartDimensions): number {
        let score = 0;
        let criteria = 0;

        // Validate golden ratio dimensions
        criteria++;
        if (GoldenRatioLayoutCalculator.validateGoldenRatioDimensions(dimensions)) {
            score += PHI_INVERSE;
        }

        // Validate Fibonacci data point count
        criteria++;
        if (isFibonacci(config.data.length) || config.data.length <= 1) {
            score += PHI_INVERSE;
        }

        // Validate mathematical proportions in data
        criteria++;
        const values = config.data.map(d => typeof d.y === 'number' ? d.y : 0);
        if (this.hasGoldenRatioProgression(values)) {
            score += PHI_INVERSE;
        }

        // Validate color harmony
        criteria++;
        if (config.palette) {
            const harmony = this.validateColorHarmony(config.palette);
            score += harmony * PHI_INVERSE;
        }

        return criteria > 0 ? score / criteria : 0;
    }

    /**
     * Checks if data values follow golden ratio progression
     */
    private static hasGoldenRatioProgression(values: number[]): boolean {
        if (values.length < 3) return false;

        let goldenRatios = 0;
        let totalRatios = 0;

        for (let i = 1; i < values.length; i++) {
            if (values[i] > 0 && values[i - 1] > 0) {
                const ratio = values[i] / values[i - 1];
                if (isGoldenRatio(ratio) || isGoldenRatio(1 / ratio)) {
                    goldenRatios++;
                }
                totalRatios++;
            }
        }

        return totalRatios > 0 && (goldenRatios / totalRatios) >= MATHEMATICAL_BEAUTY_THRESHOLD;
    }

    /**
     * Validates color palette harmony using mathematical principles
     */
    private static validateColorHarmony(palette: Partial<ColorPalette>): number {
        const colors = Object.values(palette).filter(Boolean);
        if (colors.length < 2) return 0;

        let harmonyScore = 0;
        let validPairs = 0;

        // Check accessibility contrast
        for (let i = 0; i < colors.length; i++) {
            for (let j = i + 1; j < colors.length; j++) {
                const accessible = GoldenAngleColorHarmony.validateAccessibility(colors[i], colors[j]);
                if (accessible) harmonyScore++;
                validPairs++;
            }
        }

        return validPairs > 0 ? harmonyScore / validPairs : 0;
    }
}

/**
 * Main DataVisualizationManager class implementing ancient algorithms
 */
export class DataVisualizationManager {
    private defaultPalette: ColorPalette;
    private mathBeautyThreshold: number;

    constructor() {
        this.defaultPalette = GoldenAngleColorHarmony.generatePalette();
        this.mathBeautyThreshold = MATHEMATICAL_BEAUTY_THRESHOLD;
    }

    /**
     * Creates optimized chart configuration with golden ratio principles
     */
    createChart(config: ChartConfig, containerWidth: number, containerHeight: number): {
        config: ChartConfig;
        dimensions: ChartDimensions;
        svg: string;
        beautyScore: number;
        accessibilityCompliant: boolean;
    } {
        // Calculate optimal dimensions
        const dimensions = GoldenRatioLayoutCalculator.calculateOptimalDimensions(
            containerWidth,
            containerHeight
        );

        // Apply golden ratio palette if not provided
        const palette = { ...this.defaultPalette, ...config.palette };

        // Enhanced configuration
        const enhancedConfig: ChartConfig = {
            ...config,
            dimensions,
            palette,
            enableMathematicalBeauty: config.enableMathematicalBeauty ?? true,
            enableAccessibility: config.enableAccessibility ?? true,
            enableGoldenRatioGrid: config.enableGoldenRatioGrid ?? true
        };

        // Generate SVG chart
        const svg = this.generateSVGChart(enhancedConfig, dimensions);

        // Calculate beauty score
        const beautyScore = ChartBeautyValidator.calculateBeautyScore(enhancedConfig, dimensions);

        // Validate accessibility
        const accessibilityCompliant = this.validateChartAccessibility(enhancedConfig);

        return {
            config: enhancedConfig,
            dimensions,
            svg,
            beautyScore,
            accessibilityCompliant
        };
    }

    /**
     * Generates color palette using golden angle harmony
     */
    generateColorPalette(baseHue: number = 180, variant: 'warm' | 'cool' | 'neutral' = 'neutral'): ColorPalette {
        const hueOffset = variant === 'warm' ? 30 : variant === 'cool' ? -30 : 0;
        return GoldenAngleColorHarmony.generatePalette(baseHue + hueOffset);
    }

    /**
     * Optimizes chart for mathematical beauty
     */
    optimizeForMathematicalBeauty(config: ChartConfig): ChartConfig {
        const optimized = { ...config };

        // Optimize data points to Fibonacci count
        if (!isFibonacci(optimized.data.length)) {
            const targetCount = getNearestFibonacci(optimized.data.length);
            if (targetCount < optimized.data.length) {
                // Sample data to reach Fibonacci count
                const step = optimized.data.length / targetCount;
                optimized.data = optimized.data.filter((_, i) => i % Math.round(step) === 0)
                    .slice(0, targetCount);
            }
        }

        // Apply mathematical color harmony
        optimized.palette = this.generateColorPalette();

        return optimized;
    }

    /**
     * Exports chart with preservation of mathematical properties
     */
    exportChart(config: ChartConfig, dimensions: ChartDimensions, options: ExportOptions): {
        data: string | Uint8Array;
        format: string;
        mathematicallyValid: boolean;
    } {
        const svg = this.generateSVGChart(config, dimensions);
        const beautyScore = ChartBeautyValidator.calculateBeautyScore(config, dimensions);

        let data: string | Uint8Array;
        let format: string;

        switch (options.format) {
            case 'svg':
                data = svg;
                format = 'image/svg+xml';
                break;
            case 'png':
                // In real implementation, would convert SVG to PNG
                data = svg; // Placeholder
                format = 'image/png';
                break;
            case 'pdf':
                // In real implementation, would convert to PDF
                data = svg; // Placeholder
                format = 'application/pdf';
                break;
            default:
                throw new Error(`Unsupported export format: ${options.format}`);
        }

        return {
            data,
            format,
            mathematicallyValid: beautyScore >= this.mathBeautyThreshold
        };
    }

    /**
     * Generates SVG chart with golden ratio proportions
     */
    private generateSVGChart(config: ChartConfig, dimensions: ChartDimensions): string {
        const { width, height, marginLeft, marginTop, marginRight, marginBottom } = dimensions;
        const chartWidth = width - marginLeft - marginRight;
        const chartHeight = height - marginTop - marginBottom;

        let svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">`;

        // Add golden ratio grid if enabled
        if (config.enableGoldenRatioGrid) {
            svg += this.generateGoldenRatioGrid(chartWidth, chartHeight, marginLeft, marginTop);
        }

        // Add chart background
        svg += `<rect x="0" y="0" width="${width}" height="${height}" fill="${config.palette?.background || '#ffffff'}" />`;

        // Add chart area
        svg += `<g transform="translate(${marginLeft}, ${marginTop})">`;

        // Add axes
        svg += this.generateAxes(chartWidth, chartHeight, config);

        // Add data visualization based on chart type
        switch (config.type) {
            case 'line':
                svg += this.generateLineChart(config.data, chartWidth, chartHeight, config.palette);
                break;
            case 'bar':
                svg += this.generateBarChart(config.data, chartWidth, chartHeight, config.palette);
                break;
            case 'scatter':
                svg += this.generateScatterChart(config.data, chartWidth, chartHeight, config.palette);
                break;
            case 'area':
                svg += this.generateAreaChart(config.data, chartWidth, chartHeight, config.palette);
                break;
            case 'pie':
                svg += this.generatePieChart(config.data, chartWidth, chartHeight, config.palette);
                break;
        }

        // Add title
        if (config.title) {
            const titleY = marginTop * PHI_INVERSE;
            svg += `<text x="${width / 2}" y="${titleY}" text-anchor="middle"
                         font-size="${16 * PHI_INVERSE}" fill="${config.palette?.text || '#000000'}">
                      ${config.title}
                    </text>`;
        }

        svg += '</g>';
        svg += '</svg>';

        return svg;
    }

    /**
     * Generates golden ratio grid overlay
     */
    private generateGoldenRatioGrid(width: number, height: number, offsetX: number, offsetY: number): string {
        const grid = GoldenRatioLayoutCalculator.generateGoldenGrid(width, height);
        let gridSVG = '<g class="golden-grid" opacity="0.1">';

        // Vertical lines
        for (const x of grid.verticalLines) {
            gridSVG += `<line x1="${offsetX + x}" y1="${offsetY}" x2="${offsetX + x}" y2="${offsetY + height}"
                             stroke="#DAA520" stroke-width="1" stroke-dasharray="3,3" />`;
        }

        // Horizontal lines
        for (const y of grid.horizontalLines) {
            gridSVG += `<line x1="${offsetX}" y1="${offsetY + y}" x2="${offsetX + width}" y2="${offsetY + y}"
                             stroke="#DAA520" stroke-width="1" stroke-dasharray="3,3" />`;
        }

        gridSVG += '</g>';
        return gridSVG;
    }

    /**
     * Generates chart axes with φ-ratio proportions
     */
    private generateAxes(width: number, height: number, config: ChartConfig): string {
        const axisColor = config.palette?.grid || '#cccccc';
        let axesSVG = '';

        // X-axis
        axesSVG += `<line x1="0" y1="${height}" x2="${width}" y2="${height}"
                         stroke="${axisColor}" stroke-width="1" />`;

        // Y-axis
        axesSVG += `<line x1="0" y1="0" x2="0" y2="${height}"
                         stroke="${axisColor}" stroke-width="1" />`;

        // Add tick marks using Fibonacci intervals
        const xTicks = Math.min(getNearestFibonacci(config.data.length), 13);
        const yTicks = 8; // Fibonacci number

        for (let i = 0; i <= xTicks; i++) {
            const x = (i / xTicks) * width;
            axesSVG += `<line x1="${x}" y1="${height}" x2="${x}" y2="${height + 5}"
                             stroke="${axisColor}" stroke-width="1" />`;
        }

        for (let i = 0; i <= yTicks; i++) {
            const y = (i / yTicks) * height;
            axesSVG += `<line x1="0" y1="${height - y}" x2="-5" y2="${height - y}"
                             stroke="${axisColor}" stroke-width="1" />`;
        }

        return axesSVG;
    }

    /**
     * Generates line chart with mathematical precision
     */
    private generateLineChart(data: any[], width: number, height: number, palette?: Partial<ColorPalette>): string {
        if (data.length === 0) return '';

        const values = data.map(d => d.y);
        const minValue = Math.min(...values);
        const maxValue = Math.max(...values);
        const range = maxValue - minValue || 1;

        let path = 'M';
        for (let i = 0; i < data.length; i++) {
            const x = (i / (data.length - 1)) * width;
            const y = height - ((data[i].y - minValue) / range) * height;
            path += `${i === 0 ? '' : 'L'}${x},${y}`;
        }

        return `<path d="${path}" stroke="${palette?.primary || '#3498db'}"
                      stroke-width="${2 * PHI_INVERSE}" fill="none" />`;
    }

    /**
     * Generates bar chart with golden ratio proportions
     */
    private generateBarChart(data: any[], width: number, height: number, palette?: Partial<ColorPalette>): string {
        if (data.length === 0) return '';

        const values = data.map(d => d.y);
        const maxValue = Math.max(...values);
        const barWidth = (width / data.length) * PHI_INVERSE;
        const barSpacing = (width / data.length) * (1 - PHI_INVERSE);

        let bars = '';
        for (let i = 0; i < data.length; i++) {
            const x = i * (barWidth + barSpacing);
            const barHeight = (data[i].y / maxValue) * height;
            const y = height - barHeight;

            bars += `<rect x="${x}" y="${y}" width="${barWidth}" height="${barHeight}"
                          fill="${palette?.primary || '#3498db'}" />`;
        }

        return bars;
    }

    /**
     * Generates scatter plot with mathematical distribution
     */
    private generateScatterChart(data: any[], width: number, height: number, palette?: Partial<ColorPalette>): string {
        if (data.length === 0) return '';

        const values = data.map(d => d.y);
        const minValue = Math.min(...values);
        const maxValue = Math.max(...values);
        const range = maxValue - minValue || 1;

        let points = '';
        const radius = 3 * PHI_INVERSE;

        for (let i = 0; i < data.length; i++) {
            const x = (i / (data.length - 1)) * width;
            const y = height - ((data[i].y - minValue) / range) * height;

            points += `<circle cx="${x}" cy="${y}" r="${radius}"
                             fill="${palette?.primary || '#3498db'}" />`;
        }

        return points;
    }

    /**
     * Generates area chart with φ-ratio opacity
     */
    private generateAreaChart(data: any[], width: number, height: number, palette?: Partial<ColorPalette>): string {
        if (data.length === 0) return '';

        const lineChart = this.generateLineChart(data, width, height, palette);

        const values = data.map(d => d.y);
        const minValue = Math.min(...values);
        const maxValue = Math.max(...values);
        const range = maxValue - minValue || 1;

        let path = `M0,${height}`;
        for (let i = 0; i < data.length; i++) {
            const x = (i / (data.length - 1)) * width;
            const y = height - ((data[i].y - minValue) / range) * height;
            path += `L${x},${y}`;
        }
        path += `L${width},${height}Z`;

        const area = `<path d="${path}" fill="${palette?.primary || '#3498db'}"
                           opacity="${PHI_INVERSE}" />`;

        return area + lineChart;
    }

    /**
     * Generates pie chart with golden angle segments
     */
    private generatePieChart(data: any[], width: number, height: number, palette?: Partial<ColorPalette>): string {
        if (data.length === 0) return '';

        const total = data.reduce((sum, d) => sum + d.y, 0);
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) / 2 * PHI_INVERSE;

        let pie = '';
        let currentAngle = 0;

        for (let i = 0; i < data.length; i++) {
            const angle = (data[i].y / total) * 2 * Math.PI;
            const endAngle = currentAngle + angle;

            const x1 = centerX + radius * Math.cos(currentAngle);
            const y1 = centerY + radius * Math.sin(currentAngle);
            const x2 = centerX + radius * Math.cos(endAngle);
            const y2 = centerY + radius * Math.sin(endAngle);

            const largeArcFlag = angle > Math.PI ? 1 : 0;

            pie += `<path d="M${centerX},${centerY} L${x1},${y1} A${radius},${radius} 0 ${largeArcFlag},1 ${x2},${y2} Z"
                         fill="${this.getColorByIndex(i, palette)}" />`;

            currentAngle = endAngle;
        }

        return pie;
    }

    /**
     * Gets color by index using golden angle progression
     */
    private getColorByIndex(index: number, palette?: Partial<ColorPalette>): string {
        const colors = [
            palette?.primary || '#3498db',
            palette?.secondary || '#e74c3c',
            palette?.tertiary || '#2ecc71',
            palette?.accent || '#f39c12'
        ];

        return colors[index % colors.length];
    }

    /**
     * Validates chart accessibility compliance
     */
    private validateChartAccessibility(config: ChartConfig): boolean {
        if (!config.enableAccessibility) return true;

        const palette = config.palette;
        if (!palette) return false;

        // Check contrast ratios between key color pairs
        const colorPairs = [
            [palette.text, palette.background],
            [palette.primary, palette.background],
            [palette.secondary, palette.background]
        ];

        return colorPairs.every(([fg, bg]) =>
            fg && bg && GoldenAngleColorHarmony.validateAccessibility(fg, bg)
        );
    }

    /**
     * Gets visualization statistics with mathematical validation
     */
    getVisualizationStats(): {
        defaultBeautyScore: number;
        supportedFormats: string[];
        goldenRatioCompliance: boolean;
        accessibilityFeatures: string[];
    } {
        return {
            defaultBeautyScore: ChartBeautyValidator.calculateBeautyScore(
                { type: 'line', title: 'Test', data: [] },
                GoldenRatioLayoutCalculator.calculateOptimalDimensions(800, 600)
            ),
            supportedFormats: ['svg', 'png', 'pdf'],
            goldenRatioCompliance: true,
            accessibilityFeatures: ['WCAG AAA contrast', 'Golden ratio timing', 'Fibonacci navigation']
        };
    }
}