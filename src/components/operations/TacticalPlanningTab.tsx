'use client'

/**
 * Tactical Planning Tab Component
 * Advanced tactical map integration with Foxhole WarAPI
 * Mission objectives, intelligence reports, and strategic planning tools
 */

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import dynamic from 'next/dynamic'

// Dynamic import for SSR safety
const TacticalMap = dynamic(() => import('@/components/TacticalMap'), { ssr: false })

// Mathematical constants for φ-ratio optimization
const PHI = 1.618033988749895
const FIBONACCI_SEQUENCE = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144] as const

// φ-Ratio optimized animation timings
const ANIMATION_TIMINGS = {
  transition: Math.round(200 * PHI), // ~324ms
  stagger: Math.round(100 * PHI),    // ~162ms
  pulse: Math.round(1000 * PHI),     // ~1618ms
} as const

// Type definitions
interface TacticalObjective {
  id: string
  type: 'primary' | 'secondary' | 'defend'
  name: string
  lat: number
  lng: number
  status: 'pending' | 'in_progress' | 'completed' | 'failed'
  assignedSquads?: number[]
  priority?: 'low' | 'medium' | 'high'
  description?: string
}

interface SquadPosition {
  squadId: number
  squadName: string
  lat: number
  lng: number
  color: string
  memberCount: number
  status: 'active' | 'moving' | 'engaged'
}

interface IntelligenceReport {
  id: string
  type: 'warning' | 'success' | 'info' | 'critical'
  message: string
  source: string
  timestamp: string
  location?: { lat: number; lng: number }
}

interface TacticalPlanningTabProps {
  userRole: 'commander' | 'squad_leader' | 'infantry'
  selectedRegion?: string
  onRegionChange?: (region: string) => void
  tacticalObjectives?: TacticalObjective[]
  squadPositions?: SquadPosition[]
  onObjectiveUpdate?: (objective: TacticalObjective) => void
  onMapClick?: (lat: number, lng: number) => void
  className?: string
  operationId?: string
  userId?: string
}

const MOCK_OBJECTIVES: TacticalObjective[] = [
  {
    id: 'obj-1',
    type: 'primary',
    name: 'Westgate Bridge',
    lat: 45.2,
    lng: -75.8,
    status: 'in_progress',
    assignedSquads: [1],
    priority: 'high',
    description: 'Secure the main bridge crossing'
  },
  {
    id: 'obj-2',
    type: 'secondary',
    name: 'Forward Base',
    lat: 45.4,
    lng: -75.4,
    status: 'completed',
    assignedSquads: [2],
    priority: 'medium',
    description: 'Establish forward operating base'
  },
  {
    id: 'obj-3',
    type: 'defend',
    name: 'Supply Route',
    lat: 45.1,
    lng: -76.0,
    status: 'pending',
    assignedSquads: [3],
    priority: 'high',
    description: 'Protect main supply line'
  }
]

const MOCK_INTELLIGENCE: IntelligenceReport[] = [
  {
    id: 'intel-1',
    type: 'warning',
    message: 'Enemy armor spotted northeast of objective',
    source: 'Alpha Squad report',
    timestamp: '2 min ago'
  },
  {
    id: 'intel-2',
    type: 'success',
    message: 'Supply route secured successfully',
    source: 'Charlie Squad',
    timestamp: '5 min ago'
  },
  {
    id: 'intel-3',
    type: 'info',
    message: 'Weather clearing, visibility improving',
    source: 'Auto-detection',
    timestamp: '8 min ago'
  },
  {
    id: 'intel-4',
    type: 'critical',
    message: 'Heavy resistance at bridge approach',
    source: 'Bravo Squad contact',
    timestamp: '1 min ago'
  }
]

export const TacticalPlanningTab: React.FC<TacticalPlanningTabProps> = ({
  userRole,
  selectedRegion = 'DeadLandsHex',
  onRegionChange,
  tacticalObjectives = MOCK_OBJECTIVES,
  squadPositions = [],
  onObjectiveUpdate,
  onMapClick,
  className = '',
  operationId = 'demo-operation',
  userId = 'demo-user'
}) => {
  // State management
  const [objectives, setObjectives] = useState<TacticalObjective[]>(tacticalObjectives)
  const [intelligence, setIntelligence] = useState<IntelligenceReport[]>(MOCK_INTELLIGENCE)
  const [selectedObjective, setSelectedObjective] = useState<TacticalObjective | null>(null)
  const [showAddObjective, setShowAddObjective] = useState(false)
  const [mapMode, setMapMode] = useState<'view' | 'marker' | 'measure'>('view')

  // New objective form state
  const [newObjective, setNewObjective] = useState({
    name: '',
    type: 'primary' as const,
    priority: 'medium' as const,
    description: '',
    assignedSquads: [] as number[]
  })

  const handleMapClick = (lat: number, lng: number) => {
    if (mapMode === 'marker' && userRole === 'commander') {
      // Add tactical marker functionality
      console.log(`Adding marker at: ${lat}, ${lng}`)
    }

    if (onMapClick) {
      onMapClick(lat, lng)
    }
  }

  const handleObjectiveStatusChange = (objectiveId: string, status: TacticalObjective['status']) => {
    setObjectives(prev =>
      prev.map(obj =>
        obj.id === objectiveId ? { ...obj, status } : obj
      )
    )

    const updatedObjective = objectives.find(obj => obj.id === objectiveId)
    if (updatedObjective && onObjectiveUpdate) {
      onObjectiveUpdate({ ...updatedObjective, status })
    }
  }

  const handleAddObjective = () => {
    if (!newObjective.name.trim()) return

    const objective: TacticalObjective = {
      id: `obj-${Date.now()}`,
      name: newObjective.name,
      type: newObjective.type,
      priority: newObjective.priority,
      description: newObjective.description,
      status: 'pending',
      assignedSquads: newObjective.assignedSquads,
      lat: 45.0, // Default position - could be set via map click
      lng: -75.5
    }

    setObjectives(prev => [...prev, objective])
    setNewObjective({ name: '', type: 'primary', priority: 'medium', description: '', assignedSquads: [] })
    setShowAddObjective(false)
  }

  const getObjectiveStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-gray-600/20 text-gray-400'
      case 'in_progress': return 'bg-yellow-600/20 text-yellow-400'
      case 'completed': return 'bg-green-600/20 text-green-400'
      case 'failed': return 'bg-red-600/20 text-red-400'
      default: return 'bg-gray-600/20 text-gray-400'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-400'
      case 'medium': return 'text-yellow-400'
      case 'low': return 'text-blue-400'
      default: return 'text-gray-400'
    }
  }

  const getIntelligenceIcon = (type: string) => {
    switch (type) {
      case 'warning': return '⚠️'
      case 'success': return '✅'
      case 'info': return 'ℹ️'
      case 'critical': return '🚨'
      default: return '📡'
    }
  }

  const getIntelligenceColor = (type: string) => {
    switch (type) {
      case 'warning': return 'text-yellow-300'
      case 'success': return 'text-green-300'
      case 'info': return 'text-blue-300'
      case 'critical': return 'text-red-300'
      default: return 'text-gray-300'
    }
  }

  return (
    <motion.div
      className={`space-y-6 ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Map Controls - Mobile Optimized */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setMapMode('view')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all touch-manipulation ${
              mapMode === 'view'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
            }`}
            style={{ minHeight: Math.round(FIBONACCI_SEQUENCE[5] * 1.5) }} // Touch-friendly height
          >
            <span className="sm:hidden">👁️</span>
            <span className="hidden sm:inline">👁️ View</span>
          </button>

          {userRole === 'commander' && (
            <>
              <button
                onClick={() => setMapMode('marker')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all touch-manipulation ${
                  mapMode === 'marker'
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                }`}
                style={{ minHeight: Math.round(FIBONACCI_SEQUENCE[5] * 1.5) }} // Touch-friendly height
              >
                📍 Add Marker
              </button>

              <button
                onClick={() => setMapMode('measure')}
                className={`px-3 py-1.5 rounded text-sm transition-all ${
                  mapMode === 'measure'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                }`}
              >
                📏 Measure
              </button>
            </>
          )}
        </div>

        {userRole === 'commander' && (
          <button
            onClick={() => setShowAddObjective(true)}
            className="bg-green-600 hover:bg-green-700 px-3 py-1.5 rounded text-sm transition-all"
          >
            ➕ Add Objective
          </button>
        )}
      </div>

      {/* Main Map */}
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white">🗺️ Tactical Map</h3>
          <div className="text-xs text-gray-400">
            Mode: {mapMode === 'view' ? '👁️ Viewing' : mapMode === 'marker' ? '📍 Placing Markers' : '📏 Measuring'}
          </div>
        </div>

        <div className="rounded-lg border border-gray-600 overflow-hidden">
          <TacticalMap
            selectedRegion={selectedRegion}
            onRegionChange={onRegionChange}
            height="600px"
            showSquadPositions={true}
            squadPositions={squadPositions}
            objectives={objectives}
            onMapClick={handleMapClick}
            userRole={userRole}
            enableDrawing={true}
            operationId={operationId}
            userId={userId}
          />
        </div>
      </div>

      {/* Mission Objectives & Intelligence */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Mission Objectives */}
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-white">🎯 Mission Objectives</h3>
            <span className="text-xs text-gray-400">
              {objectives.filter(obj => obj.status === 'completed').length}/{objectives.length} Complete
            </span>
          </div>

          <div className="space-y-3">
            {objectives.map((objective, index) => (
              <motion.div
                key={objective.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`p-3 rounded-lg border cursor-pointer transition-all hover:bg-gray-800/50 ${
                  objective.type === 'primary' ? 'bg-red-600/10 border-red-500/30' :
                  objective.type === 'secondary' ? 'bg-yellow-600/10 border-yellow-500/30' :
                  'bg-blue-600/10 border-blue-500/30'
                }`}
                onClick={() => setSelectedObjective(objective)}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm">
                      {objective.type === 'primary' ? '🎯' :
                       objective.type === 'secondary' ? '📍' : '🛡️'}
                    </span>
                    <span className="font-medium text-white">{objective.name}</span>
                    <span className={`text-xs ${getPriorityColor(objective.priority || 'medium')}`}>
                      {objective.priority?.toUpperCase()}
                    </span>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded ${getObjectiveStatusColor(objective.status)}`}>
                    {objective.status.replace('_', ' ')}
                  </span>
                </div>

                {objective.description && (
                  <p className="text-sm text-gray-400 mb-2">{objective.description}</p>
                )}

                {objective.assignedSquads && objective.assignedSquads.length > 0 && (
                  <div className="flex items-center space-x-1">
                    <span className="text-xs text-gray-500">Assigned:</span>
                    {objective.assignedSquads.map(squadId => (
                      <span key={squadId} className="text-xs bg-gray-700 text-gray-300 px-1 rounded">
                        {['Alpha', 'Bravo', 'Charlie'][squadId - 1]}
                      </span>
                    ))}
                  </div>
                )}

                {userRole === 'commander' && (
                  <div className="flex gap-2 mt-2">
                    {objective.status !== 'completed' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleObjectiveStatusChange(objective.id,
                            objective.status === 'pending' ? 'in_progress' : 'completed'
                          )
                        }}
                        className="text-xs bg-green-600 hover:bg-green-700 px-2 py-1 rounded transition-colors"
                      >
                        {objective.status === 'pending' ? 'Start' : 'Complete'}
                      </button>
                    )}

                    {objective.status === 'in_progress' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleObjectiveStatusChange(objective.id, 'failed')
                        }}
                        className="text-xs bg-red-600 hover:bg-red-700 px-2 py-1 rounded transition-colors"
                      >
                        Mark Failed
                      </button>
                    )}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* Tactical Intelligence */}
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
          <h3 className="text-lg font-bold text-white mb-4">🧠 Tactical Intelligence</h3>

          <div className="space-y-3 max-h-96 overflow-y-auto">
            {intelligence.map((report, index) => (
              <motion.div
                key={report.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-3 bg-gray-800 rounded-lg"
              >
                <div className="flex items-start space-x-2">
                  <span className="text-sm mt-0.5">{getIntelligenceIcon(report.type)}</span>
                  <div className="flex-1">
                    <p className={`text-sm ${getIntelligenceColor(report.type)}`}>
                      {report.message}
                    </p>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs text-gray-400">{report.source}</span>
                      <span className="text-xs text-gray-500">{report.timestamp}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {userRole === 'commander' && (
            <div className="mt-4 pt-4 border-t border-gray-700">
              <button className="w-full bg-blue-600 hover:bg-blue-700 py-2 px-3 rounded text-sm transition-colors">
                📡 Request Intelligence Update
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Add Objective Modal */}
      <AnimatePresence>
        {showAddObjective && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowAddObjective(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gray-900 border border-gray-700 rounded-xl p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-lg font-bold text-white mb-4">🎯 Add Mission Objective</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-300 mb-1">Objective Name</label>
                  <input
                    type="text"
                    value={newObjective.name}
                    onChange={(e) => setNewObjective(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full bg-gray-800 border border-gray-600 rounded px-3 py-2 text-white"
                    placeholder="Enter objective name..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm text-gray-300 mb-1">Type</label>
                    <select
                      value={newObjective.type}
                      onChange={(e) => setNewObjective(prev => ({ ...prev, type: e.target.value as any }))}
                      className="w-full bg-gray-800 border border-gray-600 rounded px-3 py-2 text-white"
                    >
                      <option value="primary">Primary</option>
                      <option value="secondary">Secondary</option>
                      <option value="defend">Defend</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-300 mb-1">Priority</label>
                    <select
                      value={newObjective.priority}
                      onChange={(e) => setNewObjective(prev => ({ ...prev, priority: e.target.value as any }))}
                      className="w-full bg-gray-800 border border-gray-600 rounded px-3 py-2 text-white"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-300 mb-1">Description</label>
                  <textarea
                    value={newObjective.description}
                    onChange={(e) => setNewObjective(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full bg-gray-800 border border-gray-600 rounded px-3 py-2 text-white resize-none"
                    rows={3}
                    placeholder="Objective details..."
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => setShowAddObjective(false)}
                  className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <motion.button
                  onClick={handleAddObjective}
                  disabled={!newObjective.name.trim()}
                  className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 px-4 py-2 rounded text-white transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Add Objective
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Objective Details Modal */}
      <AnimatePresence>
        {selectedObjective && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedObjective(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gray-900 border border-gray-700 rounded-xl p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-white">{selectedObjective.name}</h2>
                <button
                  onClick={() => setSelectedObjective(null)}
                  className="text-gray-400 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-400">Type:</span>
                  <span className="text-white capitalize">{selectedObjective.type}</span>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-400">Status:</span>
                  <span className={`px-2 py-1 rounded text-xs ${getObjectiveStatusColor(selectedObjective.status)}`}>
                    {selectedObjective.status.replace('_', ' ')}
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-400">Priority:</span>
                  <span className={getPriorityColor(selectedObjective.priority || 'medium')}>
                    {selectedObjective.priority?.toUpperCase()}
                  </span>
                </div>

                {selectedObjective.description && (
                  <div>
                    <span className="text-sm text-gray-400">Description:</span>
                    <p className="text-white mt-1">{selectedObjective.description}</p>
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-400">Location:</span>
                  <span className="text-white text-sm">
                    {selectedObjective.lat.toFixed(3)}, {selectedObjective.lng.toFixed(3)}
                  </span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default TacticalPlanningTab