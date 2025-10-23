/**
 * Discord Bot Types for Foxhole Operations Manager
 * Following Forge Protocol v3.0 - Mathematical precision with φ-ratio and Fibonacci sequences
 * TDD-first approach with ancient algorithms for rate limiting
 */

// Mathematical constants for precise rate limiting (15 decimal places minimum)
export const DISCORD_MATHEMATICAL_CONSTANTS = {
  PHI: 1.618033988749895, // Golden ratio
  FIBONACCI: [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987, 1597, 2584, 4181, 6765],
  EULER: 2.718281828459045,
  PI: 3.141592653589793,
} as const

// Discord API Rate Limits (based on 2025 research)
export const DISCORD_RATE_LIMITS = {
  GLOBAL_PER_SECOND: 50,
  PER_BOT_PER_SECOND: 50,
  INTERACTIONS_PER_SECOND: 3000,
  WEBHOOK_PER_SECOND: 5,
  SLASH_COMMAND_CREATE_PER_DAY: 200,
  MAX_REQUESTS_PER_10_MINUTES: 10000, // Before ban
  BAN_DURATION_HOURS: 2, // Typical ban duration
} as const

// Core Bot Configuration
export interface DiscordBotConfig {
  token: string
  applicationId: string
  guildId?: string // For guild-specific commands (instant updates)
  rateLimitConfig: RateLimitConfig
  featureFlags: DiscordFeatureFlags
  tenantId: string // Multi-tenant support
  securityConfig: SecurityConfig
}

export interface DiscordFeatureFlags {
  enableGlobalCommands: boolean
  enableGuildCommands: boolean
  enableSlashCommands: boolean
  enableContextMenuCommands: boolean
  enableMessageComponents: boolean
  enableAutoComplete: boolean
  enableRateLimiting: boolean
  enableAuditLogging: boolean
  enableCircuitBreaker: boolean
  enableMetrics: boolean
}

export interface SecurityConfig {
  enableInputSanitization: boolean
  maxPayloadSize: number
  allowedChannelTypes: string[]
  requiredPermissions: string[]
  auditAllCommands: boolean
  enableThreatDetection: boolean
}

// Slash Command Definitions
export interface SlashCommandDefinition {
  name: string
  description: string
  options?: SlashCommandOption[]
  defaultMemberPermissions?: string
  dmPermission?: boolean
  nsfw?: boolean
  type?: number
  category: 'operation' | 'user' | 'admin' | 'utility'
}

export interface SlashCommandOption {
  type: SlashCommandOptionType
  name: string
  description: string
  required?: boolean
  choices?: SlashCommandChoice[]
  options?: SlashCommandOption[]
  channelTypes?: number[]
  minValue?: number
  maxValue?: number
  minLength?: number
  maxLength?: number
  autocomplete?: boolean
}

export enum SlashCommandOptionType {
  SUB_COMMAND = 1,
  SUB_COMMAND_GROUP = 2,
  STRING = 3,
  INTEGER = 4,
  BOOLEAN = 5,
  USER = 6,
  CHANNEL = 7,
  ROLE = 8,
  MENTIONABLE = 9,
  NUMBER = 10,
  ATTACHMENT = 11,
}

export interface SlashCommandChoice {
  name: string
  value: string | number
}

// Command Interaction Types
export interface CommandInteraction {
  id: string
  type: InteractionType
  data?: {
    id: string
    name: string
    type: number
    options?: InteractionOption[]
    target_id?: string
    resolved?: {
      users?: Record<string, any>
      members?: Record<string, any>
      roles?: Record<string, any>
      channels?: Record<string, any>
      messages?: Record<string, any>
      attachments?: Record<string, any>
    }
  }
  guildId?: string
  channelId: string
  member?: GuildMember
  user?: DiscordUser
  token: string
  version: number
  appPermissions?: string
  locale?: string
  guildLocale?: string
}

export enum InteractionType {
  PING = 1,
  APPLICATION_COMMAND = 2,
  MESSAGE_COMPONENT = 3,
  APPLICATION_COMMAND_AUTOCOMPLETE = 4,
  MODAL_SUBMIT = 5,
}

export interface InteractionOption {
  name: string
  type: SlashCommandOptionType
  value?: any
  options?: InteractionOption[]
  focused?: boolean
}

export interface GuildMember {
  user: DiscordUser
  nick?: string
  avatar?: string
  roles: string[]
  joinedAt: string
  premiumSince?: string
  deaf: boolean
  mute: boolean
  pending?: boolean
  permissions: string
  communicationDisabledUntil?: string
}

export interface DiscordUser {
  id: string
  username: string
  discriminator: string
  avatar?: string
  bot?: boolean
  system?: boolean
  mfaEnabled?: boolean
  banner?: string
  accentColor?: number
  locale?: string
  verified?: boolean
  email?: string
  flags?: number
  premiumType?: number
  publicFlags?: number
}

// Command Response Types
export interface CommandResponse {
  type: InteractionResponseType
  data?: InteractionResponseData
}

export enum InteractionResponseType {
  PONG = 1,
  CHANNEL_MESSAGE_WITH_SOURCE = 4,
  DEFERRED_CHANNEL_MESSAGE_WITH_SOURCE = 5,
  DEFERRED_UPDATE_MESSAGE = 6,
  UPDATE_MESSAGE = 7,
  APPLICATION_COMMAND_AUTOCOMPLETE_RESULT = 8,
  MODAL = 9,
}

export interface InteractionResponseData {
  tts?: boolean
  content?: string
  embeds?: any[]
  allowedMentions?: any
  flags?: number
  components?: any[]
  attachments?: any[]
}

// Rate Limiting with φ-ratio and Fibonacci scaling
export interface RateLimitConfig {
  windowSizeMs: number
  maxRequests: number
  burstCapacity: number // φ-ratio of maxRequests
  refillRate: number // Fibonacci sequence-based refill
  penaltyDurationMs: number
  escalationFactors: number[] // Fibonacci-based escalation
  circuitBreakerConfig: CircuitBreakerConfig
}

export interface CircuitBreakerConfig {
  failureThreshold: number
  recoveryTimeoutMs: number
  halfOpenMaxRequests: number
  monitoringPeriodMs: number
}

export interface RateLimitState {
  userId: string
  guildId?: string
  commandName?: string
  currentTokens: number
  lastRefill: number
  totalRequests: number
  totalRejected: number
  penaltyEndTime?: number
  escalationLevel: number
  windowStart: number
  circuitBreakerState: CircuitBreakerState
}

export enum CircuitBreakerState {
  CLOSED = 'CLOSED',
  OPEN = 'OPEN',
  HALF_OPEN = 'HALF_OPEN',
}

// Bot Metrics and Analytics
export interface DiscordBotMetrics {
  commandsExecuted: number
  commandsRateLimited: number
  errors: number
  uptime: number
  guildCount: number
  userCount: number
  averageResponseTime: number
  rateLimitStatus: {
    global: boolean
    routes: Record<string, boolean>
  }
  mathematicalHealthScore: number // φ-ratio based health score
  fibonacci_performance_index: number
}

// Audit Logging for GDPR Compliance
export interface AuditLogEntry {
  id: string
  timestamp: Date
  tenantId: string
  commandName: string
  userId: string
  guildId?: string
  parameters: Record<string, any>
  executionTimeMs: number
  success: boolean
  errorMessage?: string
  rateLimited: boolean
  ipAddress?: string // For security auditing
  userAgent?: string
  gdprCompliant: boolean
}

// Multi-tenant Command Context
export interface CommandContext {
  interaction: CommandInteraction
  tenant: TenantInfo
  user: User
  guild?: Regiment
  rateLimitState: RateLimitState
  auditLog: AuditLogEntry
  securityContext: SecurityContext
}

export interface TenantInfo {
  id: string
  regimentId: string
  discordGuildId: string
  features: string[]
  rateLimits: RateLimitConfig
  permissions: string[]
}

export interface SecurityContext {
  isAuthenticated: boolean
  permissions: string[]
  roles: string[]
  threatLevel: ThreatLevel
  lastSecurityCheck: Date
}

export enum ThreatLevel {
  NONE = 0,
  LOW = 1,
  MEDIUM = 2,
  HIGH = 3,
  CRITICAL = 4,
}

// Operation-specific Command Types
export interface OperationCommandData {
  name?: string
  description?: string
  scheduledAt?: string
  durationHours?: number
  maxParticipants?: number
  roles?: OperationRoleData[]
}

export interface OperationRoleData {
  roleType: RoleType
  minRequired: number
  maxCapacity: number
  experienceRequired: ExperienceLevel
}

export interface JoinOperationData {
  operationId: string
  primaryRole: RoleType
  secondaryRole?: RoleType
  experienceLevel: ExperienceLevel
}

// Error Handling Types
export interface DiscordBotError {
  code: string
  message: string
  details?: any
  timestamp: Date
  context: {
    commandName?: string
    userId?: string
    guildId?: string
    tenantId?: string
  }
  recoverable: boolean
  retryAfter?: number
}

export enum ErrorCode {
  RATE_LIMITED = 'RATE_LIMITED',
  INVALID_PERMISSIONS = 'INVALID_PERMISSIONS',
  COMMAND_NOT_FOUND = 'COMMAND_NOT_FOUND',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  INTERNAL_ERROR = 'INTERNAL_ERROR',
  TIMEOUT = 'TIMEOUT',
  CIRCUIT_BREAKER_OPEN = 'CIRCUIT_BREAKER_OPEN',
  TENANT_NOT_FOUND = 'TENANT_NOT_FOUND',
  USER_NOT_AUTHENTICATED = 'USER_NOT_AUTHENTICATED',
}

// Testing Types
export interface MockDiscordBot {
  client: MockDiscordClient
  commands: Map<string, SlashCommandDefinition>
  rateLimiter: MockRateLimiter
  metrics: DiscordBotMetrics
}

export interface MockDiscordClient {
  login: jest.Mock
  on: jest.Mock
  rest: MockRestClient
  application: { commands: MockCommandManager }
}

export interface MockRestClient {
  setToken: jest.Mock
  get: jest.Mock
  post: jest.Mock
  put: jest.Mock
  patch: jest.Mock
  delete: jest.Mock
}

export interface MockCommandManager {
  set: jest.Mock
  fetch: jest.Mock
  create: jest.Mock
  edit: jest.Mock
  delete: jest.Mock
}

export interface MockRateLimiter {
  checkLimit: jest.Mock
  recordRequest: jest.Mock
  getState: jest.Mock
  reset: jest.Mock
}

// Import existing types for compatibility
export type {
  Faction,
  RoleType,
  ExperienceLevel,
  User,
  Regiment,
  Operation,
  OperationRole,
  OperationSignup
} from './index'