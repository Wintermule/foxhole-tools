'use client'

/**
 * CreateSquadModal Component
 * Modal for selecting squad template
 * @production-ready
 */

import React from 'react'
import { motion, AnimatePresence } from 'motion/react'
import type { SquadTemplate } from './types'

interface CreateSquadModalProps {
  isOpen: boolean
  templates: Record<string, SquadTemplate>
  onClose: () => void
  onSelectTemplate: (templateId: string) => void
}

export const CreateSquadModal: React.FC<CreateSquadModalProps> = ({
  isOpen,
  templates,
  onClose,
  onSelectTemplate,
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
                  onClick={onClose}
                  className="text-slate-400 hover:text-white transition-colors text-2xl leading-none"
                >
                  ×
                </button>
              </div>
              <p className="text-slate-400 text-sm mt-2">Choose a template to define the squad structure and roles</p>
            </div>

            <div className="p-6 grid gap-4 md:grid-cols-2">
              {Object.values(templates).map((template) => (
                <button
                  key={template.id}
                  onClick={() => onSelectTemplate(template.id)}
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
  )
}
