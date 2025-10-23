// Core Types for Foxhole Operations Manager

export type Faction = 'colonial' | 'warden'

export type RoleType = 'tanking' | 'infantry' | 'infantry_medic' | 'artillery' | 'logistics'

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert'

export type OperationStatus = 'draft' | 'open' | 'closed' | 'completed'

export type AssignmentStatus = 'pending' | 'assigned' | 'confirmed' | 'declined'

// User & Regiment Types
export interface User {
  id: string
  discordId: string
  ingameName: string
  rank: string
  regimentTag: string
  regimentId: string
  createdAt: Date
  lastSeen: Date
}

export interface Regiment {
  id: string
  name: string
  tag: string
  discordGuildId: string
  faction: Faction
  memberCount: number
  verified: boolean
}

// Operation Types
export interface Operation {
  id: string
  name: string
  description: string
  scheduledAt: Date
  durationHours: number
  maxParticipants: number
  status: OperationStatus
  createdBy: string
  createdAt: Date
  updatedAt: Date
  roles: OperationRole[]
  signups: OperationSignup[]
}

export interface OperationRole {
  id: string
  operationId: string
  roleType: RoleType
  minRequired: number
  maxCapacity: number
  experienceRequired: ExperienceLevel
}

export interface OperationSignup {
  id: string
  operationId: string
  userId: string
  primaryRole: RoleType
  secondaryRole: RoleType
  experienceLevel: ExperienceLevel
  assignedRole?: RoleType
  assignmentStatus: AssignmentStatus
  signupAt: Date
  assignedAt?: Date
  user?: User
}

// Analytics Types
export interface OperationAnalytics {
  id: string
  operationId: string
  totalSignups: number
  assignmentEfficiency: number
  roleFillRate: Record<RoleType, number>
  regimentParticipation: Record<string, number>
  completionStatus: 'successful' | 'partial' | 'cancelled'
}

export interface UserAnalytics {
  id: string
  userId: string
  operationsSignedUp: number
  operationsAssigned: number
  operationsCompleted: number
  preferredRoles: RoleType[]
  availabilityPattern: Record<string, boolean>
}

// Role Experience Tracking
export interface UserRoleExperience {
  id: string
  userId: string
  roleType: RoleType
  experienceLevel: ExperienceLevel
  operationsCompleted: number
  rating: number
  lastOperation?: Date
}

// API Response Types
export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  hasNext: boolean
  hasPrev: boolean
}

// Form Types
export interface CreateOperationForm {
  name: string
  description: string
  scheduledAt: string
  durationHours: number
  maxParticipants: number
  roles: {
    roleType: RoleType
    minRequired: number
    maxCapacity: number
    experienceRequired: ExperienceLevel
  }[]
}

export interface SignupForm {
  operationId: string
  primaryRole: RoleType
  secondaryRole: RoleType
  experienceLevel: ExperienceLevel
}

// Discord Integration Types
export interface DiscordUser {
  id: string
  username: string
  discriminator: string
  avatar?: string
  email?: string
}

export interface DiscordGuild {
  id: string
  name: string
  icon?: string
  permissions: string
}

// Utility Types
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P]
}

export type RequireField<T, K extends keyof T> = T & Required<Pick<T, K>>

export type CreateType<T> = Omit<T, 'id' | 'createdAt' | 'updatedAt'>

export type UpdateType<T> = Partial<Omit<T, 'id' | 'createdAt'>> & { updatedAt?: Date }