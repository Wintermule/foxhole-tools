'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { GarrisonType } from '@/lib/ancient-algorithms/garrison-firing-arcs'

interface GarrisonToolbarProps {
  selectedType: GarrisonType | null
  onTypeChange: (type: GarrisonType | null) => void
  rotation: number
  onRotationChange: (rotation: number) => void
  tier: 1 | 2 | 3
  onTierChange: (tier: 1 | 2 | 3) => void
  isPlacing: boolean
  onPlacementToggle: () => void
  className?: string
}

const GARRISON_CONFIGS = {
  [GarrisonType.RIFLE]: {
    icon: '🔫',
    label: 'Rifle',
    color: '#4A90E2',
    range: '26m',
    arc: '360°',
    description: 'All-around defense'
  },
  [GarrisonType.MG]: {
    icon: '🔥',
    label: 'MG',
    color: '#F5A623',
    range: '31.5m',
    arc: '90°',
    description: 'Forward cone'
  },
  [GarrisonType.AT]: {
    icon: '💥',
    label: 'AT',
    color: '#D0021B',
    range: '28m',
    arc: '180°',
    description: 'Anti-tank'
  },
  [GarrisonType.ARTILLERY]: {
    icon: '🎯',
    label: 'Artillery',
    color: '#7B68EE',
    range: 'T1: 175m / T2-3: 600m',
    arc: '120°',
    description: 'Long-range support'
  },
  [GarrisonType.COASTAL]: {
    icon: '⚓',
    label: 'Coastal',
    color: '#1E90FF',
    range: '150m',
    arc: '360°',
    description: 'Naval defense'
  }
}

const QUICK_ROTATIONS = [
  { angle: 0, label: 'N' },
  { angle: 45, label: 'NE' },
  { angle: 90, label: 'E' },
  { angle: 135, label: 'SE' },
  { angle: 180, label: 'S' },
  { angle: 225, label: 'SW' },
  { angle: 270, label: 'W' },
  { angle: 315, label: 'NW' }
]

export const GarrisonToolbar: React.FC<GarrisonToolbarProps> = ({
  selectedType,
  onTypeChange,
  rotation,
  onRotationChange,
  tier,
  onTierChange,
  isPlacing,
  onPlacementToggle,
  className = ''
}) => {
  const [showRotationPicker, setShowRotationPicker] = useState(false)

  const selectedConfig = selectedType ? GARRISON_CONFIGS[selectedType] : null

  return (
    <div className={`bg-gray-900/95 backdrop-blur-sm border border-gray-700 rounded-lg p-4 ${className}`}>
      <div className="flex flex-col space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-white font-medium text-sm">🏰 Garrison Placement</h3>
          {selectedType && (
            <button
              onClick={onPlacementToggle}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${
                isPlacing
                  ? 'bg-green-600 text-white animate-pulse'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {isPlacing ? '✓ Placing...' : 'Start Placing'}
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
          {Object.entries(GARRISON_CONFIGS).map(([type, config]) => (
            <button
              key={type}
              onClick={() => onTypeChange(selectedType === type ? null : type as GarrisonType)}
              className={`
                relative flex flex-col items-center gap-1 p-3 rounded-lg text-xs transition-all
                ${selectedType === type
                  ? 'ring-2 shadow-lg scale-105'
                  : 'hover:bg-gray-800'
                }
              `}
              style={{
                backgroundColor: selectedType === type ? `${config.color}20` : 'transparent',
                borderColor: selectedType === type ? config.color : 'transparent',
                borderWidth: '2px'
              }}
              title={config.description}
            >
              <span className="text-2xl">{config.icon}</span>
              <span className="text-white font-medium">{config.label}</span>
              <div
                className="absolute inset-0 rounded-lg opacity-0 hover:opacity-10 transition-opacity"
                style={{ backgroundColor: config.color }}
              />
            </button>
          ))}
        </div>

        <AnimatePresence>
          {selectedConfig && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.324 }}
              className="space-y-3 pt-3 border-t border-gray-700"
            >
              <div className="bg-gray-800/50 p-3 rounded-lg space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">Range:</span>
                  <span className="text-white font-medium">{selectedConfig.range}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">Firing Arc:</span>
                  <span className="text-white font-medium">{selectedConfig.arc}</span>
                </div>
                {selectedType === GarrisonType.ARTILLERY && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-400">Min Range:</span>
                    <span className="text-white font-medium">25m</span>
                  </div>
                )}
              </div>

              {selectedType === GarrisonType.ARTILLERY && (
                <div className="space-y-2">
                  <label className="text-xs text-gray-400">Tier</label>
                  <div className="flex gap-2">
                    {([1, 2, 3] as const).map((t) => (
                      <button
                        key={t}
                        onClick={() => onTierChange(t)}
                        className={`
                          flex-1 px-3 py-2 rounded text-sm font-medium transition-all
                          ${tier === t
                            ? 'bg-purple-600 text-white shadow-lg'
                            : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                          }
                        `}
                      >
                        T{t}
                      </button>
                    ))}
                  </div>
                  <div className="text-xs text-gray-500 bg-gray-800/30 p-2 rounded">
                    T1: 175m, 40m spread • T2-3: 600m, {tier === 2 ? '35m' : '25m'} spread
                  </div>
                </div>
              )}

              {selectedType !== GarrisonType.RIFLE && selectedType !== GarrisonType.COASTAL && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs text-gray-400">Rotation</label>
                    <span className="text-sm text-white font-mono">{rotation}°</span>
                  </div>

                  <input
                    type="range"
                    min="0"
                    max="360"
                    step="15"
                    value={rotation}
                    onChange={(e) => onRotationChange(parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />

                  <div className="relative">
                    <button
                      onClick={() => setShowRotationPicker(!showRotationPicker)}
                      className="w-full bg-gray-800 hover:bg-gray-700 px-3 py-2 rounded text-sm text-gray-300 transition-all"
                    >
                      Quick Angles
                    </button>

                    {showRotationPicker && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="absolute top-full mt-2 left-0 right-0 bg-gray-800 border border-gray-600 rounded-lg p-2 shadow-xl z-50"
                      >
                        <div className="grid grid-cols-4 gap-1">
                          {QUICK_ROTATIONS.map((rot) => (
                            <button
                              key={rot.angle}
                              onClick={() => {
                                onRotationChange(rot.angle)
                                setShowRotationPicker(false)
                              }}
                              className={`
                                px-2 py-1.5 rounded text-xs transition-all
                                ${rotation === rot.angle
                                  ? 'bg-blue-600 text-white'
                                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                }
                              `}
                            >
                              {rot.label}<br/>{rot.angle}°
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>
              )}

              <div className="text-xs text-gray-400 bg-gray-800/50 p-2 rounded space-y-1">
                <div>💡 Click "Start Placing" then click map to place garrison</div>
                <div>🖱️ Garrison arc preview follows your cursor</div>
                <div>⎋ Press <kbd className="px-1.5 py-0.5 bg-gray-700 rounded text-xs">ESC</kbd> to cancel</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!selectedType && (
          <div className="text-xs text-gray-400 text-center py-2">
            Select a garrison type to begin
          </div>
        )}
      </div>
    </div>
  )
}

export default GarrisonToolbar
