'use client'

/**
 * Squad Management Tab - Clean Redesign
 * Gaming/Military aesthetic with functional drag-drop
 * Mobile-optimized, real-time ready
 * ~900 lines total (down from 2434)
 */

import React, { useState, useCallback, useEffect, useMemo } from 'react'
import { AutoAssignPreview, type Assignment } from './AutoAssignPreview'
import { motion, AnimatePresence } from 'motion/react'
import { createRoleLibraryService, type Role } from '@/lib/services/role-library-service'
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  closestCenter,
  DragOverEvent,
  useDroppable,
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  SPACING,
  COLORS,
  SHADOWS,
  TYPOGRAPHY,
  COMPONENT_STYLES,
  TRANSITIONS,
  getSquadColor,
  type SquadColorKey,
} from '@/constants/styles'
import { OperationStatusBar } from './squad-management/OperationStatusBar'

// ============================================================================
// TYPES
// ============================================================================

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
  foxholeRank?: FoxholeRank  // Foxhole military rank
  commendCount?: number       // Number of commendations received
  voiceStatus?: {
    isConnected: boolean
    isMuted: boolean
    isSpeaking: boolean
    channel: string | null
  }
}

interface SquadSlot {
  id: string
  role: string
  isCritical: boolean
  order: number
  participantId: number | null
  description?: string
}

interface SquadTemplate {
  id: string
  name: string
  description: string
  category: 'combat' | 'support' | 'specialized' | 'custom'
  slots: Omit<SquadSlot, 'id' | 'participantId'>[]
  minSize: number
  maxSize: number
  icon: string
}

interface Squad {
  id: number
  name: string
  color: SquadColor
  templateId: string
  slots: SquadSlot[]
  isCustomTemplate: boolean
  recommendedMinSize: number
  recommendedOptimalSize: string | number
}

type SquadColor = 'red' | 'blue' | 'green' | 'purple' | 'amber' | 'teal'
type UserRole = 'commander' | 'squad_leader' | 'infantry'

interface SquadManagementTabProps {
  participants: Participant[]
  onParticipantsChange: (participants: Participant[]) => void
  userRole: UserRole
  userSquadId: number | null
  availableTemplates?: SquadTemplate[]
  onManageTemplates?: () => void
}

interface ToastMessage {
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message: string
  action?: {
    label: string
    onClick: () => void
  }
}

// ============================================================================
// CONSTANTS & DESIGN SYSTEM INTEGRATION
// ============================================================================

/**
 * Helper utilities to convert design system values to inline styles or Tailwind
 * Pattern: Design system provides mathematical constants, we apply them consistently
 */
const createButtonStyle = (variant: 'primary' | 'secondary' | 'danger') => {
  const baseStyle = COMPONENT_STYLES.button[variant].base
  return {
    backgroundColor: baseStyle.backgroundColor,
    color: baseStyle.color,
    padding: baseStyle.padding,
    borderRadius: baseStyle.borderRadius,
    fontWeight: baseStyle.fontWeight,
    transition: baseStyle.transition,
  }
}

const createSquadCardStyle = (squadColorKey: SquadColorKey) => {
  const squadColor = getSquadColor(squadColorKey)
  return {
    borderRadius: COMPONENT_STYLES.squadCard.borderRadius,
    padding: COMPONENT_STYLES.squadCard.padding,
    borderLeftWidth: COMPONENT_STYLES.squadCard.borderLeftWidth,
    borderLeftStyle: COMPONENT_STYLES.squadCard.borderLeftStyle,
    borderLeftColor: squadColor,
    backgroundColor: COMPONENT_STYLES.squadCard.backgroundColor,
    boxShadow: COMPONENT_STYLES.squadCard.boxShadow,
  }
}

// Squad color mapping using design system
const SQUAD_COLORS_MAP: Record<SquadColor, SquadColorKey> = {
  red: 'red',
  blue: 'blue',
  green: 'green',
  purple: 'purple',
  amber: 'amber',
  teal: 'cyan',
}

// Legacy type mapping
const getSquadColorStyles = (color: SquadColor) => {
  const squadColorKey = SQUAD_COLORS_MAP[color] || 'blue'
  const hexColor = getSquadColor(squadColorKey)
  return {
    primary: hexColor,
    bg: `bg-${color}-950/50`,
    border: `border-${color}-800/50`,
  }
}

// 15 Core Role Types (Priority Order)
// Critical roles (1-5): Leader, Second-in-Command, Medic, Radio Operator, Engineer
// Standard roles (6-15): Driver, Gunner, Infantry, Support, Specialist, Scout, Anti-Tank, Machine Gunner, Grenadier, Logistics
const CORE_ROLES = {
  LEADER: 'Leader',
  SECOND_IN_COMMAND: 'Second-in-Command',
  MEDIC: 'Medic',
  RADIO_OPERATOR: 'Radio Operator',
  ENGINEER: 'Engineer',
  DRIVER: 'Driver',
  GUNNER: 'Gunner',
  INFANTRY: 'Infantry',
  SUPPORT: 'Support',
  SPECIALIST: 'Specialist',
  SCOUT: 'Scout',
  ANTI_TANK: 'Anti-Tank',
  MACHINE_GUNNER: 'Machine Gunner',
  GRENADIER: 'Grenadier',
  LOGISTICS: 'Logistics',
} as const

const SQUAD_TEMPLATES: Record<string, SquadTemplate> = {
  infantry_assault: {
    id: 'infantry_assault',
    name: 'Infantry Assault',
    description: 'Standard infantry squad for front-line combat operations',
    category: 'combat',
    icon: '🪖',
    minSize: 5,
    maxSize: 8,
    slots: [
      { role: CORE_ROLES.LEADER, isCritical: true, order: 0, description: 'Commands the squad' },
      { role: CORE_ROLES.SECOND_IN_COMMAND, isCritical: true, order: 1, description: 'Deputy leader' },
      { role: CORE_ROLES.MEDIC, isCritical: true, order: 2, description: 'Medical support' },
      { role: CORE_ROLES.RADIO_OPERATOR, isCritical: true, order: 3, description: 'Communications' },
      { role: CORE_ROLES.INFANTRY, isCritical: false, order: 4, description: 'Basic combat' },
      { role: CORE_ROLES.INFANTRY, isCritical: false, order: 5, description: 'Basic combat' },
      { role: CORE_ROLES.SUPPORT, isCritical: false, order: 6, description: 'Assists other roles' },
      { role: CORE_ROLES.SUPPORT, isCritical: false, order: 7, description: 'Assists other roles' },
    ],
  },
  tank_crew: {
    id: 'tank_crew',
    name: 'Tank Crew',
    description: 'Armored vehicle crew with infantry support',
    category: 'specialized',
    icon: '🛡️',
    minSize: 3,
    maxSize: 5,
    slots: [
      { role: CORE_ROLES.LEADER, isCritical: true, order: 0, description: 'Commands tank operations' },
      { role: CORE_ROLES.GUNNER, isCritical: true, order: 1, description: 'Main weapon operator' },
      { role: CORE_ROLES.DRIVER, isCritical: true, order: 2, description: 'Vehicle operator' },
      { role: CORE_ROLES.SUPPORT, isCritical: false, order: 3, description: 'Infantry support' },
      { role: CORE_ROLES.SUPPORT, isCritical: false, order: 4, description: 'Infantry support' },
    ],
  },
  logistics: {
    id: 'logistics',
    name: 'Logistics Squad',
    description: 'Supply and transportation operations',
    category: 'support',
    icon: '📦',
    minSize: 2,
    maxSize: 4,
    slots: [
      { role: CORE_ROLES.LEADER, isCritical: true, order: 0, description: 'Coordinates supply runs' },
      { role: CORE_ROLES.DRIVER, isCritical: true, order: 1, description: 'Vehicle operator' },
      { role: CORE_ROLES.DRIVER, isCritical: false, order: 2, description: 'Vehicle operator' },
      { role: CORE_ROLES.LOGISTICS, isCritical: false, order: 3, description: 'Supply runs' },
    ],
  },
  artillery: {
    id: 'artillery',
    name: 'Artillery Battery',
    description: 'Long-range fire support unit',
    category: 'specialized',
    icon: '💣',
    minSize: 4,
    maxSize: 6,
    slots: [
      { role: CORE_ROLES.LEADER, isCritical: true, order: 0, description: 'Coordinates fire missions' },
      { role: CORE_ROLES.SECOND_IN_COMMAND, isCritical: true, order: 1, description: 'Computes firing solutions' },
      { role: CORE_ROLES.GUNNER, isCritical: false, order: 2, description: 'Artillery operator' },
      { role: CORE_ROLES.GUNNER, isCritical: false, order: 3, description: 'Artillery operator' },
      { role: CORE_ROLES.SUPPORT, isCritical: false, order: 4, description: 'Security & loading' },
      { role: CORE_ROLES.SUPPORT, isCritical: false, order: 5, description: 'Security & loading' },
    ],
  },
  recon: {
    id: 'recon',
    name: 'Recon Squad',
    description: 'Intelligence gathering and forward observation',
    category: 'specialized',
    icon: '🔭',
    minSize: 3,
    maxSize: 5,
    slots: [
      { role: CORE_ROLES.LEADER, isCritical: true, order: 0, description: 'Leads reconnaissance' },
      { role: CORE_ROLES.SCOUT, isCritical: true, order: 1, description: 'Target identification' },
      { role: CORE_ROLES.SCOUT, isCritical: false, order: 2, description: 'Forward observation' },
      { role: CORE_ROLES.RADIO_OPERATOR, isCritical: false, order: 3, description: 'Communications' },
      { role: CORE_ROLES.SCOUT, isCritical: false, order: 4, description: 'Forward observation' },
    ],
  },
  custom: {
    id: 'custom',
    name: 'Custom Squad',
    description: 'Create your own squad structure with custom roles',
    category: 'custom',
    icon: '⚙️',
    minSize: 1,
    maxSize: 999,
    slots: [
      { role: CORE_ROLES.LEADER, isCritical: true, order: 0, description: 'Leads the squad' },
      { role: CORE_ROLES.SUPPORT, isCritical: false, order: 1, description: 'Squad member' },
      { role: CORE_ROLES.SUPPORT, isCritical: false, order: 2, description: 'Squad member' },
    ],
  },
}

const DEFAULT_SQUADS: Squad[] = [
  {
    id: 1,
    name: 'Alpha Squad',
    color: 'red',
    templateId: 'infantry_assault',
    isCustomTemplate: false,
    slots: SQUAD_TEMPLATES.infantry_assault.slots.map((slot, i) => ({
      id: `alpha-slot-${i}`,
      ...slot,
      participantId: null,
    })),
    recommendedMinSize: 8,
    recommendedOptimalSize: '8-12',
  },
  {
    id: 2,
    name: 'Bravo Squad',
    color: 'blue',
    templateId: 'tank_crew',
    isCustomTemplate: false,
    slots: SQUAD_TEMPLATES.tank_crew.slots.map((slot, i) => ({
      id: `bravo-slot-${i}`,
      ...slot,
      participantId: null,
    })),
    recommendedMinSize: 5,
    recommendedOptimalSize: '5-8',
  },
  {
    id: 3,
    name: 'Charlie Squad',
    color: 'green',
    templateId: 'logistics',
    isCustomTemplate: false,
    slots: SQUAD_TEMPLATES.logistics.slots.map((slot, i) => ({
      id: `charlie-slot-${i}`,
      ...slot,
      participantId: null,
    })),
    recommendedMinSize: 5,
    recommendedOptimalSize: '5-10',
  },
]


// Status configuration using design system colors
const STATUS_CONFIG = {
  confirmed: {
    icon: '✓',
    color: 'text-teal-400',
    bg: 'bg-teal-950/30',
    label: 'Confirmed',
    hexColor: COLORS.status.success
  },
  maybe: {
    icon: '?',
    color: 'text-amber-400',
    bg: 'bg-amber-950/30',
    label: 'Maybe',
    hexColor: COLORS.status.warning
  },
  no_show: {
    icon: '✕',
    color: 'text-red-400',
    bg: 'bg-red-950/30',
    label: 'No Show',
    hexColor: COLORS.status.danger
  },
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

const convertTemplateToSquadTemplateFormat = (template: any): SquadTemplate => {
  if (template.criticalRoles) {
    const slots = [
      ...template.criticalRoles.map((role: any) => ({
        role: role.roleType,
        isCritical: true,
        order: 0,
        description: role.description,
      })),
      ...template.recommendedRoles.map((role: any) => ({
        role: role.roleType,
        isCritical: false,
        order: 1,
        description: role.description,
      })),
    ];

    return {
      id: template.id,
      name: template.name,
      description: template.description,
      category: 'combat',
      slots,
      minSize: template.recommendedMinSize || 5,
      maxSize: 100,
      icon: '⚔️',
      recommendedMinSize: template.recommendedMinSize,
      recommendedOptimalSize: template.recommendedOptimalSize,
      isSystemDefault: template.isSystemDefault,
    };
  }

  return template;
};

/**
 * Calculate squad readiness with design system status colors
 * Returns readiness indicators: 🟢 (80%+), 🟡 (50-79%), 🔴 (<50%)
 */
const calculateSquadReadiness = (slots: SquadSlot[], participants: Participant[]) => {
  const criticalSlots = slots.filter(s => s.isCritical)
  const filledCriticalSlots = criticalSlots.filter(s => {
    const participant = participants.find(p => p.id === s.participantId)
    return participant && participant.status === 'confirmed'
  })

  const filledSlots = slots.filter(s => s.participantId !== null).length
  const totalAssigned = filledSlots

  const allCriticalFilled = filledCriticalSlots.length === criticalSlots.length
  const criticalCount = criticalSlots.length
  const criticalFilledCount = filledCriticalSlots.length

  // Calculate readiness percentage
  const readinessPercent = criticalCount > 0 ? (criticalFilledCount / criticalCount) * 100 : 100

  if (allCriticalFilled && criticalCount > 0) {
    return {
      status: 'ready' as const,
      icon: '🟢',
      color: 'text-teal-400',
      label: 'READY',
      hexColor: COLORS.status.success,
      criticalCount,
      criticalFilledCount,
      totalAssigned,
      readinessPercent: 100,
    }
  }
  if (criticalFilledCount === 0 && criticalCount > 0) {
    return {
      status: 'critical' as const,
      icon: '🔴',
      color: 'text-red-400',
      label: 'CRITICAL',
      hexColor: COLORS.status.danger,
      criticalCount,
      criticalFilledCount,
      totalAssigned,
      readinessPercent: 0,
    }
  }
  return {
    status: 'warning' as const,
    icon: '🟡',
    color: 'text-amber-400',
    label: 'WARNING',
    hexColor: COLORS.status.warning,
    criticalCount,
    criticalFilledCount,
    totalAssigned,
    readinessPercent,
  }
}

const getParticipantForSlot = (slotId: string, slot: SquadSlot, participants: Participant[]) => {
  if (!slot.participantId) return null
  return participants.find(p => p.id === slot.participantId) || null
}

// ============================================================================
// SLOT COMPONENTS
// ============================================================================

interface DroppableSlotProps {
  slot: SquadSlot
  participant: Participant | null
  hasManagementAccess: boolean
  onRemoveFromSlot?: (slotId: string) => void
  draggedParticipant?: Participant | null
  allParticipants: Participant[]
  squadId?: number
  onRemoveSlot?: (squadId: number, slotId: string) => void
  onEditSlotRole?: (squadId: number, slotId: string, newRole: string) => void
}

const DroppableSlot: React.FC<DroppableSlotProps> = ({
  slot,
  participant,
  hasManagementAccess,
  onRemoveFromSlot,
  draggedParticipant,
  allParticipants,
  squadId,
  onRemoveSlot,
  onEditSlotRole,
}) => {
  const [isEditingRole, setIsEditingRole] = React.useState(false)
  const [editedRole, setEditedRole] = React.useState(slot.role)
  const { setNodeRef, isOver } = useDroppable({
    id: slot.id,
    data: {
      type: 'slot',
      slotId: slot.id,
      accepts: 'participant',
    },
  })

  const {
    attributes,
    listeners,
    setNodeRef: setDragNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: participant?.id.toString() || slot.id,
    disabled: !participant || !hasManagementAccess,
    data: {
      type: 'participant',
      participantId: participant?.id,
      currentSlotId: slot.id,
    },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const statusConfig = participant ? STATUS_CONFIG[participant.status] : null

  const getCompatibilityColor = (): string => {
    if (!isOver || !draggedParticipant) return ''

    let score = 0
    if (draggedParticipant.preferredRoles && draggedParticipant.preferredRoles.length > 0) {
      const roleIndex = draggedParticipant.preferredRoles.indexOf(slot.role)
      if (roleIndex === 0) score += 10
      else if (roleIndex === 1) score += 5
      else if (roleIndex === 2) score += 2
    }
    if (draggedParticipant.role && draggedParticipant.role === slot.role) score += 10

    if (score >= 10) return 'ring-2 ring-green-500 scale-105'
    if (score >= 3) return 'ring-2 ring-yellow-500 scale-105'
    return 'ring-2 ring-red-500 scale-105'
  }

  return (
    <div
      ref={setNodeRef}
      className={`relative rounded-lg border transition-all duration-200 ${
        slot.isCritical
          ? 'border-red-600/50 bg-red-950/20'
          : 'border-slate-700 bg-slate-800/30'
      } ${getCompatibilityColor()} ${
        !participant && slot.isCritical ? 'animate-pulse' : ''
      }`}
    >
      {participant ? (
        <div
          ref={setDragNodeRef}
          style={style}
          className={`p-2 flex items-center gap-2 text-sm ${
            hasManagementAccess ? 'cursor-grab active:cursor-grabbing' : ''
          }`}
          {...attributes}
          {...listeners}
        >
          {hasManagementAccess && (
            <div className="text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity text-xs">
              ⋮⋮
            </div>
          )}
          <div className={`w-5 h-5 rounded-full ${statusConfig!.bg} ${statusConfig!.color}
            flex items-center justify-center text-xs font-bold flex-shrink-0`}>
            {statusConfig!.icon}
          </div>
          <div className="flex-1 min-w-[100px]">
            <div className="font-medium text-white truncate text-sm">
              {participant.discordName.split('#')[0]}
            </div>
            <div className="text-[10px] text-slate-400">{slot.role}</div>
          </div>
          {participant.isSquadLeader && (
            <div className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
              ⭐
            </div>
          )}
          {hasManagementAccess && onRemoveFromSlot && (
            <button
              onClick={() => onRemoveFromSlot(slot.id)}
              className="text-slate-500 hover:text-red-400 transition-colors text-xs opacity-0 group-hover:opacity-100"
              title="Remove from slot"
            >
              ✕
            </button>
          )}
        </div>
      ) : (
        <div className="p-3 flex items-center justify-between group">
          <div className="flex-1">
            <div className={`text-xs font-bold uppercase ${
              slot.isCritical ? 'text-red-400' : 'text-slate-500'
            }`}>
              {slot.isCritical && '⚠️ '}EMPTY
            </div>
            {isEditingRole && hasManagementAccess ? (
              <input
                type="text"
                value={editedRole}
                onChange={(e) => setEditedRole(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && onEditSlotRole && squadId !== undefined) {
                    onEditSlotRole(squadId, slot.id, editedRole)
                    setIsEditingRole(false)
                  }
                  if (e.key === 'Escape') {
                    setEditedRole(slot.role)
                    setIsEditingRole(false)
                  }
                }}
                onBlur={() => {
                  if (onEditSlotRole && squadId !== undefined) {
                    onEditSlotRole(squadId, slot.id, editedRole)
                  }
                  setIsEditingRole(false)
                }}
                className="bg-slate-700 border border-slate-600 rounded px-2 py-1 text-white text-[11px] w-full mt-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                autoFocus
              />
            ) : (
              <div
                className={`text-[11px] text-slate-400 mt-1 ${
                  hasManagementAccess ? 'cursor-pointer hover:text-blue-400' : ''
                }`}
                onClick={() => hasManagementAccess && setIsEditingRole(true)}
              >
                {slot.role}
              </div>
            )}
            {slot.description && (
              <div className="text-[10px] text-slate-500 mt-0.5">{slot.description}</div>
            )}
          </div>
          {hasManagementAccess && onRemoveSlot && squadId !== undefined && (
            <button
              onClick={() => onRemoveSlot(squadId, slot.id)}
              className="text-slate-500 hover:text-red-400 transition-colors text-sm opacity-0 group-hover:opacity-100 ml-2"
              title="Remove slot"
            >
              ×
            </button>
          )}
        </div>
      )}
    </div>
  )
}

// ============================================================================
// DRAGGABLE PARTICIPANT CARD
// ============================================================================

interface DraggableParticipantProps {
  participant: Participant
  hasManagementAccess: boolean
  onRoleChange?: (participantId: number, role: string) => void
  onLeaderToggle?: (participantId: number) => void
  onTapAssign?: (participant: Participant) => void
  isMobile?: boolean
  availableRoles?: Role[]
}

const DraggableParticipant: React.FC<DraggableParticipantProps> = ({
  participant,
  hasManagementAccess,
  onRoleChange,
  onLeaderToggle,
  onTapAssign,
  isMobile,
  availableRoles = [],
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: participant.id.toString(),
    disabled: !hasManagementAccess,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const statusConfig = STATUS_CONFIG[participant.status]

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        minHeight: isMobile ? '56px' : '48px',
      }}
      className={`group relative rounded-lg border border-slate-700 bg-slate-800/50 backdrop-blur-sm min-w-[280px] text-sm
        ${hasManagementAccess ? (isMobile ? 'cursor-pointer active:scale-[0.98]' : 'cursor-grab active:cursor-grabbing') : 'cursor-default'}
        ${isDragging ? 'ring-2 ring-blue-500' : ''}
        transition-all duration-200 hover:border-slate-600`}
      onClick={(e) => {
        if (isMobile && hasManagementAccess && onTapAssign) {
          e.stopPropagation()
          onTapAssign(participant)
        }
      }}
      {...(isMobile ? {} : attributes)}
      {...(isMobile ? {} : listeners)}
    >
      <div className="p-3 flex items-center gap-2">
        {/* Drag Handle */}
        {hasManagementAccess && (
          <div className="text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity text-xs">
            ⋮⋮
          </div>
        )}

        {/* Status Indicator */}
        <div className={`w-5 h-5 rounded-full ${statusConfig.bg} ${statusConfig.color}
          flex items-center justify-center text-xs font-bold flex-shrink-0`}>
          {statusConfig.icon}
        </div>

        {/* Participant Info */}
        <div className="flex-1 min-w-[100px]">
          <div className="flex items-center gap-1.5">
            <span className="font-medium text-white truncate">
              {participant.discordName.split('#')[0]}
            </span>
            {participant.foxholeRank && (
              <span
                className="text-[10px] px-1 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 flex-shrink-0"
                title={`${participant.foxholeRank}${participant.commendCount ? ` (${participant.commendCount} commends)` : ''}`}
              >
                {participant.foxholeRank}
              </span>
            )}
          </div>
          {participant.role && (
            <div className="text-[11px] text-slate-400">{participant.role}</div>
          )}
          {participant.preferredRoles && participant.preferredRoles.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1">
              {participant.preferredRoles.slice(0, 3).map((role, idx) => (
                <span
                  key={idx}
                  className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30"
                  title={`Preferred role ${idx + 1}`}
                >
                  {role}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Squad Leader Badge */}
        {participant.isSquadLeader && (
          <div className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
            ⭐
          </div>
        )}

        {/* Role Selector (Commander/Squad Leader only) */}
        {hasManagementAccess && onRoleChange && (
          <select
            value={participant.role || ''}
            onChange={(e) => onRoleChange(participant.id, e.target.value)}
            onClick={(e) => e.stopPropagation()}
            className="text-[11px] bg-slate-700 border border-slate-600 rounded px-1.5 py-0.5 text-white
              hover:bg-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">No Role</option>
            {availableRoles.map(role => (
              <option key={role.id} value={role.name}>{role.name}</option>
            ))}
          </select>
        )}
      </div>
    </div>
  )
}

// ============================================================================
// DROPPABLE SQUAD ZONE
// ============================================================================

interface DroppableSquadZoneProps {
  squadId: number | string
  children: React.ReactNode
  isOver: boolean
}

const DroppableSquadZone: React.FC<DroppableSquadZoneProps> = ({ squadId, children, isOver }) => {
  const { setNodeRef, isOver: isOverDrop } = useDroppable({
    id: typeof squadId === 'number' ? `squad-${squadId}` : squadId
  })

  return (
    <div
      ref={setNodeRef}
      className={`min-h-[200px] transition-all duration-200 ${(isOver || isOverDrop) ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-slate-900' : ''}`}
    >
      {children}
    </div>
  )
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function SquadManagementTab({
  participants,
  onParticipantsChange,
  userRole,
  userSquadId,
  availableTemplates,
  onManageTemplates,
}: SquadManagementTabProps) {
  // Device detection
  const [isMobile, setIsMobile] = useState(false)
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768)
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // Use provided templates or fall back to defaults
  const squadTemplates = useMemo(() => {
    if (availableTemplates && availableTemplates.length > 0) {
      const templatesMap: Record<string, SquadTemplate> = {};
      availableTemplates.forEach(template => {
        const converted = convertTemplateToSquadTemplateFormat(template);
        templatesMap[template.id!] = converted;
      });
      return templatesMap;
    }
    return SQUAD_TEMPLATES;
  }, [availableTemplates])

  // State
  const [squads, setSquads] = useState<Squad[]>(DEFAULT_SQUADS)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [overId, setOverId] = useState<string | null>(null)
  const [toastMessage, setToastMessage] = useState<ToastMessage | null>(null)
  const [editingSquadId, setEditingSquadId] = useState<number | null>(null)
  const [editingName, setEditingName] = useState('')
  const [showTemplateModal, setShowTemplateModal] = useState(false)
  const [showCustomBuilder, setShowCustomBuilder] = useState(false)
  const [customSlots, setCustomSlots] = useState<Omit<SquadSlot, 'id' | 'participantId'>[]>([
    { role: CORE_ROLES.LEADER, isCritical: true, order: 0, description: 'Leads the squad' },
    { role: CORE_ROLES.SUPPORT, isCritical: false, order: 1, description: 'Squad member' },
    { role: CORE_ROLES.SUPPORT, isCritical: false, order: 2, description: 'Squad member' },
  ])

  // Mobile bottom sheet state
  const [selectedParticipant, setSelectedParticipant] = useState<Participant | null>(null)
  const [bottomSheetOpen, setBottomSheetOpen] = useState(false)

  // Undo system
  const [history, setHistory] = useState<Squad[][]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)

  // Auto-assign preview state
  const [showAutoAssignPreview, setShowAutoAssignPreview] = useState(false)
  const [previewAssignments, setPreviewAssignments] = useState<Assignment[]>([])
  const [previewWarnings, setPreviewWarnings] = useState<string[]>([])

  // Status bar details toggle
  const [showDetails, setShowDetails] = useState(true)


  // Role library state
  const [availableRoles, setAvailableRoles] = useState<Role[]>([])
  const roleLibraryService = useMemo(
    () => createRoleLibraryService({ tenantId: 'default', userId: 'system' }),
    []
  )

  // Load roles from RoleLibraryService
  useEffect(() => {
    const loadRoles = async () => {
      const roles = await roleLibraryService.getAll()
      setAvailableRoles(roles)
    }
    loadRoles()

    // Listen for role changes
    const handleRolesChanged = () => {
      loadRoles()
    }
    window.addEventListener('rolesChanged', handleRolesChanged)
    return () => window.removeEventListener('rolesChanged', handleRolesChanged)
  }, [roleLibraryService])

  // Migration: Convert existing participant.squadId to slot assignments
  useEffect(() => {
    const assignedParticipants = participants.filter(p => p.squadId !== null)

    if (assignedParticipants.length > 0) {
      setSquads(prevSquads => {
        return prevSquads.map(squad => {
          const squadParticipants = assignedParticipants.filter(p => p.squadId === squad.id)

          if (squadParticipants.length === 0) return squad

          let updatedSlots = [...squad.slots]

          squadParticipants.forEach(participant => {
            // Skip if already assigned
            if (updatedSlots.some(s => s.participantId === participant.id)) return

            // Try to find matching role slot first
            let targetSlotIndex = updatedSlots.findIndex(
              s => s.participantId === null && s.role === participant.role
            )

            // If no matching role, find first empty slot
            if (targetSlotIndex === -1) {
              targetSlotIndex = updatedSlots.findIndex(s => s.participantId === null)
            }

            // Assign participant to slot
            if (targetSlotIndex !== -1) {
              updatedSlots[targetSlotIndex] = {
                ...updatedSlots[targetSlotIndex],
                participantId: participant.id,
              }
            }
          })

          return { ...squad, slots: updatedSlots }
        })
      })
    }
  }, [participants])

  // Drag sensors - reduced delay for mobile responsiveness
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: isMobile ? 250 : 500,
        tolerance: 8,
      },
    })
  )

  // Access control
  const hasManagementAccess = userRole === 'commander' ||
    (userRole === 'squad_leader' && activeId !== null)

  // Derived data
  const getAssignedParticipantIds = useCallback(() => {
    const assignedIds = new Set<number>()
    squads.forEach(squad => {
      if (squad.slots && Array.isArray(squad.slots)) {
        squad.slots.forEach(slot => {
          if (slot.participantId !== null) {
            assignedIds.add(slot.participantId)
          }
        })
      }
    })
    return assignedIds
  }, [squads])

  const assignedParticipantIds = getAssignedParticipantIds()
  const unassignedParticipants = participants.filter(p => !assignedParticipantIds.has(p.id))
  const activeParticipant = activeId
    ? participants.find(p => p.id.toString() === activeId)
    : null

  // ============================================================================
  // DRAG & DROP HANDLERS
  // ============================================================================

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveId(event.active.id.toString())
  }, [])

  const handleDragOver = useCallback((event: DragOverEvent) => {
    setOverId(event.over?.id.toString() || null)
  }, [])

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event

    setActiveId(null)
    setOverId(null)

    if (!over) return

    const activeId = active.id.toString()
    const overId = over.id.toString()

    // Same position - no action needed
    if (activeId === overId) return

    const activeParticipantId = parseInt(activeId)
    const participant = participants.find(p => p.id === activeParticipantId)

    if (!participant) return

    // Save to history
    setHistory(prev => [...prev.slice(0, historyIndex + 1), squads])
    setHistoryIndex(prev => prev + 1)

    // CASE 1: Dropped on unassigned pool
    if (overId === 'unassigned') {
      const updatedSquads = squads.map(squad => ({
        ...squad,
        slots: squad.slots.map(slot =>
          slot.participantId === activeParticipantId
            ? { ...slot, participantId: null }
            : slot
        ),
      }))
      setSquads(updatedSquads)
      setToastMessage({
        type: 'success',
        title: 'Unassigned',
        message: `${participant.discordName.split('#')[0]} removed from squad`,
      })
      setTimeout(() => setToastMessage(null), 3000)
      return
    }

    // Find source slot
    let sourceSlot: SquadSlot | null = null
    let sourceSquad: Squad | null = null
    for (const squad of squads) {
      const slot = squad.slots.find(s => s.participantId === activeParticipantId)
      if (slot) {
        sourceSlot = slot
        sourceSquad = squad
        break
      }
    }

    // CASE 2: Check if dropped on another participant (filled slot)
    const overParticipantId = parseInt(overId)
    if (!isNaN(overParticipantId)) {
      // Find the slot containing the over participant
      let targetSlot: SquadSlot | null = null
      let targetSquad: Squad | null = null
      for (const squad of squads) {
        const slot = squad.slots.find(s => s.participantId === overParticipantId)
        if (slot) {
          targetSlot = slot
          targetSquad = squad
          break
        }
      }

      if (targetSlot && targetSquad) {
        // CASE 2a: Same squad - reorder
        if (sourceSquad && sourceSquad.id === targetSquad.id && sourceSlot) {
          const sourceIndex = targetSquad.slots.findIndex(s => s.id === sourceSlot.id)
          const targetIndex = targetSquad.slots.findIndex(s => s.id === targetSlot.id)

          const updatedSquads = squads.map(squad => {
            if (squad.id === targetSquad.id) {
              const newSlots = [...squad.slots]
              const [movedSlot] = newSlots.splice(sourceIndex, 1)
              newSlots.splice(targetIndex, 0, movedSlot)
              return { ...squad, slots: newSlots }
            }
            return squad
          })

          setSquads(updatedSquads)
          setToastMessage({
            type: 'success',
            title: 'Reordered',
            message: `${participant.discordName.split('#')[0]} moved within ${targetSquad.name}`,
          })
        } else {
          // CASE 2b: Different squad - swap participants
          const updatedSquads = squads.map(squad => {
            if (sourceSquad && squad.id === sourceSquad.id) {
              return {
                ...squad,
                slots: squad.slots.map(slot =>
                  slot.id === sourceSlot!.id
                    ? { ...slot, participantId: overParticipantId }
                    : slot
                ),
              }
            }
            if (squad.id === targetSquad!.id) {
              return {
                ...squad,
                slots: squad.slots.map(slot =>
                  slot.id === targetSlot!.id
                    ? { ...slot, participantId: activeParticipantId }
                    : slot
                ),
              }
            }
            return squad
          })

          setSquads(updatedSquads)
          setToastMessage({
            type: 'success',
            title: 'Swapped',
            message: `${participant.discordName.split('#')[0]} ↔ ${participants.find(p => p.id === overParticipantId)?.discordName.split('#')[0]}`,
          })
        }
      }
      setTimeout(() => setToastMessage(null), 3000)
      return
    }

    // CASE 3: Dropped on empty slot
    let targetSlot: SquadSlot | null = null
    let targetSquad: Squad | null = null
    for (const squad of squads) {
      const slot = squad.slots.find(s => s.id === overId)
      if (slot) {
        targetSlot = slot
        targetSquad = squad
        break
      }
    }

    if (targetSlot && targetSquad) {
      const updatedSquads = squads.map(squad => {
        if (squad.id === targetSquad.id) {
          return {
            ...squad,
            slots: squad.slots.map(slot =>
              slot.id === targetSlot.id
                ? { ...slot, participantId: activeParticipantId }
                : slot.participantId === activeParticipantId
                ? { ...slot, participantId: null }
                : slot
            ),
          }
        } else {
          return {
            ...squad,
            slots: squad.slots.map(slot =>
              slot.participantId === activeParticipantId
                ? { ...slot, participantId: null }
                : slot
            ),
          }
        }
      })

      setSquads(updatedSquads)
      setToastMessage({
        type: 'success',
        title: 'Assigned',
        message: `${participant.discordName.split('#')[0]} → ${targetSquad.name} (${targetSlot.role})`,
      })
    }

    setTimeout(() => setToastMessage(null), 3000)
  }, [participants, squads, historyIndex])

  const handleDragCancel = useCallback(() => {
    setActiveId(null)
    setOverId(null)
  }, [])

  // ============================================================================
  // SQUAD MANAGEMENT HANDLERS
  // ============================================================================

  const handleCreateSquad = useCallback(() => {
    setShowTemplateModal(true)
  }, [])

  const handleTemplateSelect = useCallback((templateId: string) => {
    const template = squadTemplates[templateId]
    if (!template) return

    if (templateId === 'custom') {
      setShowTemplateModal(false)
      setCustomSlots(template.slots.map(s => ({ ...s })))
      setShowCustomBuilder(true)
      return
    }

    const nextId = Math.max(0, ...squads.map(s => s.id)) + 1
    const colors: SquadColor[] = ['red', 'blue', 'green', 'purple', 'orange', 'teal']
    const usedColors = squads.map(s => s.color)
    const availableColor = colors.find(c => !usedColors.includes(c)) || 'purple'

    const slots: SquadSlot[] = template.slots.map((slotTemplate, index) => ({
      id: `squad-${nextId}-slot-${index}`,
      role: slotTemplate.role,
      isCritical: slotTemplate.isCritical,
      order: slotTemplate.order,
      participantId: null,
      description: slotTemplate.description,
    }))

    const newSquad: Squad = {
      id: nextId,
      name: `${template.name} ${nextId}`,
      color: availableColor,
      templateId: template.id,
      slots: slots,
      isCustomTemplate: false,
      recommendedMinSize: template.recommendedMinSize || template.minSize || 5,
      recommendedOptimalSize: template.recommendedOptimalSize || template.maxSize || '5-8',
    }

    setSquads(prev => [...prev, newSquad])
    setShowTemplateModal(false)

    setToastMessage({
      type: 'success',
      title: 'Squad Created',
      message: `${newSquad.name} created with ${slots.length} slots (${slots.filter(s => s.isCritical).length} critical)`,
    })
    setTimeout(() => setToastMessage(null), 3000)
  }, [squads])

  const handleDeleteSquad = useCallback((squadId: number) => {
    // Move all members to unassigned
    const updatedParticipants = participants.map(p =>
      p.squadId === squadId ? { ...p, squadId: null } : p
    )
    onParticipantsChange(updatedParticipants)

    // Remove squad
    setSquads(prev => prev.filter(s => s.id !== squadId))

    setToastMessage({
      type: 'info',
      title: 'Squad Deleted',
      message: 'Members moved to unassigned',
    })
    setTimeout(() => setToastMessage(null), 3000)
  }, [participants, onParticipantsChange])

  const handleSquadNameEdit = useCallback((squadId: number, currentName: string) => {
    setEditingSquadId(squadId)
    setEditingName(currentName)
  }, [])

  const handleSquadNameSave = useCallback((squadId: number) => {
    if (editingName.trim()) {
      setSquads(prev => prev.map(s =>
        s.id === squadId ? { ...s, name: editingName.trim() } : s
      ))
    }
    setEditingSquadId(null)
    setEditingName('')
  }, [editingName])

  const handleCustomSlotAdd = useCallback(() => {
    setCustomSlots(prev => [
      ...prev,
      { role: 'New Role', isCritical: false, order: prev.length }
    ])
  }, [])

  const handleCustomSlotRemove = useCallback((index: number) => {
    if (customSlots.length <= 1) {
      setToastMessage({
        type: 'warning',
        title: 'Cannot Remove',
        message: 'Squad must have at least one slot',
      })
      setTimeout(() => setToastMessage(null), 3000)
      return
    }
    setCustomSlots(prev => prev.filter((_, i) => i !== index).map((s, i) => ({ ...s, order: i })))
  }, [customSlots.length])

  const handleCustomSlotUpdate = useCallback((index: number, field: 'role' | 'isCritical', value: string | boolean) => {
    setCustomSlots(prev => prev.map((s, i) =>
      i === index ? { ...s, [field]: value } : s
    ))
  }, [])

  const handleCreateCustomSquad = useCallback(() => {
    const nextId = Math.max(0, ...squads.map(s => s.id)) + 1
    const colors: SquadColor[] = ['red', 'blue', 'green', 'purple', 'orange', 'teal']
    const usedColors = squads.map(s => s.color)
    const availableColor = colors.find(c => !usedColors.includes(c)) || 'purple'

    const slots: SquadSlot[] = customSlots.map((slotTemplate, index) => ({
      id: `squad-${nextId}-slot-${index}`,
      role: slotTemplate.role,
      isCritical: slotTemplate.isCritical,
      order: slotTemplate.order,
      participantId: null,
      description: slotTemplate.description,
    }))

    const newSquad: Squad = {
      id: nextId,
      name: `Custom Squad ${nextId}`,
      color: availableColor,
      templateId: 'custom',
      slots: slots,
      isCustomTemplate: true,
      recommendedMinSize: slots.length,
      recommendedOptimalSize: `${slots.length}-${slots.length + 3}`,
    }

    setSquads(prev => [...prev, newSquad])
    setShowCustomBuilder(false)

    setToastMessage({
      type: 'success',
      title: 'Custom Squad Created',
      message: `Squad created with ${slots.length} custom slots`,
    })
    setTimeout(() => setToastMessage(null), 3000)
  }, [customSlots, squads])

  const handleAddSlotToSquad = useCallback((squadId: number) => {
    setSquads(prev => prev.map(squad => {
      if (squad.id === squadId) {
        const newSlotOrder = squad.slots.length
        const newSlotId = `squad-${squadId}-slot-${newSlotOrder}`
        const newSlot: SquadSlot = {
          id: newSlotId,
          role: 'New Role',
          isCritical: false,
          order: newSlotOrder,
          participantId: null,
        }
        return {
          ...squad,
          slots: [...squad.slots, newSlot],
        }
      }
      return squad
    }))

    setToastMessage({
      type: 'success',
      title: 'Slot Added',
      message: 'New slot added to squad',
    })
    setTimeout(() => setToastMessage(null), 3000)
  }, [])

  const handleExpandSquad = useCallback((squadId: number) => {
    const squad = squads.find(s => s.id === squadId)
    if (!squad) return

    const template = squadTemplates[squad.templateId]
    const baseRole = template?.slots[0]?.role || 'Infantry'

    setSquads(prev => prev.map(s => {
      if (s.id === squadId) {
        const startOrder = s.slots.length
        const newSlots: SquadSlot[] = Array.from({ length: 3 }, (_, i) => ({
          id: `squad-${squadId}-slot-${startOrder + i}`,
          role: baseRole,
          isCritical: false,
          order: startOrder + i,
          participantId: null,
        }))
        return {
          ...s,
          slots: [...s.slots, ...newSlots],
        }
      }
      return s
    }))

    setToastMessage({
      type: 'success',
      title: 'Squad Expanded',
      message: `Added 3 slots to ${squad.name}`,
    })
    setTimeout(() => setToastMessage(null), 3000)
  }, [squads, squadTemplates])

  const handleRemoveSlotFromSquad = useCallback((squadId: number, slotId: string) => {
    const squad = squads.find(s => s.id === squadId)
    if (!squad) return

    if (squad.slots.length <= 1) {
      setToastMessage({
        type: 'warning',
        title: 'Cannot Remove',
        message: 'Squad must have at least one slot',
      })
      setTimeout(() => setToastMessage(null), 3000)
      return
    }

    const slot = squad.slots.find(s => s.id === slotId)
    if (slot?.participantId !== null) {
      setToastMessage({
        type: 'warning',
        title: 'Slot Occupied',
        message: 'Remove participant before deleting slot',
      })
      setTimeout(() => setToastMessage(null), 3000)
      return
    }

    setSquads(prev => prev.map(squad => {
      if (squad.id === squadId) {
        return {
          ...squad,
          slots: squad.slots.filter(s => s.id !== slotId).map((s, idx) => ({ ...s, order: idx })),
        }
      }
      return squad
    }))

    setToastMessage({
      type: 'success',
      title: 'Slot Removed',
      message: 'Slot removed from squad',
    })
    setTimeout(() => setToastMessage(null), 3000)
  }, [squads])

  const handleEditSlotRole = useCallback((squadId: number, slotId: string, newRole: string) => {
    setSquads(prev => prev.map(squad => {
      if (squad.id === squadId) {
        return {
          ...squad,
          slots: squad.slots.map(slot =>
            slot.id === slotId ? { ...slot, role: newRole } : slot
          ),
        }
      }
      return squad
    }))
  }, [])

  // ============================================================================
  // PARTICIPANT MANAGEMENT HANDLERS
  // ============================================================================

  const handleRoleChange = useCallback((participantId: number, role: string) => {
    const updatedParticipants = participants.map(p =>
      p.id === participantId ? { ...p, role: role || null } : p
    )
    onParticipantsChange(updatedParticipants)
  }, [participants, onParticipantsChange])

  const handleLeaderToggle = useCallback((participantId: number, squadId: number) => {
    const updatedParticipants = participants.map(p => {
      // Remove leader from all members of this squad
      if (p.squadId === squadId && p.isSquadLeader) {
        return { ...p, isSquadLeader: false }
      }
      // Set new leader
      if (p.id === participantId) {
        return { ...p, isSquadLeader: true }
      }
      return p
    })
    onParticipantsChange(updatedParticipants)
  }, [participants, onParticipantsChange])

  // ============================================================================
  // AUTO-ASSIGN LOGIC
  // ============================================================================

  const generateReasoning = (participant: Participant, slot: SquadSlot, score: number): string[] => {
    const reasons: string[] = []
    let hasRoleMatch = false

    if (participant.preferredRoles && participant.preferredRoles.length > 0) {
      const roleIndex = participant.preferredRoles.indexOf(slot.role)
      if (roleIndex === 0) {
        reasons.push(`Primary role match (${slot.role})`)
        hasRoleMatch = true
      } else if (roleIndex === 1) {
        reasons.push(`Secondary role match (${slot.role})`)
        hasRoleMatch = true
      } else if (roleIndex === 2) {
        reasons.push(`Tertiary role match (${slot.role})`)
        hasRoleMatch = true
      }
    }

    if (participant.role && participant.role === slot.role) {
      reasons.push(`Current role match (${slot.role})`)
      hasRoleMatch = true
    }

    if (participant.foxholeRank) {
      const commendStr = participant.commendCount ? ` - ${participant.commendCount} commends` : ''
      const getRankVersatility = (rank: FoxholeRank): number => {
        const map: Record<string, number> = {
          'Private': 1, 'LCpl': 1.5, 'Corporal': 2, 'Sergeant': 3, 'SSgt': 3.5,
          'WO2': 4, 'WO1': 4, 'OCdt': 4, 'Lieutenant': 4, 'Captain': 5,
          'Major': 6, 'LtCol': 7, 'Colonel': 8, 'Brigadier': 9, 'MajGen': 9,
          'LtGen': 10, 'FM': 10,
        }
        return map[rank] || 1
      }
      const versatility = getRankVersatility(participant.foxholeRank)

      if (slot.isCritical && !hasRoleMatch && versatility >= 5) {
        reasons.push(`${participant.foxholeRank}${commendStr} - High rank can fill critical role`)
      } else {
        reasons.push(`Rank: ${participant.foxholeRank}${commendStr}`)
      }
    }

    if (participant.experience !== undefined) {
      if (participant.experience >= 800) {
        reasons.push(`High experience (${participant.experience})`)
      } else if (participant.experience >= 500) {
        reasons.push(`Mid experience (${participant.experience})`)
      } else {
        reasons.push(`Experience: ${participant.experience}`)
      }
    }

    if (slot.isCritical) {
      reasons.push('Critical slot priority')
    }

    if (participant.isSquadLeader) {
      reasons.push('Leadership experience')
    }

    return reasons
  }

  const handleAutoAssign = useCallback(() => {
    const assignedIds = getAssignedParticipantIds()
    const unassigned = participants.filter(
      p => !assignedIds.has(p.id) && p.status === 'confirmed'
    )

    if (unassigned.length === 0) {
      setToastMessage({
        type: 'warning',
        title: 'No Participants',
        message: 'All confirmed participants are already assigned',
      })
      setTimeout(() => setToastMessage(null), 3000)
      return
    }

    if (squads.length === 0) {
      setToastMessage({
        type: 'warning',
        title: 'No Squads',
        message: 'Create squads before auto-assigning',
      })
      setTimeout(() => setToastMessage(null), 3000)
      return
    }

    interface SlotAssignment {
      squadId: number
      slotId: string
      slot: SquadSlot
      squadName: string
    }

    const emptySlots: SlotAssignment[] = []
    squads.forEach(squad => {
      squad.slots.forEach(slot => {
        if (slot.participantId === null) {
          emptySlots.push({
            squadId: squad.id,
            slotId: slot.id,
            slot,
            squadName: squad.name,
          })
        }
      })
    })

    if (emptySlots.length === 0) {
      setToastMessage({
        type: 'warning',
        title: 'All Slots Filled',
        message: 'All squad slots are already filled',
      })
      setTimeout(() => setToastMessage(null), 3000)
      return
    }

    emptySlots.sort((a, b) => {
      if (a.slot.isCritical !== b.slot.isCritical) {
        return b.slot.isCritical ? 1 : -1
      }
      return a.squadId - b.squadId
    })

    const getRankVersatility = (rank?: FoxholeRank): number => {
      if (!rank) return 1
      const versatilityMap: Record<string, number> = {
        'Private': 1,
        'LCpl': 1.5,
        'Corporal': 2,
        'Sergeant': 3,
        'SSgt': 3.5,
        'WO2': 4,
        'WO1': 4,
        'OCdt': 4,
        'Lieutenant': 4,
        'Captain': 5,
        'Major': 6,
        'LtCol': 7,
        'Colonel': 8,
        'Brigadier': 9,
        'MajGen': 9,
        'LtGen': 10,
        'FM': 10,
      }
      return versatilityMap[rank] || 1
    }

    const scoreMatch = (participant: Participant, slot: SquadSlot): number => {
      let score = 0
      let hasRoleMatch = false

      if (participant.preferredRoles && participant.preferredRoles.length > 0) {
        const roleIndex = participant.preferredRoles.indexOf(slot.role)
        if (roleIndex === 0) {
          score += 10
          hasRoleMatch = true
        } else if (roleIndex === 1) {
          score += 5
          hasRoleMatch = true
        } else if (roleIndex === 2) {
          score += 2
          hasRoleMatch = true
        }
      }

      if (participant.role && participant.role === slot.role) {
        score += 10
        hasRoleMatch = true
      }

      const versatility = getRankVersatility(participant.foxholeRank)
      score += versatility

      if (slot.isCritical && !hasRoleMatch && versatility >= 5) {
        score += 8
      }

      if (slot.isCritical) {
        score += 5
      }

      if (participant.experience && participant.experience >= 800) {
        score += 3
      } else if (participant.experience && participant.experience >= 500) {
        score += 1
      }

      if (participant.status === 'confirmed') {
        score += 2
      }

      if (participant.isSquadLeader) {
        score += 1
      }

      return score
    }

    const assignments: Assignment[] = []
    const unassignedCopy = [...unassigned]
    const warnings: string[] = []

    emptySlots.forEach(slotAssignment => {
      if (unassignedCopy.length === 0) return

      const scoredParticipants = unassignedCopy.map(p => ({
        participant: p,
        score: scoreMatch(p, slotAssignment.slot),
      }))

      scoredParticipants.sort((a, b) => b.score - a.score)

      const bestMatch = scoredParticipants[0]
      if (bestMatch && bestMatch.score > 0) {
        const squad = squads.find(s => s.id === slotAssignment.squadId)!

        assignments.push({
          participant: bestMatch.participant,
          squad,
          slot: slotAssignment.slot,
          score: bestMatch.score,
          reasoning: generateReasoning(bestMatch.participant, slotAssignment.slot, bestMatch.score),
        })

        const idx = unassignedCopy.findIndex(p => p.id === bestMatch.participant.id)
        if (idx !== -1) {
          unassignedCopy.splice(idx, 1)
        }
      } else if (slotAssignment.slot.isCritical) {
        warnings.push(`Critical slot remains unfilled: ${slotAssignment.squadName} - ${slotAssignment.slot.role}`)
      }
    })

    if (unassignedCopy.length > 0) {
      warnings.push(`${unassignedCopy.length} participants remain unassigned`)
    }

    const criticalRoles = [CORE_ROLES.MEDIC, CORE_ROLES.LEADER, CORE_ROLES.ANTI_TANK]
    criticalRoles.forEach(role => {
      const hasRole = assignments.some(a => a.slot.role === role)
      if (!hasRole) {
        const emptySlot = emptySlots.find(s => s.slot.role === role)
        if (emptySlot) {
          warnings.push(`No ${role} assigned - operation capability may be reduced`)
        }
      }
    })

    setPreviewAssignments(assignments)
    setPreviewWarnings(warnings)
    setShowAutoAssignPreview(true)
  }, [participants, squads, getAssignedParticipantIds, generateReasoning])

  const handleAcceptAutoAssign = useCallback((assignments: Assignment[]) => {
    const updatedSquads = [...squads]
    let assignedCount = 0

    assignments.forEach(assignment => {
      const squadIndex = updatedSquads.findIndex(s => s.id === assignment.squad.id)
      if (squadIndex !== -1) {
        const slotIndex = updatedSquads[squadIndex].slots.findIndex(
          s => s.id === assignment.slot.id
        )
        if (slotIndex !== -1) {
          updatedSquads[squadIndex].slots[slotIndex].participantId = assignment.participant.id
          assignedCount++
        }
      }
    })

    setSquads(updatedSquads)
    setShowAutoAssignPreview(false)

    setToastMessage({
      type: 'success',
      title: 'Auto-Assigned',
      message: `${assignedCount} participants assigned to best-matching slots`,
    })
    setTimeout(() => setToastMessage(null), 3000)
  }, [squads])

  const handleRejectAutoAssign = useCallback(() => {
    setShowAutoAssignPreview(false)
    setPreviewAssignments([])
    setPreviewWarnings([])
  }, [])

  const handleEditAutoAssign = useCallback((assignments: Assignment[]) => {
    setShowAutoAssignPreview(false)
    setToastMessage({
      type: 'info',
      title: 'Edit Mode',
      message: 'Review assignments below and manually adjust as needed',
    })
    setTimeout(() => setToastMessage(null), 3000)
  }, [])

  // ============================================================================
  // UNDO/REDO
  // ============================================================================

  const handleUndo = useCallback(() => {
    if (historyIndex >= 0) {
      setSquads(history[historyIndex])
      setHistoryIndex(prev => prev - 1)
    }
  }, [history, historyIndex])

  const canUndo = historyIndex >= 0


  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: `${SPACING.md}px` }}>
        {/* Operation Status Bar */}
        <OperationStatusBar
          squads={squads}
          participants={participants}
          onAutoAssign={handleAutoAssign}
          onGetParticipants={() => {
            showToast('info', 'Share your operation link to get more participants')
          }}
          onToggleDetails={() => setShowDetails(!showDetails)}
          showDetails={showDetails}
          onCreateSquad={handleCreateSquad}
          onManageTemplates={onManageTemplates}
          onUndo={handleUndo}
          canUndo={canUndo}
          userRole={userRole}
        />

        {/* Mobile Instructions */}
        {isMobile && unassignedParticipants.length > 0 && (
          <div className="bg-blue-950/30 border border-blue-700/50 rounded-lg p-3 flex items-center gap-3">
            <div className="text-2xl">👆</div>
            <div className="text-sm text-blue-200">
              <strong>Tap</strong> a participant to assign them to a squad
            </div>
          </div>
        )}

        {/* Unassigned Pool and Squad Cards - Collapsible */}
        {showDetails && (
          <>
            {/* Unassigned Pool */}
            <DroppableSquadZone squadId="unassigned" isOver={overId === 'unassigned'}>
          {unassignedParticipants.length === 0 ? (
            <div className="rounded-lg border-2 border-dashed border-amber-600/50 bg-amber-950/10 backdrop-blur-sm p-6">
              <div className="flex flex-col items-center justify-center text-center">
                <div className="text-3xl mb-2">📥</div>
                <div className="text-sm font-semibold text-amber-300">Unassigned Pool</div>
                <div className="text-xs text-amber-300/70 mt-1">Drop here to unassign participants</div>
              </div>
            </div>
          ) : unassignedParticipants.length <= 2 ? (
            /* Compact Inline Mode for 1-2 people */
            <div className="rounded-lg border border-amber-600/50 bg-amber-950/20 backdrop-blur-sm p-3">
              <div className="flex items-center gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <div className="text-lg">📥</div>
                  <span className="font-semibold text-white text-sm">Unassigned</span>
                  <div className="px-2 py-0.5 rounded-full bg-amber-600/30 text-amber-300 font-bold text-xs border border-amber-600/50">
                    {unassignedParticipants.length}
                  </div>
                </div>
                <SortableContext
                  items={unassignedParticipants.map(p => p.id.toString())}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="flex gap-2 flex-1">
                    {unassignedParticipants.map(participant => (
                      <DraggableParticipant
                        key={participant.id}
                        participant={participant}
                        hasManagementAccess={hasManagementAccess}
                        onRoleChange={handleRoleChange}
                        onTapAssign={(p) => {
                          setSelectedParticipant(p)
                          setBottomSheetOpen(true)
                        }}
                        isMobile={isMobile}
                        availableRoles={availableRoles}
                      />
                    ))}
                  </div>
                </SortableContext>
              </div>
            </div>
          ) : (
            /* Full Header Mode for 3+ people */
            <div className="rounded-xl border border-amber-600/50 bg-amber-950/20 backdrop-blur-sm overflow-hidden">
              <div className="bg-slate-900/80 border-b border-amber-600/30 p-3">
                <div className="flex items-center gap-3">
                  <div className="text-xl">📥</div>
                  <h3 className="font-semibold text-white">Unassigned Pool</h3>
                  <div className="px-2 py-0.5 rounded-full bg-amber-600/30 text-amber-300 font-bold text-xs border border-amber-600/50">
                    {unassignedParticipants.length}
                  </div>
                  <div className="text-[11px] text-amber-300/70 ml-2">← Drag to squads</div>
                </div>
              </div>
              <div className="p-3">
                <SortableContext
                  items={unassignedParticipants.map(p => p.id.toString())}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-2">
                    {unassignedParticipants.map(participant => (
                      <DraggableParticipant
                        key={participant.id}
                        participant={participant}
                        hasManagementAccess={hasManagementAccess}
                        onRoleChange={handleRoleChange}
                        onTapAssign={(p) => {
                          setSelectedParticipant(p)
                          setBottomSheetOpen(true)
                        }}
                        isMobile={isMobile}
                        availableRoles={availableRoles}
                      />
                    ))}
                  </div>
                </SortableContext>
              </div>
            </div>
          )}
        </DroppableSquadZone>

            {/* Squad Cards View */}
            <div
              className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-[repeat(auto-fit,minmax(380px,1fr))]'}`}
              style={{ gap: `${SPACING.md}px` }}
            >
            {/* Squad Cards */}
            {squads.map((squad) => {
                const readiness = calculateSquadReadiness(squad.slots, participants)
                const squadColor = getSquadColorStyles(squad.color)
                const squadColorKey = SQUAD_COLORS_MAP[squad.color] || 'blue'
                const squadHexColor = getSquadColor(squadColorKey)
                const isUserSquad = squad.id === userSquadId
                const hasSquadAccess = userRole === 'commander' ||
                  (userRole === 'squad_leader' && isUserSquad)
                const template = squadTemplates[squad.templateId]

                // Infantry can only see their own squad
                if (userRole === 'infantry' && !isUserSquad) return null

                return (
                  <DroppableSquadZone
                    key={squad.id}
                    squadId={squad.id}
                    isOver={overId === `squad-${squad.id}`}
                  >
                    <div
                      className={`${squadColor.border} ${squadColor.bg} ${
                        readiness.status === 'critical' ? 'ring-2 ring-red-500 ring-offset-2 ring-offset-slate-900' : ''
                      }`}
                      style={{
                        borderRadius: COMPONENT_STYLES.squadCard.borderRadius,
                        borderLeftWidth: COMPONENT_STYLES.squadCard.borderLeftWidth,
                        borderLeftStyle: COMPONENT_STYLES.squadCard.borderLeftStyle,
                        borderLeftColor: squadHexColor,
                        backgroundColor: COMPONENT_STYLES.squadCard.backgroundColor,
                        boxShadow: COMPONENT_STYLES.squadCard.boxShadow,
                        overflow: 'visible',
                        position: 'relative',
                        backdropFilter: 'blur(8px)',
                        transition: `all ${TRANSITIONS.duration.normal}ms ${TRANSITIONS.easing.easeInOut}`,
                      }}
                    >
                      {/* Critical Badge - Floating & Pulsing */}
                      {readiness.status === 'critical' && (
                        <div className="absolute -top-2 -right-2 z-10 animate-pulse">
                          <div
                            style={{
                              ...COMPONENT_STYLES.badge.status,
                              backgroundColor: COLORS.status.danger,
                              color: COLORS.text.primary,
                              borderRadius: '9999px',
                              boxShadow: SHADOWS.hover,
                              border: `2px solid ${COLORS.background.primary}`,
                            }}
                          >
                            ⚠️ CRITICAL
                          </div>
                        </div>
                      )}

                      {/* Squad Header */}
                      <div
                        style={{
                          backgroundColor: 'rgba(15, 23, 42, 0.5)',
                          borderBottom: `1px solid ${COLORS.background.tertiary}`,
                          padding: `${SPACING.md}px`,
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginBottom: `${SPACING.sm}px`,
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: `${SPACING.md}px`,
                            }}
                          >
                            <span
                              className={readiness.color}
                              style={{
                                fontSize: TYPOGRAPHY.size['2xl'],
                              }}
                            >
                              {readiness.icon}
                            </span>

                            {editingSquadId === squad.id ? (
                              <input
                                type="text"
                                value={editingName}
                                onChange={(e) => setEditingName(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleSquadNameSave(squad.id)
                                  if (e.key === 'Escape') setEditingSquadId(null)
                                }}
                                onBlur={() => handleSquadNameSave(squad.id)}
                                style={{
                                  ...COMPONENT_STYLES.input.text,
                                  fontWeight: TYPOGRAPHY.weight.bold,
                                  fontSize: TYPOGRAPHY.size.xl,
                                }}
                                autoFocus
                              />
                            ) : (
                              <h3
                                style={{
                                  fontWeight: TYPOGRAPHY.weight.bold,
                                  fontSize: TYPOGRAPHY.size['2xl'],
                                  color: COLORS.text.primary,
                                  cursor: hasSquadAccess ? 'pointer' : 'default',
                                  transition: `color ${TRANSITIONS.duration.fast}ms ${TRANSITIONS.easing.easeInOut}`,
                                }}
                                className={hasSquadAccess ? 'hover:text-blue-400' : ''}
                                onClick={() => hasSquadAccess && handleSquadNameEdit(squad.id, squad.name)}
                              >
                                {squad.name}
                              </h3>
                            )}

                            <div
                              style={{
                                ...COMPONENT_STYLES.badge.status,
                                backgroundColor: COLORS.background.tertiary,
                                color: COLORS.text.primary,
                                borderRadius: '9999px',
                              }}
                            >
                              {squad.slots.filter(s => s.participantId !== null).length}
                            </div>
                          </div>

                          {userRole === 'commander' && (
                            <button
                              onClick={() => handleDeleteSquad(squad.id)}
                              style={{
                                color: COLORS.text.muted,
                                padding: `${SPACING.xs}px`,
                                transition: `color ${TRANSITIONS.duration.fast}ms ${TRANSITIONS.easing.easeInOut}`,
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                              }}
                              className="hover:text-red-400"
                              title="Delete squad"
                            >
                              🗑️
                            </button>
                          )}
                        </div>

                        {/* Template Info */}
                        {template && (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: `${SPACING.sm}px`,
                              fontSize: TYPOGRAPHY.size.xs,
                              color: COLORS.text.muted,
                              marginTop: `${SPACING.xs}px`,
                            }}
                          >
                            <span
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: `${SPACING.xs}px`,
                              }}
                            >
                              {template.icon || '🎯'} {template.name}
                            </span>
                          </div>
                        )}

                        {/* Readiness Indicator */}
                        <div
                          className={readiness.color}
                          style={{
                            fontSize: TYPOGRAPHY.size.xs,
                            fontWeight: TYPOGRAPHY.weight.bold,
                            textTransform: 'uppercase',
                            letterSpacing: '0.05em',
                            marginTop: `${SPACING.xs}px`,
                          }}
                        >
                          {readiness.label}
                        </div>

                        {/* Squad Status Summary with Size Info */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: `${SPACING.md}px`,
                            marginTop: `${SPACING.sm}px`,
                            fontSize: TYPOGRAPHY.size.xs,
                          }}
                        >
                          <span
                            style={{
                              color: readiness.criticalFilledCount === readiness.criticalCount
                                ? COLORS.status.success
                                : COLORS.status.danger,
                            }}
                          >
                            {readiness.criticalFilledCount}/{readiness.criticalCount} critical
                          </span>
                          <span style={{ color: COLORS.text.muted }}>
                            {squad.slots.filter(s => s.participantId !== null).length}/{squad.slots.length} filled
                          </span>
                        </div>

                        {/* Size Guidance and Warnings */}
                        {(squad.recommendedMinSize || squad.recommendedOptimalSize) && (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: `${SPACING.sm}px`,
                              fontSize: TYPOGRAPHY.size.xs,
                              marginTop: `${SPACING.sm}px`,
                            }}
                          >
                            <span style={{ color: COLORS.text.muted }}>
                              {readiness.totalAssigned}/{squad.recommendedOptimalSize}
                            </span>
                            {readiness.totalAssigned < squad.recommendedMinSize && (
                              <span
                                style={{
                                  color: COLORS.status.warning,
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: `${SPACING.xs}px`,
                                }}
                              >
                                ⚠️ Under min
                              </span>
                            )}
                            {typeof squad.recommendedOptimalSize === 'string' &&
                             squad.recommendedOptimalSize.includes('-') &&
                             readiness.totalAssigned > parseInt(squad.recommendedOptimalSize.split('-')[1]) && (
                              <span
                                style={{
                                  color: COLORS.status.info,
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: `${SPACING.xs}px`,
                                }}
                              >
                                Over optimal
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Squad Slots */}
                      <div
                        style={{
                          padding: `${SPACING.md}px`,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: `${SPACING.sm}px`,
                          maxHeight: '600px',
                          overflowY: 'auto',
                        }}
                      >
                        <SortableContext
                          items={squad.slots.map(s => s.participantId?.toString() || s.id)}
                          strategy={verticalListSortingStrategy}
                        >
                          {squad.slots.map(slot => {
                            const participant = getParticipantForSlot(slot.id, slot, participants)
                            return (
                              <DroppableSlot
                                key={slot.id}
                                slot={slot}
                                participant={participant}
                                hasManagementAccess={hasSquadAccess}
                                draggedParticipant={activeParticipant}
                                allParticipants={participants}
                                squadId={squad.id}
                                onRemoveSlot={handleRemoveSlotFromSquad}
                                onEditSlotRole={handleEditSlotRole}
                                onRemoveFromSlot={(slotId) => {
                                  const updatedSquads = squads.map(s => {
                                    if (s.id === squad.id) {
                                      return {
                                        ...s,
                                        slots: s.slots.map(sl =>
                                          sl.id === slotId ? { ...sl, participantId: null } : sl
                                        ),
                                      }
                                    }
                                    return s
                                  })
                                  setSquads(updatedSquads)
                                }}
                              />
                            )
                          })}
                        </SortableContext>

                        {hasSquadAccess && (
                          <>
                            <button
                              onClick={() => handleAddSlotToSquad(squad.id)}
                              style={{
                                width: '100%',
                                marginTop: `${SPACING.sm}px`,
                                padding: `${SPACING.sm}px`,
                                border: `2px dashed ${COLORS.background.tertiary}`,
                                borderRadius: COMPONENT_STYLES.button.secondary.base.borderRadius,
                                color: COLORS.text.muted,
                                backgroundColor: 'transparent',
                                fontWeight: TYPOGRAPHY.weight.medium,
                                fontSize: TYPOGRAPHY.size.sm,
                                transition: `all ${TRANSITIONS.duration.fast}ms ${TRANSITIONS.easing.easeInOut}`,
                                cursor: 'pointer',
                              }}
                              className="hover:border-blue-500 hover:text-blue-400"
                            >
                              + Add Slot
                            </button>
                            {squad.slots.every(s => s.participantId !== null) && (
                              <button
                                onClick={() => handleExpandSquad(squad.id)}
                                style={{
                                  width: '100%',
                                  marginTop: `${SPACING.sm}px`,
                                  padding: `${SPACING.sm}px`,
                                  backgroundColor: 'rgba(59, 130, 246, 0.2)',
                                  border: `1px solid rgba(59, 130, 246, 0.5)`,
                                  borderRadius: COMPONENT_STYLES.button.primary.base.borderRadius,
                                  color: '#93C5FD',
                                  fontWeight: TYPOGRAPHY.weight.medium,
                                  fontSize: TYPOGRAPHY.size.sm,
                                  transition: `all ${TRANSITIONS.duration.fast}ms ${TRANSITIONS.easing.easeInOut}`,
                                  cursor: 'pointer',
                                }}
                                className="hover:bg-blue-600/30 hover:text-blue-200"
                              >
                                ⚡ Expand Squad (+3)
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </DroppableSquadZone>
                )
            })}
            </div>
          </>
        )}

        {/* Drag Overlay */}
        <DragOverlay>
          {activeParticipant && (
            <div className="opacity-90 scale-105">
              <DraggableParticipant
                participant={activeParticipant}
                hasManagementAccess={true}
                isMobile={isMobile}
                availableRoles={availableRoles}
              />
            </div>
          )}
        </DragOverlay>

        {/* Toast Notifications */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 100 }}
              className="fixed top-6 right-6 z-50 max-w-sm"
            >
              <div className={`rounded-lg border backdrop-blur-md p-4 shadow-2xl ${
                toastMessage.type === 'success' ? 'bg-teal-950/90 border-teal-700' :
                toastMessage.type === 'error' ? 'bg-red-950/90 border-red-700' :
                toastMessage.type === 'warning' ? 'bg-amber-950/90 border-amber-700' :
                'bg-blue-950/90 border-blue-700'
              }`}>
                <div className="flex items-start gap-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold ${
                    toastMessage.type === 'success' ? 'bg-teal-600 text-white' :
                    toastMessage.type === 'error' ? 'bg-red-600 text-white' :
                    toastMessage.type === 'warning' ? 'bg-amber-600 text-white' :
                    'bg-blue-600 text-white'
                  }`}>
                    {toastMessage.type === 'success' ? '✓' :
                     toastMessage.type === 'error' ? '✕' :
                     toastMessage.type === 'warning' ? '!' : 'i'}
                  </div>
                  <div className="flex-1">
                    <div className="font-bold text-white">{toastMessage.title}</div>
                    <div className="text-sm text-slate-300 mt-1">{toastMessage.message}</div>
                    {toastMessage.action && (
                      <button
                        onClick={toastMessage.action.onClick}
                        className="mt-2 px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded text-sm font-semibold transition-colors"
                      >
                        {toastMessage.action.label}
                      </button>
                    )}
                  </div>
                  <button
                    onClick={() => setToastMessage(null)}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    ✕
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Custom Slot Builder Modal */}
        <AnimatePresence>
          {showCustomBuilder && (
            <motion.div
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCustomBuilder(false)}
            >
              <motion.div
                className="bg-slate-900 rounded-xl border border-slate-700 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-6 border-b border-slate-700">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-white">⚙️ Build Custom Squad</h2>
                      <p className="text-slate-400 text-sm mt-1">Configure roles and slots for your custom squad</p>
                    </div>
                    <button
                      onClick={() => setShowCustomBuilder(false)}
                      className="text-slate-400 hover:text-white transition-colors text-2xl leading-none"
                    >
                      ×
                    </button>
                  </div>
                </div>

                <div className="p-6 space-y-3">
                  {customSlots.map((slot, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-3 bg-slate-800 border border-slate-700 rounded-lg"
                    >
                      <div className="text-slate-500 text-xs">⋮⋮</div>

                      <div className="flex-1 flex items-center gap-3">
                        <input
                          type="text"
                          value={slot.role}
                          onChange={(e) => handleCustomSlotUpdate(index, 'role', e.target.value)}
                          placeholder="Role name"
                          className="flex-1 bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />

                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={slot.isCritical}
                            onChange={(e) => handleCustomSlotUpdate(index, 'isCritical', e.target.checked)}
                            className="w-4 h-4 rounded border-slate-600 text-red-600 focus:ring-red-500"
                          />
                          <span className={`text-sm whitespace-nowrap ${slot.isCritical ? 'text-red-400 font-semibold' : 'text-slate-400'}`}>
                            Critical
                          </span>
                        </label>
                      </div>

                      <button
                        onClick={() => handleCustomSlotRemove(index)}
                        className="text-slate-500 hover:text-red-400 transition-colors"
                        title="Remove slot"
                      >
                        ×
                      </button>
                    </div>
                  ))}

                  <button
                    onClick={handleCustomSlotAdd}
                    className="w-full py-3 border-2 border-dashed border-slate-700 hover:border-blue-500 rounded-lg text-slate-400 hover:text-blue-400 transition-colors font-medium"
                  >
                    + Add Slot
                  </button>
                </div>

                <div className="p-6 border-t border-slate-700 flex items-center justify-between">
                  <div className="text-sm text-slate-400">
                    {customSlots.length} slot{customSlots.length !== 1 ? 's' : ''} • {customSlots.filter(s => s.isCritical).length} critical
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowCustomBuilder(false)}
                      className="px-4 py-2 rounded-lg border border-slate-700 text-slate-400 hover:text-white hover:border-slate-600 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleCreateCustomSquad}
                      disabled={customSlots.length === 0}
                      className="px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:text-slate-500 text-white font-semibold transition-colors"
                    >
                      Create Squad
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Bottom Sheet for Tap-Select-Assign */}
        <AnimatePresence>
          {bottomSheetOpen && selectedParticipant && isMobile && (
            <>
              <motion.div
                data-testid="backdrop"
                className="fixed inset-0 bg-black/60 z-40"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => {
                  setBottomSheetOpen(false)
                  setSelectedParticipant(null)
                }}
              />
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-labelledby="bottom-sheet-title"
                className="fixed bottom-0 left-0 right-0 bg-slate-900 border-t-2 border-slate-700 rounded-t-3xl z-50 max-h-[80vh] overflow-y-auto"
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              >
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 id="bottom-sheet-title" className="text-xl font-bold text-white">
                      Assign "{selectedParticipant.discordName.split('#')[0]}"
                    </h3>
                    <button
                      onClick={() => {
                        setBottomSheetOpen(false)
                        setSelectedParticipant(null)
                      }}
                      className="text-slate-400 hover:text-white transition-colors text-2xl leading-none"
                    >
                      ×
                    </button>
                  </div>

                  {/* Find current assignment */}
                  {(() => {
                    let currentSquad: Squad | null = null
                    let currentSlot: SquadSlot | null = null

                    for (const squad of squads) {
                      const slot = squad.slots.find(s => s.participantId === selectedParticipant.id)
                      if (slot) {
                        currentSquad = squad
                        currentSlot = slot
                        break
                      }
                    }

                    if (currentSquad) {
                      return (
                        <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
                          <div className="text-sm text-slate-400 mb-2">Currently assigned to:</div>
                          <div className="font-bold text-white">
                            {currentSquad.name} - {currentSlot?.role}
                          </div>
                          <button
                            onClick={() => {
                              const updatedSquads = squads.map(squad => ({
                                ...squad,
                                slots: squad.slots.map(slot =>
                                  slot.participantId === selectedParticipant.id
                                    ? { ...slot, participantId: null }
                                    : slot
                                ),
                              }))
                              setSquads(updatedSquads)
                              setBottomSheetOpen(false)
                              setSelectedParticipant(null)
                              setToastMessage({
                                type: 'success',
                                title: 'Unassigned',
                                message: `${selectedParticipant.discordName.split('#')[0]} removed from squad`,
                              })
                              setTimeout(() => setToastMessage(null), 3000)
                            }}
                            className="mt-3 w-full py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-colors"
                            style={{ minHeight: '48px' }}
                          >
                            Unassign
                          </button>
                        </div>
                      )
                    }

                    return (
                      <div className="space-y-3">
                        {squads.map(squad => {
                          const emptySlots = squad.slots.filter(s => s.participantId === null)
                          const hasEmptySlots = emptySlots.length > 0

                          return (
                            <div key={squad.id} className="bg-slate-800 border border-slate-700 rounded-lg p-4">
                              <div className="flex items-center gap-2 mb-3">
                                <h4 className="font-bold text-white">{squad.name}</h4>
                                {hasEmptySlots ? (
                                  <div className="px-2 py-0.5 rounded-full bg-slate-700 text-slate-300 text-xs">
                                    {emptySlots.length} open
                                  </div>
                                ) : (
                                  <div className="px-2 py-0.5 rounded-full bg-amber-700/30 text-amber-300 text-xs">
                                    Full
                                  </div>
                                )}
                              </div>
                              <div className="space-y-2">
                                {hasEmptySlots ? (
                                  emptySlots.map(slot => (
                                  <button
                                    key={slot.id}
                                    onClick={() => {
                                      const updatedSquads = squads.map(s => {
                                        if (s.id === squad.id) {
                                          return {
                                            ...s,
                                            slots: s.slots.map(sl =>
                                              sl.id === slot.id
                                                ? { ...sl, participantId: selectedParticipant.id }
                                                : sl
                                            ),
                                          }
                                        }
                                        return s
                                      })
                                      setSquads(updatedSquads)
                                      setBottomSheetOpen(false)
                                      setSelectedParticipant(null)
                                      setToastMessage({
                                        type: 'success',
                                        title: 'Assigned',
                                        message: `${selectedParticipant.discordName.split('#')[0]} → ${squad.name} (${slot.role})`,
                                      })
                                      setTimeout(() => setToastMessage(null), 3000)
                                    }}
                                    className={`w-full py-3 px-4 text-left rounded-lg transition-colors font-medium ${
                                      slot.isCritical
                                        ? 'bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-600/50'
                                        : 'bg-slate-700 hover:bg-slate-600 text-white'
                                    }`}
                                    style={{ minHeight: '48px' }}
                                  >
                                    {slot.role} {slot.isCritical && '⚠️'}
                                  </button>
                                ))
                                ) : (
                                  <div className="w-full py-3 px-4 rounded-lg bg-amber-900/20 border border-amber-700/30 text-amber-300 text-sm">
                                    Squad is full. Expand the squad first to add more slots.
                                  </div>
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )
                  })()}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Template Selection Modal */}
        <AnimatePresence>
          {showTemplateModal && (
            <motion.div
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowTemplateModal(false)}
            >
              <motion.div
                className="bg-slate-900 rounded-xl border border-slate-700 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-6 border-b border-slate-700">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-white">Select Squad Template</h2>
                    <button
                      onClick={() => setShowTemplateModal(false)}
                      className="text-slate-400 hover:text-white transition-colors text-2xl leading-none"
                    >
                      ×
                    </button>
                  </div>
                  <p className="text-slate-400 text-sm mt-2">Choose a template to define the squad structure and roles</p>
                </div>

                <div className="p-6 grid gap-4 md:grid-cols-2">
                  {Object.values(squadTemplates).map((template) => (
                    <button
                      key={template.id}
                      onClick={() => handleTemplateSelect(template.id)}
                      className="relative text-left bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:border-slate-600 rounded-lg p-4 transition-all hover:scale-[1.02] group"
                    >
                      {template.isSystemDefault && (
                        <div className="absolute top-2 right-2 px-2 py-1 bg-amber-600/20 border border-amber-500/30 rounded text-[10px] text-amber-400 font-bold">
                          SYSTEM
                        </div>
                      )}

                      <div className="flex items-start gap-3 mb-3">
                        <div className="text-3xl">{template.icon || '🎯'}</div>
                        <div className="flex-1">
                          <h3 className="font-bold text-white text-lg group-hover:text-blue-400 transition-colors">
                            {template.name}
                          </h3>
                          <p className="text-xs text-slate-400 capitalize">{template.category || 'custom'}</p>
                        </div>
                      </div>

                      <p className="text-sm text-slate-300 mb-3">{template.description}</p>

                      <div className="flex items-center gap-4 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <span className="text-red-400">●</span>
                          {template.slots.filter(s => s.isCritical).length} critical
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="text-slate-500">●</span>
                          {template.slots.filter(s => !s.isCritical).length} standard
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="text-slate-400">●</span>
                          {template.slots.length} total slots
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-1">
                        {template.slots.slice(0, 5).map((slot, idx) => (
                          <span
                            key={idx}
                            className={`text-[10px] px-2 py-0.5 rounded ${
                              slot.isCritical
                                ? 'bg-red-900/30 text-red-400 border border-red-800/50'
                                : 'bg-slate-700 text-slate-400'
                            }`}
                          >
                            {slot.role}
                          </span>
                        ))}
                        {template.slots.length > 5 && (
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-700 text-slate-400">
                            +{template.slots.length - 5} more
                          </span>
                        )}
                      </div>

                      {(template.recommendedMinSize || template.recommendedOptimalSize) && (
                        <div className="flex items-center gap-2 text-xs text-slate-400 mt-2">
                          <span>
                            Recommended: {template.recommendedMinSize} - {template.recommendedOptimalSize}
                          </span>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Auto-Assign Preview Modal */}
      <AutoAssignPreview
        isOpen={showAutoAssignPreview}
        assignments={previewAssignments}
        warnings={previewWarnings}
        onAccept={handleAcceptAutoAssign}
        onReject={handleRejectAutoAssign}
        onEdit={handleEditAutoAssign}
      />
    </DndContext>
  )
}

export { SquadManagementTab }
