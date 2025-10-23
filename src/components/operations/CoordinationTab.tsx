'use client'

/**
 * Coordination Tab Component
 * Operation controls, logistics tracking, and supply management
 * φ-ratio optimized with mathematical animation timings
 */

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'

// Mathematical constants for φ-ratio optimization
const PHI = 1.618033988749895
const FIBONACCI_SEQUENCE = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144] as const

// φ-Ratio optimized animation timings
const ANIMATION_TIMINGS = {
  transition: Math.round(200 * PHI), // ~324ms
  stagger: Math.round(100 * PHI),    // ~162ms
  pulse: Math.round(1000 * PHI),     // ~1618ms
  hover: Math.round(120 * PHI),      // ~194ms
} as const

// Type definitions
interface Participant {
  id: number
  discordName: string
  status: 'confirmed' | 'maybe' | 'no_show'
  squadId?: number
  experience?: number
  leadership?: number
}

interface SupplyCategory {
  id: string
  name: string
  icon: string
  percentage: number
  color: string
  status: 'good' | 'warning' | 'critical'
}

interface SupplyRequest {
  id: string
  squadName: string
  item: string
  priority: 'low' | 'medium' | 'high'
  timestamp: string
}

interface OperationData {
  status: 'preparing' | 'active' | 'completed'
}

interface CoordinationTabProps {
  userRole: 'commander' | 'squad_leader' | 'infantry'
  userSquadId?: number | null
  participants: Participant[]
  operationData: OperationData
  onStartOperation?: () => void
  onCompleteOperation?: () => void
  onBroadcast?: (message: string) => void
  onEmergencyAlert?: () => void
  onQuickPoll?: (question: string) => void
  className?: string
}

const SUPPLY_CATEGORIES: SupplyCategory[] = [
  { id: 'weapons', name: 'Weapons', icon: '🔫', percentage: 87, color: 'green', status: 'good' },
  { id: 'medical', name: 'Medical', icon: '💊', percentage: 34, color: 'yellow', status: 'warning' },
  { id: 'engineering', name: 'Engineering', icon: '🛠️', percentage: 92, color: 'blue', status: 'good' },
  { id: 'armor', name: 'Armor', icon: '🛡️', percentage: 12, color: 'red', status: 'critical' }
]

const MOCK_SUPPLY_REQUESTS: SupplyRequest[] = [
  { id: '1', squadName: 'Alpha Squad', item: 'Medical supplies', priority: 'high', timestamp: '2 min ago' },
  { id: '2', squadName: 'Bravo Squad', item: 'Ammunition resupply', priority: 'medium', timestamp: '5 min ago' },
  { id: '3', squadName: 'Charlie Squad', item: 'Engineering tools', priority: 'low', timestamp: '8 min ago' }
]

export const CoordinationTab: React.FC<CoordinationTabProps> = ({
  userRole,
  userSquadId,
  participants,
  operationData,
  onStartOperation,
  onCompleteOperation,
  onBroadcast,
  onEmergencyAlert,
  onQuickPoll,
  className = ''
}) => {
  // State management
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['operation-control', 'logistics']))
  const [supplyRequests, setSupplyRequests] = useState<SupplyRequest[]>(MOCK_SUPPLY_REQUESTS)
  const [showRequestSupplies, setShowRequestSupplies] = useState(false)
  const [requestItem, setRequestItem] = useState('')

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => {
      const newSet = new Set(prev)
      if (newSet.has(sectionId)) {
        newSet.delete(sectionId)
      } else {
        newSet.add(sectionId)
      }
      return newSet
    })
  }

  const handleApproveRequest = (requestId: string) => {
    setSupplyRequests(prev => prev.filter(req => req.id !== requestId))
  }

  const handleDenyRequest = (requestId: string) => {
    setSupplyRequests(prev => prev.filter(req => req.id !== requestId))
  }

  const handleRequestSupplies = () => {
    if (!requestItem.trim()) return

    const squadName = ['Alpha', 'Bravo', 'Charlie'][userSquadId! - 1] || 'Unknown'
    const newRequest: SupplyRequest = {
      id: Date.now().toString(),
      squadName: `${squadName} Squad`,
      item: requestItem,
      priority: 'medium',
      timestamp: 'Just now'
    }

    setSupplyRequests(prev => [newRequest, ...prev])
    setRequestItem('')
    setShowRequestSupplies(false)
  }

  const handleSquadMessage = () => {
    if (onBroadcast) {
      const squadName = ['Alpha', 'Bravo', 'Charlie'][userSquadId! - 1]
      onBroadcast(`Squad ${squadName} - `)
    }
  }

  const handleSetRallyPoint = () => {
    alert('Squad rally point set! All squad members notified.')
  }

  const getSupplyStatusColor = (status: string) => {
    switch (status) {
      case 'good': return 'text-green-400'
      case 'warning': return 'text-yellow-400'
      case 'critical': return 'text-red-400'
      default: return 'text-gray-400'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-600/20 text-red-300'
      case 'medium': return 'bg-yellow-600/20 text-yellow-300'
      case 'low': return 'bg-blue-600/20 text-blue-300'
      default: return 'bg-gray-600/20 text-gray-300'
    }
  }

  // Calculate squad statistics
  const squadStats = [1, 2, 3].map(squadId => {
    const squadMembers = participants.filter(p => p.squadId === squadId)
    const squadName = ['Alpha', 'Bravo', 'Charlie'][squadId - 1]
    const confirmedMembers = squadMembers.filter(p => p.status === 'confirmed')
    const avgExperience = squadMembers.reduce((sum, p) => sum + (p.experience || 0), 0) / Math.max(squadMembers.length, 1)
    const avgLeadership = squadMembers.reduce((sum, p) => sum + (p.leadership || 0), 0) / Math.max(squadMembers.length, 1)

    return {
      id: squadId,
      name: squadName,
      memberCount: squadMembers.length,
      confirmedCount: confirmedMembers.length,
      avgExperience: Math.round(avgExperience),
      avgLeadership: Math.round(avgLeadership)
    }
  }).filter(squad => squad.memberCount > 0)

  return (
    <motion.div
      className={`space-y-6 ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Operation Control Section */}
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white">
            {userRole === 'commander' ? '👑 Operation Control' :
             userRole === 'squad_leader' ? '⭐ Squad Leadership' :
             '🎯 Available Actions'}
          </h3>
          <button
            onClick={() => toggleSection('operation-control')}
            className="text-gray-400 hover:text-white transition-colors"
          >
            {expandedSections.has('operation-control') ? '▼' : '▶'}
          </button>
        </div>

        <AnimatePresence>
          {expandedSections.has('operation-control') && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: ANIMATION_TIMINGS.transition / 1000 }}
              className="space-y-3"
            >
              {/* Commander Controls */}
              {userRole === 'commander' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {operationData.status === 'preparing' && onStartOperation && (
                    <motion.button
                      onClick={onStartOperation}
                      className="bg-green-600 hover:bg-green-700 py-3 px-4 rounded-lg font-medium transition-all"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      🚀 Start Operation
                    </motion.button>
                  )}

                  {operationData.status === 'active' && onCompleteOperation && (
                    <motion.button
                      onClick={onCompleteOperation}
                      className="bg-blue-600 hover:bg-blue-700 py-3 px-4 rounded-lg font-medium transition-all"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      ✅ Complete Operation
                    </motion.button>
                  )}

                  <motion.button
                    onClick={() => onBroadcast && onBroadcast('')}
                    className="bg-indigo-600 hover:bg-indigo-700 py-3 px-4 rounded-lg font-medium transition-all"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    📢 Broadcast to All
                  </motion.button>

                  <motion.button
                    onClick={onEmergencyAlert}
                    className="bg-red-600 hover:bg-red-700 py-3 px-4 rounded-lg font-medium transition-all"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    🚨 Emergency Alert
                  </motion.button>
                </div>
              )}

              {/* Squad Leader Controls */}
              {userRole === 'squad_leader' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <motion.button
                    onClick={handleSquadMessage}
                    className="bg-indigo-600 hover:bg-indigo-700 py-3 px-4 rounded-lg font-medium transition-all"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    📢 Message My Squad
                  </motion.button>

                  <motion.button
                    onClick={() => onQuickPoll && onQuickPoll('Squad ready for next objective?')}
                    className="bg-blue-600 hover:bg-blue-700 py-3 px-4 rounded-lg font-medium transition-all"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    📊 Squad Ready Check
                  </motion.button>

                  <motion.button
                    onClick={handleSetRallyPoint}
                    className="bg-yellow-600 hover:bg-yellow-700 py-3 px-4 rounded-lg font-medium transition-all"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    📍 Set Rally Point
                  </motion.button>

                  <motion.button
                    onClick={() => setShowRequestSupplies(true)}
                    className="bg-orange-600 hover:bg-orange-700 py-3 px-4 rounded-lg font-medium transition-all"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    📋 Request Supplies
                  </motion.button>
                </div>
              )}

              {/* Infantry Controls */}
              {userRole === 'infantry' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <motion.button
                    onClick={() => alert('Position shared with squad!')}
                    className="bg-purple-600 hover:bg-purple-700 py-3 px-4 rounded-lg font-medium transition-all"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    📍 Share Position
                  </motion.button>

                  <motion.button
                    onClick={() => setShowRequestSupplies(true)}
                    className="bg-gray-600 hover:bg-gray-500 py-3 px-4 rounded-lg font-medium transition-all"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    🎒 Request Equipment
                  </motion.button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Equipment & Logistics Section */}
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white">🎒 Equipment & Logistics</h3>
          <button
            onClick={() => toggleSection('logistics')}
            className="text-gray-400 hover:text-white transition-colors"
          >
            {expandedSections.has('logistics') ? '▼' : '▶'}
          </button>
        </div>

        <AnimatePresence>
          {expandedSections.has('logistics') && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: ANIMATION_TIMINGS.transition / 1000 }}
              className="space-y-4"
            >
              {/* Supply Overview */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {SUPPLY_CATEGORIES.map((category, index) => (
                  <motion.div
                    key={category.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className={`p-3 bg-${category.color}-600/10 border border-${category.color}-500/30 rounded-lg`}
                  >
                    <div className="flex justify-between items-center mb-2">
                      <span className={`text-${category.color}-300 text-sm flex items-center`}>
                        <span className="mr-1">{category.icon}</span>
                        {category.name}
                      </span>
                      <span className={`font-bold text-${category.color}-400`}>
                        {category.percentage}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-1.5">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${category.percentage}%` }}
                        transition={{ duration: 1, delay: index * 0.2 }}
                        className={`bg-${category.color}-500 h-1.5 rounded-full`}
                      />
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Supply Requests */}
              {userRole === 'commander' && supplyRequests.length > 0 && (
                <div className="p-4 bg-gray-800 rounded-lg">
                  <h4 className="text-sm font-medium text-gray-300 mb-3">📋 Pending Requests</h4>
                  <div className="space-y-2">
                    {supplyRequests.map((request) => (
                      <motion.div
                        key={request.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex justify-between items-center text-sm p-2 bg-gray-700 rounded"
                      >
                        <div className="flex-1">
                          <span className="text-white">{request.squadName}: {request.item}</span>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className={`text-xs px-2 py-1 rounded ${getPriorityColor(request.priority)}`}>
                              {request.priority}
                            </span>
                            <span className="text-xs text-gray-400">{request.timestamp}</span>
                          </div>
                        </div>
                        <div className="flex gap-2 ml-3">
                          <button
                            onClick={() => handleApproveRequest(request.id)}
                            className="bg-green-600 hover:bg-green-700 px-2 py-1 rounded text-white text-xs"
                          >
                            ✓
                          </button>
                          <button
                            onClick={() => handleDenyRequest(request.id)}
                            className="bg-red-600 hover:bg-red-700 px-2 py-1 rounded text-white text-xs"
                          >
                            ✗
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* Logistics Actions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {userRole === 'commander' && (
                  <>
                    <button className="bg-purple-600 hover:bg-purple-700 py-2 px-3 rounded text-sm transition-all">
                      📦 Manage Inventory
                    </button>
                    <button className="bg-green-600 hover:bg-green-700 py-2 px-3 rounded text-sm transition-all">
                      🚚 Schedule Resupply
                    </button>
                  </>
                )}

                {userRole === 'squad_leader' && (
                  <>
                    <button
                      onClick={() => setShowRequestSupplies(true)}
                      className="bg-orange-600 hover:bg-orange-700 py-2 px-3 rounded text-sm transition-all"
                    >
                      📋 Request Supplies
                    </button>
                    <button className="bg-blue-600 hover:bg-blue-700 py-2 px-3 rounded text-sm transition-all">
                      📊 Squad Inventory
                    </button>
                  </>
                )}

                {userRole === 'infantry' && (
                  <button className="bg-gray-600 hover:bg-gray-500 py-2 px-3 rounded text-sm transition-all">
                    🎒 My Equipment
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Squad Statistics */}
      {userRole === 'commander' && (
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-white">📊 Squad Analytics</h3>
            <button
              onClick={() => toggleSection('squad-stats')}
              className="text-gray-400 hover:text-white transition-colors"
            >
              {expandedSections.has('squad-stats') ? '▼' : '▶'}
            </button>
          </div>

          <AnimatePresence>
            {expandedSections.has('squad-stats') && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: ANIMATION_TIMINGS.transition / 1000 }}
                className="space-y-3"
              >
                {squadStats.map((squad, index) => (
                  <motion.div
                    key={squad.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="p-3 bg-gray-800 rounded-lg"
                  >
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium text-white">{squad.name} Squad</span>
                      <span className="text-xs text-gray-400">{squad.confirmedCount} active</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-gray-400">Avg XP:</span>
                        <span className="ml-1 text-white">{squad.avgExperience}</span>
                      </div>
                      <div>
                        <span className="text-gray-400">Leadership:</span>
                        <span className="ml-1 text-white">{squad.avgLeadership}%</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Share Operation */}
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">📤 Share Operation</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <motion.button
            className="bg-indigo-600 hover:bg-indigo-700 py-3 px-4 rounded-lg font-medium transition-all"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            📱 Share to Discord
          </motion.button>
          <motion.button
            className="bg-gray-700 hover:bg-gray-600 py-3 px-4 rounded-lg font-medium transition-all"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            📋 Copy Invite Link
          </motion.button>
        </div>
      </div>

      {/* Supply Request Modal */}
      <AnimatePresence>
        {showRequestSupplies && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowRequestSupplies(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gray-900 border border-gray-700 rounded-xl p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-lg font-bold text-white mb-4">📋 Request Supplies</h2>

              <input
                type="text"
                value={requestItem}
                onChange={(e) => setRequestItem(e.target.value)}
                placeholder="What supplies do you need?"
                className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:border-blue-500 focus:outline-none transition-colors mb-4"
                autoFocus
              />

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowRequestSupplies(false)}
                  className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <motion.button
                  onClick={handleRequestSupplies}
                  disabled={!requestItem.trim()}
                  className="bg-orange-600 hover:bg-orange-700 disabled:bg-gray-600 px-4 py-2 rounded-lg text-white font-medium transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Send Request
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default CoordinationTab