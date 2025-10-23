'use client'

import React, { useState } from 'react'
import { motion } from 'motion/react'

export type DrawingMode = 'view' | 'draw' | 'measure' | 'garrison' | 'bunker'
export type DrawingTool = 'polyline' | 'polygon' | 'marker' | 'circle' | 'text' | null

interface DrawingToolbarProps {
  mode: DrawingMode
  onModeChange: (mode: DrawingMode) => void
  activeTool: DrawingTool
  onToolChange: (tool: DrawingTool) => void
  userRole: 'commander' | 'squad_leader' | 'infantry'
  drawingColor: string
  onColorChange: (color: string) => void
  lineWeight: number
  onLineWeightChange: (weight: number) => void
  onDeleteSelected?: () => void
  className?: string
}

const PRESET_COLORS = [
  { name: 'Red', value: '#EF4444', description: 'Attack routes' },
  { name: 'Blue', value: '#3B82F6', description: 'Friendly positions' },
  { name: 'Yellow', value: '#F59E0B', description: 'Caution zones' },
  { name: 'Green', value: '#10B981', description: 'Objectives' },
  { name: 'Purple', value: '#8B5CF6', description: 'Supply routes' },
  { name: 'Orange', value: '#F97316', description: 'Artillery fire zones' },
  { name: 'White', value: '#F3F4F6', description: 'Neutral' },
  { name: 'Black', value: '#1F2937', description: 'Concealment' }
]

const LINE_WEIGHTS = [
  { name: 'Thin', value: 2 },
  { name: 'Normal', value: 3 },
  { name: 'Thick', value: 5 },
  { name: 'Very Thick', value: 8 }
]

export const DrawingToolbar: React.FC<DrawingToolbarProps> = ({
  mode,
  onModeChange,
  activeTool,
  onToolChange,
  userRole,
  drawingColor,
  onColorChange,
  lineWeight,
  onLineWeightChange,
  onDeleteSelected,
  className = ''
}) => {
  const [showColorPicker, setShowColorPicker] = useState(false)
  const [showLineWeightPicker, setShowLineWeightPicker] = useState(false)

  const canDraw = userRole === 'commander' || userRole === 'squad_leader'

  const modeButtons = [
    { id: 'view' as DrawingMode, icon: '👁️', label: 'View', available: true },
    { id: 'draw' as DrawingMode, icon: '✏️', label: 'Draw', available: canDraw },
    { id: 'measure' as DrawingMode, icon: '📏', label: 'Measure', available: true },
    { id: 'garrison' as DrawingMode, icon: '🏰', label: 'Garrison', available: canDraw },
    { id: 'bunker' as DrawingMode, icon: '🏗️', label: 'Bunker', available: canDraw }
  ]

  const drawingTools = [
    { id: 'polyline' as DrawingTool, icon: '↗️', label: 'Route', tooltip: 'Draw attack routes with arrows' },
    { id: 'polygon' as DrawingTool, icon: '▢', label: 'Zone', tooltip: 'Mark areas of interest' },
    { id: 'marker' as DrawingTool, icon: '📍', label: 'Marker', tooltip: 'Place point markers' },
    { id: 'circle' as DrawingTool, icon: '⭕', label: 'Circle', tooltip: 'Draw circular areas' },
    { id: 'text' as DrawingTool, icon: 'T', label: 'Text', tooltip: 'Add text annotations' }
  ]

  return (
    <div className={`bg-gray-900/95 backdrop-blur-sm border border-gray-700 rounded-lg p-3 ${className}`}>
      <div className="flex flex-col space-y-3">
        <div className="flex flex-wrap gap-2">
          {modeButtons.map(btn => (
            btn.available && (
              <button
                key={btn.id}
                onClick={() => onModeChange(btn.id)}
                className={`
                  px-3 py-2 rounded-lg text-sm font-medium transition-all
                  ${mode === btn.id
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-gray-800 hover:bg-gray-700 text-gray-300'
                  }
                `}
                title={btn.label}
              >
                <span className="sm:hidden">{btn.icon}</span>
                <span className="hidden sm:inline">{btn.icon} {btn.label}</span>
              </button>
            )
          ))}
        </div>

        {mode === 'draw' && canDraw && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-3 pt-3 border-t border-gray-700"
          >
            <div className="flex flex-wrap gap-2">
              {drawingTools.map(tool => (
                <button
                  key={tool.id}
                  onClick={() => onToolChange(tool.id === activeTool ? null : tool.id)}
                  className={`
                    px-3 py-2 rounded text-sm transition-all
                    ${activeTool === tool.id
                      ? 'bg-green-600 text-white shadow-lg'
                      : 'bg-gray-800 hover:bg-gray-700 text-gray-300'
                    }
                  `}
                  title={tool.tooltip}
                >
                  <span className="sm:hidden">{tool.icon}</span>
                  <span className="hidden sm:inline">{tool.icon} {tool.label}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <div className="relative">
                <button
                  onClick={() => setShowColorPicker(!showColorPicker)}
                  className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 px-3 py-2 rounded text-sm transition-all"
                >
                  <div
                    className="w-5 h-5 rounded border-2 border-gray-600"
                    style={{ backgroundColor: drawingColor }}
                  />
                  <span className="text-gray-300">Color</span>
                </button>

                {showColorPicker && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="absolute top-full mt-2 left-0 bg-gray-800 border border-gray-600 rounded-lg p-3 shadow-xl z-50 min-w-[200px]"
                  >
                    <div className="grid grid-cols-4 gap-2">
                      {PRESET_COLORS.map(color => (
                        <button
                          key={color.value}
                          onClick={() => {
                            onColorChange(color.value)
                            setShowColorPicker(false)
                          }}
                          className="group relative"
                          title={color.description}
                        >
                          <div
                            className={`
                              w-8 h-8 rounded border-2 transition-all
                              ${drawingColor === color.value
                                ? 'border-white scale-110'
                                : 'border-gray-600 hover:border-gray-400'
                              }
                            `}
                            style={{ backgroundColor: color.value }}
                          />
                          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                            {color.name}
                          </div>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>

              <div className="relative">
                <button
                  onClick={() => setShowLineWeightPicker(!showLineWeightPicker)}
                  className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 px-3 py-2 rounded text-sm transition-all"
                >
                  <div className="flex items-center">
                    <div
                      className="bg-gray-300 rounded"
                      style={{ width: '20px', height: `${lineWeight}px` }}
                    />
                  </div>
                  <span className="text-gray-300">Weight</span>
                </button>

                {showLineWeightPicker && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="absolute top-full mt-2 left-0 bg-gray-800 border border-gray-600 rounded-lg p-3 shadow-xl z-50 min-w-[150px]"
                  >
                    <div className="space-y-2">
                      {LINE_WEIGHTS.map(weight => (
                        <button
                          key={weight.value}
                          onClick={() => {
                            onLineWeightChange(weight.value)
                            setShowLineWeightPicker(false)
                          }}
                          className={`
                            w-full flex items-center justify-between px-2 py-1 rounded text-sm
                            ${lineWeight === weight.value
                              ? 'bg-blue-600 text-white'
                              : 'hover:bg-gray-700 text-gray-300'
                            }
                          `}
                        >
                          <span>{weight.name}</span>
                          <div
                            className="bg-current rounded"
                            style={{ width: '30px', height: `${weight.value}px` }}
                          />
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>

              {onDeleteSelected && (
                <button
                  onClick={onDeleteSelected}
                  className="bg-red-600 hover:bg-red-700 px-3 py-2 rounded text-sm text-white transition-all"
                  title="Delete selected drawing"
                >
                  🗑️ Delete
                </button>
              )}
            </div>

            <div className="text-xs text-gray-400 bg-gray-800/50 p-2 rounded space-y-1">
              <div>💡 Left-click to draw points</div>
              <div>⌨️ Hold <kbd className="px-1.5 py-0.5 bg-gray-700 rounded text-xs">SPACE</kbd> + drag to pan map</div>
              <div>🖱️ Middle-click + drag to pan (alternative)</div>
              <div>⎋ Press <kbd className="px-1.5 py-0.5 bg-gray-700 rounded text-xs">ESC</kbd> to finish drawing</div>
            </div>
          </motion.div>
        )}

        {mode === 'measure' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="text-xs text-gray-400 bg-gray-800/50 p-2 rounded border-t border-gray-700"
          >
            📏 Click points on the map to measure distance and bearing
          </motion.div>
        )}

        {mode === 'garrison' && canDraw && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="text-xs text-gray-400 bg-gray-800/50 p-2 rounded border-t border-gray-700"
          >
            🏰 Place garrison positions and AI defenses on the map
          </motion.div>
        )}

        {mode === 'bunker' && canDraw && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="text-xs text-gray-400 bg-gray-800/50 p-2 rounded border-t border-gray-700"
          >
            🏗️ Place enemy and friendly bunker positions for tactical planning
          </motion.div>
        )}

        {!canDraw && mode !== 'view' && mode !== 'measure' && (
          <div className="text-xs text-yellow-400 bg-yellow-900/20 p-2 rounded border border-yellow-700/30">
            ⚠️ Drawing tools available for Op Leaders and Squad Leaders only
          </div>
        )}
      </div>
    </div>
  )
}

export default DrawingToolbar
