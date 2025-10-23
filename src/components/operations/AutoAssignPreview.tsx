/**
 * AutoAssignPreview Component
 *
 * Displays a preview of auto-assignments with reasoning, scoring,
 * and warnings before applying them. Allows commanders to review,
 * accept, reject, or manually edit assignments.
 *
 * Mathematical optimization: Uses φ-ratio for visual proportions
 * and Fibonacci sequence for scoring thresholds.
 */

import React, { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Participant, Squad, SquadSlot } from './SquadManagementTab'

// Mathematical constants
const PHI = 1.618033988749895
const FIBONACCI_THRESHOLDS = [55, 89] // Score thresholds for color coding

// Foxhole rank display mapping
const RANK_STARS: Record<string, string> = {
  'Private': '⭐',
  'LCpl': '⭐⭐',
  'Corporal': '⭐⭐',
  'Sergeant': '⭐⭐⭐',
  'SSgt': '⭐⭐⭐',
  'WO2': '⭐⭐⭐⭐',
  'WO1': '⭐⭐⭐⭐',
  'OCdt': '⭐⭐⭐⭐',
  'Lieutenant': '⭐⭐⭐⭐',
  'Captain': '⭐⭐⭐⭐⭐',
  'Major': '⭐⭐⭐⭐⭐',
  'LtCol': '⭐⭐⭐⭐⭐⭐',
  'Colonel': '⭐⭐⭐⭐⭐⭐',
  'Brigadier': '⭐⭐⭐⭐⭐⭐⭐',
  'MajGen': '⭐⭐⭐⭐⭐⭐⭐',
  'LtGen': '⭐⭐⭐⭐⭐⭐⭐⭐',
  'FM': '⭐⭐⭐⭐⭐⭐⭐⭐⭐',
}

export interface Assignment {
  participant: Participant
  squad: Squad
  slot: SquadSlot
  score: number
  reasoning: string[]
}

export interface AutoAssignPreviewProps {
  isOpen: boolean
  assignments: Assignment[]
  warnings: string[]
  onAccept: (assignments: Assignment[]) => void
  onReject: () => void
  onEdit: (assignments: Assignment[]) => void
}

export const AutoAssignPreview: React.FC<AutoAssignPreviewProps> = ({
  isOpen,
  assignments,
  warnings,
  onAccept,
  onReject,
  onEdit,
}) => {
  const [virtualizedAssignments, setVirtualizedAssignments] = useState<Assignment[]>([])
  const acceptButtonRef = useRef<HTMLButtonElement>(null)
  const modalRef = useRef<HTMLDivElement>(null)

  // Focus management
  useEffect(() => {
    if (isOpen && acceptButtonRef.current) {
      acceptButtonRef.current.focus()
    }
  }, [isOpen])

  // Escape key handler
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onReject()
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, onReject])

  // Focus trap
  useEffect(() => {
    if (!isOpen || !modalRef.current) return

    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return

      const focusableElements = modalRef.current!.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
      const firstElement = focusableElements[0] as HTMLElement
      const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault()
          lastElement.focus()
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault()
          firstElement.focus()
        }
      }
    }

    document.addEventListener('keydown', handleTab)
    return () => document.removeEventListener('keydown', handleTab)
  }, [isOpen])

  // Virtualization for large lists
  useEffect(() => {
    if (assignments.length > 30) {
      // Simple virtualization - show first 30 with indicator
      setVirtualizedAssignments(assignments.slice(0, 30))
    } else {
      setVirtualizedAssignments(assignments)
    }
  }, [assignments])

  if (!isOpen) return null

  // Calculate statistics
  const criticalSlotsFilled = assignments.filter(a => a.slot.isCritical).length
  const totalAssignments = assignments.length

  // Color coding based on score
  const getScoreColor = (score: number) => {
    if (score >= FIBONACCI_THRESHOLDS[1]) return 'rgb(34, 197, 94)' // Green
    if (score >= FIBONACCI_THRESHOLDS[0]) return 'rgb(251, 146, 60)' // Orange
    return 'rgb(250, 204, 21)' // Yellow
  }

  const getScoreClass = (score: number) => {
    if (score >= FIBONACCI_THRESHOLDS[1]) return 'high-score'
    if (score >= FIBONACCI_THRESHOLDS[0]) return 'medium-score'
    return 'low-score'
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <motion.div
          ref={modalRef}
          role="dialog"
          aria-labelledby="auto-assign-preview-title"
          aria-describedby="auto-assign-preview-description"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="bg-gray-800 rounded-xl max-w-4xl w-full max-h-[85vh] overflow-hidden shadow-2xl"
        >
          {/* Header */}
          <div className="bg-gray-900 px-6 py-4 border-b border-gray-700">
            <h2 id="auto-assign-preview-title" className="text-2xl font-bold text-white">
              Auto-Assign Preview
            </h2>
            <p id="auto-assign-preview-description" className="text-gray-400 mt-1">
              Review proposed assignments before applying
            </p>
          </div>

          {/* Statistics Bar */}
          <div className="bg-gray-850 px-6 py-3 border-b border-gray-700">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-300">
                <span className="font-semibold text-white">{totalAssignments}</span> participants will be assigned
              </span>
              <span className="text-gray-300">
                <span className="font-semibold text-green-400">{criticalSlotsFilled}</span> critical slots filled
              </span>
            </div>
          </div>

          {/* Warnings Section */}
          {warnings.length > 0 && (
            <div
              data-testid="warnings-section"
              className="warning-banner bg-yellow-900/20 border-l-4 border-yellow-500 px-6 py-4"
            >
              <div className="space-y-2">
                {warnings.map((warning, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-yellow-400">
                    <span className="text-lg">⚠️</span>
                    <span className="text-sm">{warning}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Assignments List */}
          <div className="overflow-y-auto max-h-[50vh] px-6 py-4">
            {assignments.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                No assignments to preview
              </div>
            ) : (
              <div
                className="space-y-3"
                data-virtualized={assignments.length > 30 ? true : undefined}
              >
                {virtualizedAssignments.map((assignment) => {
                  const { participant, squad, slot, score, reasoning } = assignment
                  const rankStars = RANK_STARS[participant.foxholeRank || 'Private'] || '⭐'

                  return (
                    <div
                      key={participant.id}
                      data-testid={`assignment-${participant.id}`}
                      className={`bg-gray-750 rounded-lg p-4 border-2 transition-all ${getScoreClass(
                        score
                      )}`}
                      style={{ borderColor: getScoreColor(score) }}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <span className="text-lg font-semibold text-white">
                            {participant.discordName}
                          </span>
                          <span className="text-sm text-gray-400">{rankStars}</span>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-white">Score: {score}</div>
                          <div className="text-xs text-gray-400">{score}% confidence</div>
                        </div>
                      </div>

                      <div className="text-sm text-blue-400 mb-2">
                        → {squad.name}: {slot.role}
                      </div>

                      <div className="space-y-1">
                        {reasoning.map((reason, idx) => (
                          <div key={idx} className="text-xs text-gray-400 flex items-center gap-2">
                            <span className="text-green-400">✓</span>
                            <span>{reason}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
                {assignments.length > 30 && (
                  <div className="text-center text-gray-400 py-2">
                    ... and {assignments.length - 30} more assignments
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="bg-gray-900 px-6 py-4 border-t border-gray-700">
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={onReject}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
              >
                Cancel
              </button>
              {assignments.length > 0 && (
                <>
                  <button
                    onClick={() => onEdit(assignments)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                  >
                    Edit Manually
                  </button>
                  <button
                    ref={acceptButtonRef}
                    onClick={() => onAccept(assignments)}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors font-semibold"
                  >
                    ✓ Accept & Apply
                  </button>
                </>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}