/**
 * Operation Status Bar - Single Source of Truth
 * Shows operation-wide readiness in one glance
 * @production-ready
 */

import { Squad, Participant } from './types'
import { COLORS, SPACING, TYPOGRAPHY, COMPONENT_STYLES } from '@/constants/styles'

type OperationStatus = 'ready' | 'needs_attention' | 'critical'

interface OperationReadiness {
  status: OperationStatus
  icon: string
  message: string
  actionLabel: string
  stats: {
    totalSquads: number
    readySquads: number
    assigned: number
    total: number
    unassigned: number
    missingSlotsCount: number
  }
}

interface OperationStatusBarProps {
  squads: Squad[]
  participants: Participant[]
  onAutoAssign: () => void
  onGetParticipants: () => void
  onToggleDetails: () => void
  showDetails: boolean
  onCreateSquad?: () => void
  onManageTemplates?: () => void
  onUndo?: () => void
  canUndo?: boolean
  userRole?: string
}

/**
 * Calculate operation-wide readiness
 * ✓ Ready: All critical roles filled across all squads
 * ⚠️ Needs Attention: Some critical roles missing but fixable
 * 🔴 Critical: Cannot deploy - too many missing critical roles
 */
export function calculateOperationReadiness(
  squads: Squad[],
  participants: Participant[]
): OperationReadiness {
  const confirmedParticipants = participants.filter(p => p.status === 'confirmed')
  const totalParticipants = participants.length

  let totalCriticalSlots = 0
  let filledCriticalSlots = 0
  let totalEmptySlots = 0
  let squadsReady = 0

  squads.forEach(squad => {
    const criticalSlots = squad.slots.filter(s => s.isCritical)
    const filledCritical = criticalSlots.filter(s => {
      const participant = participants.find(p => p.id === s.participantId)
      return participant && participant.status === 'confirmed'
    })

    totalCriticalSlots += criticalSlots.length
    filledCriticalSlots += filledCritical.length

    const emptySlots = squad.slots.filter(s => s.participantId === null).length
    totalEmptySlots += emptySlots

    if (filledCritical.length === criticalSlots.length && criticalSlots.length > 0) {
      squadsReady++
    }
  })

  const assigned = participants.filter(p =>
    squads.some(s => s.slots.some(slot => slot.participantId === p.id))
  ).length
  const unassigned = confirmedParticipants.length - assigned

  const criticalPercentage = totalCriticalSlots > 0
    ? (filledCriticalSlots / totalCriticalSlots) * 100
    : 100

  const stats = {
    totalSquads: squads.length,
    readySquads: squadsReady,
    assigned,
    total: totalParticipants,
    unassigned,
    missingSlotsCount: totalEmptySlots,
  }

  if (criticalPercentage === 100 && totalCriticalSlots > 0) {
    return {
      status: 'ready',
      icon: '✓',
      message: 'All squads ready',
      actionLabel: '',
      stats,
    }
  } else if (criticalPercentage >= 60) {
    return {
      status: 'needs_attention',
      icon: '⚠️',
      message: unassigned > 0
        ? `${unassigned} participant${unassigned !== 1 ? 's' : ''} unassigned`
        : `${totalCriticalSlots - filledCriticalSlots} critical role${(totalCriticalSlots - filledCriticalSlots) !== 1 ? 's' : ''} missing`,
      actionLabel: unassigned > 0 ? 'Auto-Assign' : 'Get More Participants',
      stats,
    }
  } else {
    return {
      status: 'critical',
      icon: '🔴',
      message: `Cannot deploy: ${totalCriticalSlots - filledCriticalSlots} critical roles missing`,
      actionLabel: unassigned > 0 ? 'Auto-Assign' : 'Get More Participants',
      stats,
    }
  }
}

export function OperationStatusBar({
  squads,
  participants,
  onAutoAssign,
  onGetParticipants,
  onToggleDetails,
  showDetails,
  onCreateSquad,
  onManageTemplates,
  onUndo,
  canUndo,
  userRole,
}: OperationStatusBarProps) {
  const readiness = calculateOperationReadiness(squads, participants)

  const statusConfig = {
    ready: {
      bgColor: COLORS.status.success + '20',
      borderColor: COLORS.status.success,
      textColor: COLORS.text.primary,
      iconColor: COLORS.status.success,
    },
    needs_attention: {
      bgColor: COLORS.status.warning + '20',
      borderColor: COLORS.status.warning,
      textColor: COLORS.text.primary,
      iconColor: COLORS.status.warning,
    },
    critical: {
      bgColor: COLORS.status.danger + '20',
      borderColor: COLORS.status.danger,
      textColor: COLORS.text.primary,
      iconColor: COLORS.status.danger,
    },
  }

  const config = statusConfig[readiness.status]

  return (
    <div
      style={{
        backgroundColor: config.bgColor,
        borderLeft: `4px solid ${config.borderColor}`,
        borderRadius: '8px',
        padding: `${SPACING.md}px`,
        marginBottom: `${SPACING.lg}px`,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: `${SPACING.md}px`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: `${SPACING.sm}px`, flex: 1 }}>
          <span
            style={{
              fontSize: TYPOGRAPHY.size['2xl'],
              color: config.iconColor,
              fontWeight: TYPOGRAPHY.weight.bold,
            }}
          >
            {readiness.icon}
          </span>
          <div>
            <div
              style={{
                fontSize: TYPOGRAPHY.size.lg,
                fontWeight: TYPOGRAPHY.weight.semibold,
                color: config.textColor,
              }}
            >
              {readiness.message}
            </div>
            <div
              style={{
                fontSize: TYPOGRAPHY.size.sm,
                color: COLORS.text.secondary,
                marginTop: `${SPACING.xs / 2}px`,
              }}
            >
              {readiness.stats.totalSquads} squad{readiness.stats.totalSquads !== 1 ? 's' : ''} •{' '}
              {readiness.stats.assigned}/{readiness.stats.total} assigned
              {readiness.stats.readySquads < readiness.stats.totalSquads && (
                <> • {readiness.stats.readySquads} ready</>
              )}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: `${SPACING.sm}px`, alignItems: 'center', flexWrap: 'wrap' }}>
          {readiness.actionLabel && (
            <button
              onClick={
                readiness.actionLabel === 'Auto-Assign' ? onAutoAssign : onGetParticipants
              }
              style={{
                ...COMPONENT_STYLES.button.primary.base,
                fontSize: TYPOGRAPHY.size.sm,
                padding: `${SPACING.sm}px ${SPACING.md}px`,
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor =
                  COMPONENT_STYLES.button.primary.hover.backgroundColor
                e.currentTarget.style.boxShadow = COMPONENT_STYLES.button.primary.hover.boxShadow
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor =
                  COMPONENT_STYLES.button.primary.base.backgroundColor
                e.currentTarget.style.boxShadow = 'none'
              }}
            >
              {readiness.actionLabel} →
            </button>
          )}

          {onCreateSquad && userRole === 'commander' && (
            <button
              onClick={onCreateSquad}
              style={{
                ...COMPONENT_STYLES.button.secondary.base,
                fontSize: TYPOGRAPHY.size.sm,
                padding: `${SPACING.sm}px ${SPACING.md}px`,
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor =
                  COMPONENT_STYLES.button.secondary.hover.backgroundColor
                e.currentTarget.style.boxShadow = COMPONENT_STYLES.button.secondary.hover.boxShadow
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor =
                  COMPONENT_STYLES.button.secondary.base.backgroundColor
                e.currentTarget.style.boxShadow = 'none'
              }}
            >
              + New Squad
            </button>
          )}

          {onManageTemplates && userRole === 'commander' && (
            <button
              onClick={onManageTemplates}
              style={{
                ...COMPONENT_STYLES.button.secondary.base,
                fontSize: TYPOGRAPHY.size.sm,
                padding: `${SPACING.sm}px ${SPACING.md}px`,
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor =
                  COMPONENT_STYLES.button.secondary.hover.backgroundColor
                e.currentTarget.style.boxShadow = COMPONENT_STYLES.button.secondary.hover.boxShadow
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor =
                  COMPONENT_STYLES.button.secondary.base.backgroundColor
                e.currentTarget.style.boxShadow = 'none'
              }}
            >
              📝 Templates
            </button>
          )}

          {onUndo && (
            <button
              onClick={onUndo}
              disabled={!canUndo}
              style={{
                ...COMPONENT_STYLES.button.secondary.base,
                fontSize: TYPOGRAPHY.size.sm,
                padding: `${SPACING.sm}px ${SPACING.md}px`,
                whiteSpace: 'nowrap',
                cursor: !canUndo ? 'not-allowed' : 'pointer',
                opacity: !canUndo ? 0.5 : 1,
              }}
              onMouseEnter={(e) => {
                if (canUndo) {
                  e.currentTarget.style.backgroundColor =
                    COMPONENT_STYLES.button.secondary.hover.backgroundColor
                  e.currentTarget.style.boxShadow = COMPONENT_STYLES.button.secondary.hover.boxShadow
                }
              }}
              onMouseLeave={(e) => {
                if (canUndo) {
                  e.currentTarget.style.backgroundColor =
                    COMPONENT_STYLES.button.secondary.base.backgroundColor
                  e.currentTarget.style.boxShadow = 'none'
                }
              }}
            >
              ↶ Undo
            </button>
          )}

          <button
            onClick={onToggleDetails}
            style={{
              ...COMPONENT_STYLES.button.secondary.base,
              fontSize: TYPOGRAPHY.size.sm,
              padding: `${SPACING.sm}px ${SPACING.md}px`,
              whiteSpace: 'nowrap',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor =
                COMPONENT_STYLES.button.secondary.hover.backgroundColor
              e.currentTarget.style.boxShadow = COMPONENT_STYLES.button.secondary.hover.boxShadow
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor =
                COMPONENT_STYLES.button.secondary.base.backgroundColor
              e.currentTarget.style.boxShadow = 'none'
            }}
          >
            {showDetails ? 'Hide Details ↑' : 'View Details ↓'}
          </button>
        </div>
      </div>
    </div>
  )
}
