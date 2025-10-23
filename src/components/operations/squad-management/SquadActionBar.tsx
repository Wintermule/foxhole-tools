'use client'

/**
 * SquadActionBar Component
 * Action buttons and summary for squad management
 * @production-ready
 */

import React from 'react'
import { COMPONENT_STYLES, COLORS, TYPOGRAPHY } from '@/constants/styles'
import type { UserRole } from './types'

interface SquadActionBarProps {
  userRole: UserRole
  unassignedCount: number
  confirmedCount: number
  canUndo: boolean
  onAutoAssign: () => void
  onCreateSquad: () => void
  onManageTemplates?: () => void
  onUndo: () => void
}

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

export const SquadActionBar: React.FC<SquadActionBarProps> = ({
  userRole,
  unassignedCount,
  confirmedCount,
  canUndo,
  onAutoAssign,
  onCreateSquad,
  onManageTemplates,
  onUndo,
}) => {
  return (
    <div className="flex items-center justify-start gap-4 flex-wrap">
      <div className="flex items-center gap-3 flex-wrap">
        <button
          onClick={onAutoAssign}
          disabled={unassignedCount === 0}
          style={{
            ...createButtonStyle('primary'),
            cursor: unassignedCount === 0 ? 'not-allowed' : 'pointer',
            opacity: unassignedCount === 0 ? 0.5 : 1,
          }}
          className="whitespace-nowrap"
          onMouseEnter={(e) => {
            if (unassignedCount > 0) {
              e.currentTarget.style.backgroundColor = COMPONENT_STYLES.button.primary.hover.backgroundColor
              e.currentTarget.style.boxShadow = COMPONENT_STYLES.button.primary.hover.boxShadow
            }
          }}
          onMouseLeave={(e) => {
            if (unassignedCount > 0) {
              e.currentTarget.style.backgroundColor = COMPONENT_STYLES.button.primary.base.backgroundColor
              e.currentTarget.style.boxShadow = 'none'
            }
          }}
        >
          ⚡ Auto-Assign
        </button>

        {userRole === 'commander' && (
          <button
            onClick={onCreateSquad}
            style={createButtonStyle('secondary')}
            className="whitespace-nowrap"
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = COMPONENT_STYLES.button.secondary.hover.backgroundColor
              e.currentTarget.style.boxShadow = COMPONENT_STYLES.button.secondary.hover.boxShadow
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = COMPONENT_STYLES.button.secondary.base.backgroundColor
              e.currentTarget.style.boxShadow = 'none'
            }}
          >
            + New Squad
          </button>
        )}

        {userRole === 'commander' && onManageTemplates && (
          <button
            onClick={onManageTemplates}
            style={createButtonStyle('secondary')}
            className="whitespace-nowrap"
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = COMPONENT_STYLES.button.secondary.hover.backgroundColor
              e.currentTarget.style.boxShadow = COMPONENT_STYLES.button.secondary.hover.boxShadow
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = COMPONENT_STYLES.button.secondary.base.backgroundColor
              e.currentTarget.style.boxShadow = 'none'
            }}
          >
            📝 Manage Templates
          </button>
        )}

        <button
          onClick={onUndo}
          disabled={!canUndo}
          style={{
            ...createButtonStyle('secondary'),
            cursor: !canUndo ? 'not-allowed' : 'pointer',
            opacity: !canUndo ? 0.5 : 1,
          }}
          className="whitespace-nowrap"
          onMouseEnter={(e) => {
            if (canUndo) {
              e.currentTarget.style.backgroundColor = COMPONENT_STYLES.button.secondary.hover.backgroundColor
              e.currentTarget.style.boxShadow = COMPONENT_STYLES.button.secondary.hover.boxShadow
            }
          }}
          onMouseLeave={(e) => {
            if (canUndo) {
              e.currentTarget.style.backgroundColor = COMPONENT_STYLES.button.secondary.base.backgroundColor
              e.currentTarget.style.boxShadow = 'none'
            }
          }}
        >
          ↶ Undo
        </button>
      </div>

      <div
        style={{
          fontSize: TYPOGRAPHY.size.sm,
          color: COLORS.text.secondary,
          whiteSpace: 'nowrap',
          marginLeft: 'auto',
        }}
      >
        {confirmedCount} confirmed • {unassignedCount} unassigned
      </div>
    </div>
  )
}
