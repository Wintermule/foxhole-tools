/**
 * Foxhole Operations Manager Design System
 *
 * Mathematical Foundation: Fibonacci-based spacing and golden ratio proportions
 * Philosophy: Military command center aesthetics with tactical precision
 * Pattern: Ancient algorithms applied to modern UI/UX design
 *
 * All values are derived from first principles:
 * - Spacing follows Fibonacci sequence for natural visual hierarchy
 * - Colors optimized for command center readability and status recognition
 * - Shadows create depth hierarchy following z-axis elevation principles
 * - Typography scales harmonically for optimal information density
 *
 * @module DesignSystem
 * @version 1.0.0
 * @production-ready
 */

// =============================================================================
// MATHEMATICAL CONSTANTS
// =============================================================================

/**
 * Base unit for all spacing calculations (8px)
 * Chosen for divisibility by 2 and optimal screen pixel rendering
 */
const BASE_UNIT = 8;

/**
 * Fibonacci sequence multipliers for harmonic spacing
 * Source: Mathematical sequence discovered by Leonardo Fibonacci (1202)
 * Application: Natural visual hierarchy and pleasing proportions
 */
const FIBONACCI_SEQUENCE = [1, 1.625, 2.625, 4.25, 6.875, 11.125, 18];

// =============================================================================
// SPACING SYSTEM (Fibonacci-based)
// =============================================================================

/**
 * Spacing scale based on Fibonacci sequence
 * Each value represents a harmonic step in visual hierarchy
 *
 * Usage: margin, padding, gap in components
 * @example spacing.md → 21px for standard component padding
 */
export const SPACING = {
  xs: BASE_UNIT * FIBONACCI_SEQUENCE[0],      // 8px - minimal spacing
  sm: BASE_UNIT * FIBONACCI_SEQUENCE[1],      // 13px - compact elements
  md: BASE_UNIT * FIBONACCI_SEQUENCE[2],      // 21px - standard spacing
  lg: BASE_UNIT * FIBONACCI_SEQUENCE[3],      // 34px - comfortable spacing
  xl: BASE_UNIT * FIBONACCI_SEQUENCE[4],      // 55px - generous spacing
  xxl: BASE_UNIT * FIBONACCI_SEQUENCE[5],     // 89px - section separation
  xxxl: BASE_UNIT * FIBONACCI_SEQUENCE[6],    // 144px - major layout blocks
} as const;

/**
 * Type-safe spacing keys
 */
export type SpacingKey = keyof typeof SPACING;

// =============================================================================
// COLOR PALETTE (Military Command Center Theme)
// =============================================================================

/**
 * Primary command colors for core UI elements
 */
export const COMMAND_COLORS = {
  primary: '#3B82F6',      // Strategic blue - primary actions and focus
  secondary: '#64748B',    // Tactical slate - secondary elements
} as const;

/**
 * Status indication colors following military signal conventions
 */
export const STATUS_COLORS = {
  success: '#10B981',      // Mission success green
  warning: '#F59E0B',      // Caution amber
  danger: '#EF4444',       // Critical alert red
  info: '#06B6D4',         // Intelligence cyan
} as const;

/**
 * Squad identification colors for the 8 distinct squads
 * Optimized for color-blind accessibility and tactical distinction
 */
export const SQUAD_COLORS = {
  blue: '#3B82F6',         // Alpha squad
  green: '#10B981',        // Bravo squad
  red: '#EF4444',          // Charlie squad
  purple: '#A855F7',       // Delta squad
  amber: '#F59E0B',        // Echo squad
  cyan: '#06B6D4',         // Foxtrot squad
  pink: '#EC4899',         // Golf squad
  emerald: '#059669',      // Hotel squad
} as const;

/**
 * Background hierarchy for depth and focus management
 */
export const BACKGROUND_COLORS = {
  primary: '#111827',      // Primary surface - main background
  secondary: '#1F2937',    // Secondary surface - cards and containers
  tertiary: '#374151',     // Tertiary surface - nested elements
} as const;

/**
 * Text hierarchy for information prioritization
 */
export const TEXT_COLORS = {
  primary: '#F9FAFB',      // Primary text - headings and important content
  secondary: '#D1D5DB',    // Secondary text - body content
  muted: '#9CA3AF',        // Muted text - metadata and supplementary info
} as const;

/**
 * Complete color system combining all palettes
 */
export const COLORS = {
  command: COMMAND_COLORS,
  status: STATUS_COLORS,
  squad: SQUAD_COLORS,
  background: BACKGROUND_COLORS,
  text: TEXT_COLORS,
} as const;

// =============================================================================
// SHADOW HIERARCHY (Elevation System)
// =============================================================================

/**
 * Shadow system based on z-axis elevation principles
 * Each level represents physical height above the base surface
 *
 * Mathematical basis: Light source at 45° angle, shadow blur increases with distance
 */
export const SHADOWS = {
  /**
   * Card elevation - subtle depth for containers
   * Usage: Squad cards, info panels
   */
  card: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)',

  /**
   * Modal elevation - prominent depth for overlays
   * Usage: Dialogs, modals, dropdowns
   */
  modal: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',

  /**
   * Hover elevation - enhanced depth on interaction
   * Usage: Interactive elements on hover state
   */
  hover: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',

  /**
   * None - flat appearance for embedded elements
   */
  none: 'none',
} as const;

export type ShadowKey = keyof typeof SHADOWS;

// =============================================================================
// TYPOGRAPHY SCALE
// =============================================================================

/**
 * Font size scale following modular scale principles
 * Base: 16px (1rem) - optimal for body text readability
 */
export const FONT_SIZES = {
  xs: '0.75rem',      // 12px - metadata, badges
  sm: '0.875rem',     // 14px - secondary text
  base: '1rem',       // 16px - body text
  lg: '1.125rem',     // 18px - emphasized text
  xl: '1.25rem',      // 20px - small headings
  '2xl': '1.5rem',    // 24px - medium headings
  '3xl': '1.875rem',  // 30px - large headings
} as const;

/**
 * Font weight hierarchy for emphasis
 */
export const FONT_WEIGHTS = {
  normal: 400,        // Body text
  medium: 500,        // Emphasized text
  semibold: 600,      // Subheadings
  bold: 700,          // Headings and strong emphasis
} as const;

/**
 * Complete typography system
 */
export const TYPOGRAPHY = {
  size: FONT_SIZES,
  weight: FONT_WEIGHTS,
} as const;

// =============================================================================
// COMPONENT-SPECIFIC STYLES
// =============================================================================

/**
 * Squad card component styling
 * Design: Left border accent with color coding, elevated surface
 */
const SQUAD_CARD_STYLES = {
  borderRadius: '0.5rem',           // 8px - modern rounded corners
  padding: `${SPACING.md}px`,       // 21px - comfortable internal spacing
  borderLeftWidth: '8px',           // Prominent color accent
  borderLeftStyle: 'solid' as const,
  backgroundColor: BACKGROUND_COLORS.secondary,
  boxShadow: SHADOWS.card,
} as const;

/**
 * Button variant styles with state management
 */
const BUTTON_STYLES = {
  primary: {
    base: {
      backgroundColor: COMMAND_COLORS.primary,
      color: TEXT_COLORS.primary,
      padding: `${SPACING.sm}px ${SPACING.md}px`,
      borderRadius: '0.375rem',     // 6px - slightly rounded
      fontWeight: FONT_WEIGHTS.medium,
      transition: 'all 150ms ease-in-out',
    },
    hover: {
      backgroundColor: '#2563EB',    // Darker blue on hover
      boxShadow: SHADOWS.hover,
    },
  },
  secondary: {
    base: {
      backgroundColor: BACKGROUND_COLORS.tertiary,
      color: TEXT_COLORS.primary,
      padding: `${SPACING.sm}px ${SPACING.md}px`,
      borderRadius: '0.375rem',
      fontWeight: FONT_WEIGHTS.medium,
      transition: 'all 150ms ease-in-out',
    },
    hover: {
      backgroundColor: '#4B5563',    // Lighter slate on hover
      boxShadow: SHADOWS.hover,
    },
  },
  danger: {
    base: {
      backgroundColor: STATUS_COLORS.danger,
      color: TEXT_COLORS.primary,
      padding: `${SPACING.sm}px ${SPACING.md}px`,
      borderRadius: '0.375rem',
      fontWeight: FONT_WEIGHTS.medium,
      transition: 'all 150ms ease-in-out',
    },
    hover: {
      backgroundColor: '#DC2626',    // Darker red on hover
      boxShadow: SHADOWS.hover,
    },
  },
} as const;

/**
 * Badge component styles for roles, status, and fillers
 */
const BADGE_STYLES = {
  role: {
    padding: `${SPACING.xs / 2}px ${SPACING.sm}px`,
    borderRadius: '0.25rem',        // 4px - subtle rounding
    fontSize: FONT_SIZES.xs,
    fontWeight: FONT_WEIGHTS.medium,
    backgroundColor: BACKGROUND_COLORS.tertiary,
    color: TEXT_COLORS.secondary,
  },
  status: {
    padding: `${SPACING.xs / 2}px ${SPACING.sm}px`,
    borderRadius: '9999px',         // Pill shape
    fontSize: FONT_SIZES.xs,
    fontWeight: FONT_WEIGHTS.semibold,
    textTransform: 'uppercase' as const,
  },
  filler: {
    padding: `${SPACING.xs / 2}px ${SPACING.xs}px`,
    borderRadius: '0.25rem',
    fontSize: FONT_SIZES.xs,
    fontWeight: FONT_WEIGHTS.normal,
    backgroundColor: BACKGROUND_COLORS.tertiary,
    color: TEXT_COLORS.muted,
    fontStyle: 'italic' as const,
  },
} as const;

/**
 * Input field styles for forms
 */
const INPUT_STYLES = {
  text: {
    padding: `${SPACING.sm}px ${SPACING.md}px`,
    borderRadius: '0.375rem',
    backgroundColor: BACKGROUND_COLORS.tertiary,
    color: TEXT_COLORS.primary,
    border: `1px solid ${BACKGROUND_COLORS.tertiary}`,
    fontSize: FONT_SIZES.base,
    transition: 'all 150ms ease-in-out',
    focus: {
      outline: 'none',
      borderColor: COMMAND_COLORS.primary,
      boxShadow: `0 0 0 3px rgba(59, 130, 246, 0.1)`,
    },
  },
  select: {
    padding: `${SPACING.sm}px ${SPACING.md}px`,
    borderRadius: '0.375rem',
    backgroundColor: BACKGROUND_COLORS.tertiary,
    color: TEXT_COLORS.primary,
    border: `1px solid ${BACKGROUND_COLORS.tertiary}`,
    fontSize: FONT_SIZES.base,
    transition: 'all 150ms ease-in-out',
    focus: {
      outline: 'none',
      borderColor: COMMAND_COLORS.primary,
      boxShadow: `0 0 0 3px rgba(59, 130, 246, 0.1)`,
    },
  },
} as const;

/**
 * Complete component style system
 */
export const COMPONENT_STYLES = {
  squadCard: SQUAD_CARD_STYLES,
  button: BUTTON_STYLES,
  badge: BADGE_STYLES,
  input: INPUT_STYLES,
} as const;

// =============================================================================
// ANIMATION & TRANSITION CONSTANTS
// =============================================================================

/**
 * Transition duration constants
 * Based on human perception thresholds for smooth vs instant
 */
export const TRANSITION_DURATIONS = {
  fast: 150,      // 150ms - quick interactions (hover, focus)
  normal: 300,    // 300ms - standard transitions (modal open, slide)
  slow: 500,      // 500ms - deliberate animations (page transitions)
} as const;

/**
 * Easing functions for natural motion
 * Mathematical curves based on cubic Bezier functions
 */
export const EASING_FUNCTIONS = {
  easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',    // Smooth acceleration and deceleration
  easeOut: 'cubic-bezier(0, 0, 0.2, 1)',        // Quick start, smooth end
  easeIn: 'cubic-bezier(0.4, 0, 1, 1)',         // Smooth start, quick end
  linear: 'linear',                              // Constant speed
} as const;

/**
 * Complete transition system
 */
export const TRANSITIONS = {
  duration: TRANSITION_DURATIONS,
  easing: EASING_FUNCTIONS,
} as const;

// =============================================================================
// TYPE EXPORTS
// =============================================================================

/**
 * Type-safe color palette keys
 */
export type CommandColorKey = keyof typeof COMMAND_COLORS;
export type StatusColorKey = keyof typeof STATUS_COLORS;
export type SquadColorKey = keyof typeof SQUAD_COLORS;
export type BackgroundColorKey = keyof typeof BACKGROUND_COLORS;
export type TextColorKey = keyof typeof TEXT_COLORS;

/**
 * Type-safe typography keys
 */
export type FontSizeKey = keyof typeof FONT_SIZES;
export type FontWeightKey = keyof typeof FONT_WEIGHTS;

/**
 * Type-safe component style keys
 */
export type ButtonVariant = keyof typeof BUTTON_STYLES;
export type BadgeVariant = keyof typeof BADGE_STYLES;

/**
 * Complete design system export for easy importing
 * @example import { DESIGN_SYSTEM } from '@/constants/styles';
 */
export const DESIGN_SYSTEM = {
  spacing: SPACING,
  colors: COLORS,
  shadows: SHADOWS,
  typography: TYPOGRAPHY,
  components: COMPONENT_STYLES,
  transitions: TRANSITIONS,
} as const;

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Get squad color by key with type safety
 * @param squadColor - Squad color identifier
 * @returns Hex color code
 */
export function getSquadColor(squadColor: SquadColorKey): string {
  return SQUAD_COLORS[squadColor];
}

/**
 * Get spacing value by key with type safety
 * @param key - Spacing key
 * @returns Spacing value in pixels
 */
export function getSpacing(key: SpacingKey): number {
  return SPACING[key];
}

/**
 * Create CSS transition string from duration and easing
 * @param property - CSS property to transition
 * @param duration - Duration key from TRANSITION_DURATIONS
 * @param easing - Easing function key
 * @returns Complete CSS transition string
 */
export function createTransition(
  property: string,
  duration: keyof typeof TRANSITION_DURATIONS = 'normal',
  easing: keyof typeof EASING_FUNCTIONS = 'easeInOut'
): string {
  return `${property} ${TRANSITION_DURATIONS[duration]}ms ${EASING_FUNCTIONS[easing]}`;
}
