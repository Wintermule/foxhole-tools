'use client'

/**
 * SquadCard Component
 * Renders a single squad card with all its slots
 * @production-ready
 */

import React from 'react'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import {
  SPACING,
  COLORS,
  TYPOGRAPHY,
  COMPONENT_STYLES,
  TRANSITIONS,
  getSquadColor,
  type SquadColorKey,
} from '@/constants/styles'
import { ParticipantSlot } from './ParticipantSlot'
import type { Squad, Participant, SquadTemplate, SquadReadiness, SquadColor } from './types'

interface SquadCardProps {
  squad: Squad
  participants: Participant[]
  readiness: SquadReadiness
  template: SquadTemplate | undefined
  hasSquadAccess: boolean
  activeParticipant: Participant | null
  editingSquadId: number | null
  editingName: string
  onSquadNameEdit: (squadId: number, currentName: string) => void
  onSquadNameSave: (squadId: number) => void
  onDeleteSquad: (squadId: number) => void
  onRemoveFromSlot: (squadId: number, slotId: string) => void
  onAddSlot: (squadId: number) => void
  onExpandSquad: (squadId: number) => void
  onRemoveSlot: (squadId: number, slotId: string) => void
  onEditSlotRole: (squadId: number, slotId: string, newRole: string) => void
  setEditingSquadId: (id: number | null) => void
  setEditingName: (name: string) => void
}

const SQUAD_COLORS_MAP: Record<SquadColor, SquadColorKey> = {
  red: 'red',
  blue: 'blue',
  green: 'green',
  purple: 'purple',
  amber: 'amber',
  teal: 'cyan',
}

const getSquadColorStyles = (color: SquadColor) => {
  const squadColorKey = SQUAD_COLORS_MAP[color] || 'blue'
  const hexColor = getSquadColor(squadColorKey)
  return {
    primary: hexColor,
    bg: `bg-${color}-950/50`,
    border: `border-${color}-800/50`,
  }
}

const getParticipantForSlot = (slotId: string, slot: { participantId: number | null }, participants: Participant[]) => {
  if (!slot.participantId) return null
  return participants.find(p => p.id === slot.participantId) || null
}

export const SquadCard: React.FC<SquadCardProps> = ({
  squad,
  participants,
  readiness,
  template,
  hasSquadAccess,
  activeParticipant,
  editingSquadId,
  editingName,
  onSquadNameEdit,
  onSquadNameSave,
  onDeleteSquad,
  onRemoveFromSlot,
  onAddSlot,
  onExpandSquad,
  onRemoveSlot,
  onEditSlotRole,
  setEditingSquadId,
  setEditingName,
}) => {
  const squadColor = getSquadColorStyles(squad.color)
  const squadColorKey = SQUAD_COLORS_MAP[squad.color] || 'blue'
  const squadHexColor = getSquadColor(squadColorKey)

  return (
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
      {readiness.status === 'critical' && (
        <div className="absolute -top-2 -right-2 z-10 animate-pulse">
          <div
            style={{
              ...COMPONENT_STYLES.badge.status,
              backgroundColor: COLORS.status.danger,
              color: COLORS.text.primary,
              borderRadius: '9999px',
              boxShadow: COMPONENT_STYLES.squadCard.boxShadow,
              border: `2px solid ${COLORS.background.primary}`,
            }}
          >
            ⚠️ CRITICAL
          </div>
        </div>
      )}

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
                  if (e.key === 'Enter') onSquadNameSave(squad.id)
                  if (e.key === 'Escape') setEditingSquadId(null)
                }}
                onBlur={() => onSquadNameSave(squad.id)}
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
                onClick={() => hasSquadAccess && onSquadNameEdit(squad.id, squad.name)}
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

          {hasSquadAccess && (
            <button
              onClick={() => onDeleteSquad(squad.id)}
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
              <ParticipantSlot
                key={slot.id}
                slot={slot}
                participant={participant}
                hasManagementAccess={hasSquadAccess}
                draggedParticipant={activeParticipant}
                squadId={squad.id}
                onRemoveSlot={onRemoveSlot}
                onEditSlotRole={onEditSlotRole}
                onRemoveFromSlot={(slotId) => onRemoveFromSlot(squad.id, slotId)}
              />
            )
          })}
        </SortableContext>

        {hasSquadAccess && (
          <>
            <button
              onClick={() => onAddSlot(squad.id)}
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
                onClick={() => onExpandSquad(squad.id)}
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
  )
}
