'use client'

/**
 * DraggableParticipant Component
 * Renders a draggable participant card for the unassigned pool
 * @production-ready
 */

import React from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { COLORS } from '@/constants/styles'
import type { Participant } from './types'
import type { Role } from '@/lib/services/role-library-service'

interface DraggableParticipantProps {
  participant: Participant
  hasManagementAccess: boolean
  onRoleChange?: (participantId: number, role: string) => void
  onLeaderToggle?: (participantId: number) => void
  onTapAssign?: (participant: Participant) => void
  isMobile?: boolean
  availableRoles?: Role[]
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

export const DraggableParticipant: React.FC<DraggableParticipantProps> = ({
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
        {hasManagementAccess && (
          <div className="text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity text-xs">
            ⋮⋮
          </div>
        )}

        <div className={`w-5 h-5 rounded-full ${statusConfig.bg} ${statusConfig.color}
          flex items-center justify-center text-xs font-bold flex-shrink-0`}>
          {statusConfig.icon}
        </div>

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

        {participant.isSquadLeader && (
          <div className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
            ⭐
          </div>
        )}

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
