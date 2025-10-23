/**
 * Squad Management Types
 * Shared types for squad management components
 * @production-ready
 */

import type { SquadColorKey } from '@/constants/styles'

export type FoxholeRank =
  | 'Private'
  | 'LCpl'
  | 'Corporal'
  | 'Sergeant'
  | 'SSgt'
  | 'WO2'
  | 'WO1'
  | 'OCdt'
  | 'Lieutenant'
  | 'Captain'
  | 'Major'
  | 'LtCol'
  | 'Colonel'
  | 'Brigadier'
  | 'MajGen'
  | 'LtGen'
  | 'FM'

export interface Participant {
  id: number
  discordId?: string
  discordName: string
  status: 'confirmed' | 'maybe' | 'no_show'
  squadId: number | null
  role: string | null
  preferredRoles?: string[]
  isSquadLeader?: boolean
  experience?: number
  leadership?: number
  joinedAt: string
  foxholeRank?: FoxholeRank
  commendCount?: number
  voiceStatus?: {
    isConnected: boolean
    isMuted: boolean
    isSpeaking: boolean
    channel: string | null
  }
}

export interface SquadSlot {
  id: string
  role: string
  isCritical: boolean
  order: number
  participantId: number | null
  description?: string
}

export interface SquadTemplate {
  id: string
  name: string
  description: string
  category: 'combat' | 'support' | 'specialized' | 'custom'
  slots: Omit<SquadSlot, 'id' | 'participantId'>[]
  minSize: number
  maxSize: number
  icon: string
  recommendedMinSize?: number
  recommendedOptimalSize?: string | number
  isSystemDefault?: boolean
}

export interface Squad {
  id: number
  name: string
  color: SquadColor
  templateId: string
  slots: SquadSlot[]
  isCustomTemplate: boolean
  recommendedMinSize: number
  recommendedOptimalSize: string | number
}

export type SquadColor = 'red' | 'blue' | 'green' | 'purple' | 'amber' | 'teal'
export type UserRole = 'commander' | 'squad_leader' | 'infantry'

export interface ToastMessage {
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message: string
  action?: {
    label: string
    onClick: () => void
  }
}

export interface SquadReadiness {
  status: 'ready' | 'warning' | 'critical'
  icon: string
  color: string
  label: string
  hexColor: string
  criticalCount: number
  criticalFilledCount: number
  totalAssigned: number
  readinessPercent: number
}
