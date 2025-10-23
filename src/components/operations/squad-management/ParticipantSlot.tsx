'use client'

/**
 * ParticipantSlot Component
 * Renders a single squad slot (filled or empty) with drag-drop support
 * @production-ready
 */

import React from 'react'
import { useDroppable, useSortable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { COLORS } from '@/constants/styles'
import type { Participant, SquadSlot } from './types'

interface ParticipantSlotProps {
  slot: SquadSlot
  participant: Participant | null
  hasManagementAccess: boolean
  onRemoveFromSlot?: (slotId: string) => void
  draggedParticipant?: Participant | null
  squadId?: number
  onRemoveSlot?: (squadId: number, slotId: string) => void
  onEditSlotRole?: (squadId: number, slotId: string, newRole: string) => void
}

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

export const ParticipantSlot: React.FC<ParticipantSlotProps> = ({
  slot,
  participant,
  hasManagementAccess,
  onRemoveFromSlot,
  draggedParticipant,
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
