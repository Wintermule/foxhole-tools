'use client'

/**
 * CustomSquadBuilder Component
 * Modal for building custom squads with custom roles
 * @production-ready
 */

import React from 'react'
import { motion, AnimatePresence } from 'motion/react'
import type { SquadSlot } from './types'

interface CustomSquadBuilderProps {
  isOpen: boolean
  slots: Omit<SquadSlot, 'id' | 'participantId'>[]
  onClose: () => void
  onCreate: () => void
  onAddSlot: () => void
  onRemoveSlot: (index: number) => void
  onUpdateSlot: (index: number, field: 'role' | 'isCritical', value: string | boolean) => void
}

export const CustomSquadBuilder: React.FC<CustomSquadBuilderProps> = ({
  isOpen,
  slots,
  onClose,
  onCreate,
  onAddSlot,
  onRemoveSlot,
  onUpdateSlot,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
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
                  onClick={onClose}
                  className="text-slate-400 hover:text-white transition-colors text-2xl leading-none"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="p-6 space-y-3">
              {slots.map((slot, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 p-3 bg-slate-800 border border-slate-700 rounded-lg"
                >
                  <div className="text-slate-500 text-xs">⋮⋮</div>

                  <div className="flex-1 flex items-center gap-3">
                    <input
                      type="text"
                      value={slot.role}
                      onChange={(e) => onUpdateSlot(index, 'role', e.target.value)}
                      placeholder="Role name"
                      className="flex-1 bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />

                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={slot.isCritical}
                        onChange={(e) => onUpdateSlot(index, 'isCritical', e.target.checked)}
                        className="w-4 h-4 rounded border-slate-600 text-red-600 focus:ring-red-500"
                      />
                      <span className={`text-sm whitespace-nowrap ${slot.isCritical ? 'text-red-400 font-semibold' : 'text-slate-400'}`}>
                        Critical
                      </span>
                    </label>
                  </div>

                  <button
                    onClick={() => onRemoveSlot(index)}
                    className="text-slate-500 hover:text-red-400 transition-colors"
                    title="Remove slot"
                  >
                    ×
                  </button>
                </div>
              ))}

              <button
                onClick={onAddSlot}
                className="w-full py-3 border-2 border-dashed border-slate-700 hover:border-blue-500 rounded-lg text-slate-400 hover:text-blue-400 transition-colors font-medium"
              >
                + Add Slot
              </button>
            </div>

            <div className="p-6 border-t border-slate-700 flex items-center justify-between">
              <div className="text-sm text-slate-400">
                {slots.length} slot{slots.length !== 1 ? 's' : ''} • {slots.filter(s => s.isCritical).length} critical
              </div>
              <div className="flex gap-3">
                <button
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg border border-slate-700 text-slate-400 hover:text-white hover:border-slate-600 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={onCreate}
                  disabled={slots.length === 0}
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
  )
}
