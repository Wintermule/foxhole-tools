'use client'

/**
 * UnassignedPool Component
 * Renders the unassigned participants pool with 3 display modes
 * @production-ready
 */

import React from 'react'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { DraggableParticipant } from './DraggableParticipant'
import type { Participant } from './types'
import type { Role } from '@/lib/services/role-library-service'

interface UnassignedPoolProps {
  participants: Participant[]
  hasManagementAccess: boolean
  isMobile: boolean
  onRoleChange: (participantId: number, role: string) => void
  onTapAssign: (participant: Participant) => void
  availableRoles: Role[]
}

export const UnassignedPool: React.FC<UnassignedPoolProps> = ({
  participants,
  hasManagementAccess,
  isMobile,
  onRoleChange,
  onTapAssign,
  availableRoles,
}) => {
  if (participants.length === 0) {
    return (
      <div className="rounded-lg border-2 border-dashed border-amber-600/50 bg-amber-950/10 backdrop-blur-sm p-6">
        <div className="flex flex-col items-center justify-center text-center">
          <div className="text-3xl mb-2">📥</div>
          <div className="text-sm font-semibold text-amber-300">Unassigned Pool</div>
          <div className="text-xs text-amber-300/70 mt-1">Drop here to unassign participants</div>
        </div>
      </div>
    )
  }

  if (participants.length <= 2) {
    return (
      <div className="rounded-lg border border-amber-600/50 bg-amber-950/20 backdrop-blur-sm p-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="text-lg">📥</div>
            <span className="font-semibold text-white text-sm">Unassigned</span>
            <div className="px-2 py-0.5 rounded-full bg-amber-600/30 text-amber-300 font-bold text-xs border border-amber-600/50">
              {participants.length}
            </div>
          </div>
          <SortableContext
            items={participants.map(p => p.id.toString())}
            strategy={verticalListSortingStrategy}
          >
            <div className="flex gap-2 flex-1">
              {participants.map(participant => (
                <DraggableParticipant
                  key={participant.id}
                  participant={participant}
                  hasManagementAccess={hasManagementAccess}
                  onRoleChange={onRoleChange}
                  onTapAssign={onTapAssign}
                  isMobile={isMobile}
                  availableRoles={availableRoles}
                />
              ))}
            </div>
          </SortableContext>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-amber-600/50 bg-amber-950/20 backdrop-blur-sm overflow-hidden">
      <div className="bg-slate-900/80 border-b border-amber-600/30 p-3">
        <div className="flex items-center gap-3">
          <div className="text-xl">📥</div>
          <h3 className="font-semibold text-white">Unassigned Pool</h3>
          <div className="px-2 py-0.5 rounded-full bg-amber-600/30 text-amber-300 font-bold text-xs border border-amber-600/50">
            {participants.length}
          </div>
          <div className="text-[11px] text-amber-300/70 ml-2">← Drag to squads</div>
        </div>
      </div>
      <div className="p-3">
        <SortableContext
          items={participants.map(p => p.id.toString())}
          strategy={verticalListSortingStrategy}
        >
          <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-2">
            {participants.map(participant => (
              <DraggableParticipant
                key={participant.id}
                participant={participant}
                hasManagementAccess={hasManagementAccess}
                onRoleChange={onRoleChange}
                onTapAssign={onTapAssign}
                isMobile={isMobile}
                availableRoles={availableRoles}
              />
            ))}
          </div>
        </SortableContext>
      </div>
    </div>
  )
}
