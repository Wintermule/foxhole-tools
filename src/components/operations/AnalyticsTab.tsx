'use client'

/**
 * Analytics Tab Component
 * Advanced performance metrics, squad analytics, and real-time reporting
 * φ-ratio optimized with mathematical chart animations
 */

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'motion/react'

// Mathematical constants for φ-ratio optimization
const PHI = 1.618033988749895
const FIBONACCI_SEQUENCE = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144] as const

// φ-Ratio optimized animation timings
const ANIMATION_TIMINGS = {
  transition: Math.round(200 * PHI), // ~324ms
  stagger: Math.round(100 * PHI),    // ~162ms
  pulse: Math.round(1000 * PHI),     // ~1618ms
  chartDraw: Math.round(800 * PHI),  // ~1295ms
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

interface PerformanceMetric {
  id: string
  name: string
  value: number
  unit: string
  trend: 'up' | 'down' | 'stable'
  trendValue: number
  description: string
  color: string
}

interface SquadPerformance {
  squadId: number
  squadName: string
  performance: number
  efficiency: number
  coordination: number
  responseTime: number
  objectives: number
  medals: string[]
}

interface ActivityItem {
  id: string
  type: 'join' | 'objective' | 'communication' | 'system'
  message: string
  timestamp: string
  user?: string
  squad?: string
}

interface AnalyticsTabProps {
  userRole: 'commander' | 'squad_leader' | 'infantry'
  participants: Participant[]
  className?: string
}

const PERFORMANCE_METRICS: PerformanceMetric[] = [
  {
    id: 'efficiency',
    name: 'Operation Efficiency',
    value: 87,
    unit: '%',
    trend: 'up',
    trendValue: 12,
    description: 'Overall operational effectiveness',
    color: 'blue'
  },
  {
    id: 'objectives',
    name: 'Objective Success',
    value: 67,
    unit: '%',
    trend: 'stable',
    trendValue: 0,
    description: 'Mission objective completion rate',
    color: 'green'
  },
  {
    id: 'response',
    name: 'Avg Response Time',
    value: 4.2,
    unit: 'min',
    trend: 'down',
    trendValue: -1.1,
    description: 'Average response time to commands',
    color: 'purple'
  },
  {
    id: 'coordination',
    name: 'Squad Coordination',
    value: 94,
    unit: '%',
    trend: 'up',
    trendValue: 3,
    description: 'Inter-squad coordination efficiency',
    color: 'orange'
  }
]

const MOCK_SQUAD_PERFORMANCE: SquadPerformance[] = [
  {
    squadId: 1,
    squadName: 'Alpha Squad',
    performance: 95,
    efficiency: 92,
    coordination: 88,
    responseTime: 3.2,
    objectives: 2,
    medals: ['🥇', '⚡', '🎯']
  },
  {
    squadId: 3,
    squadName: 'Charlie Squad',
    performance: 89,
    efficiency: 91,
    coordination: 85,
    responseTime: 4.1,
    objectives: 1,
    medals: ['🥈', '🛡️']
  },
  {
    squadId: 2,
    squadName: 'Bravo Squad',
    performance: 84,
    efficiency: 86,
    coordination: 82,
    responseTime: 5.3,
    objectives: 1,
    medals: ['🥉']
  }
]

const MOCK_ACTIVITY: ActivityItem[] = [
  {
    id: 'act-1',
    type: 'join',
    message: 'SteelArrow#2468 joined the operation',
    timestamp: '2 minutes ago',
    user: 'SteelArrow#2468'
  },
  {
    id: 'act-2',
    type: 'objective',
    message: 'Objective "Forward Base" marked as complete',
    timestamp: '5 minutes ago',
    squad: 'Charlie Squad'
  },
  {
    id: 'act-3',
    type: 'communication',
    message: 'Tactical map updated with new markers',
    timestamp: '8 minutes ago',
    user: 'GhostWolf#1234'
  },
  {
    id: 'act-4',
    type: 'system',
    message: 'Ready check initiated by commander',
    timestamp: '12 minutes ago'
  },
  {
    id: 'act-5',
    type: 'join',
    message: 'FireShield#7890 confirmed attendance',
    timestamp: '15 minutes ago',
    user: 'FireShield#7890'
  }
]

export const AnalyticsTab: React.FC<AnalyticsTabProps> = ({
  userRole,
  participants,
  className = ''
}) => {
  // State management
  const [metrics] = useState<PerformanceMetric[]>(PERFORMANCE_METRICS)
  const [squadPerformance] = useState<SquadPerformance[]>(MOCK_SQUAD_PERFORMANCE)
  const [activity, setActivity] = useState<ActivityItem[]>(MOCK_ACTIVITY)
  const [selectedTimeframe, setSelectedTimeframe] = useState<'hour' | 'operation' | 'day'>('operation')
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['metrics', 'squads', 'activity']))

  // Simulated real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate new activity
      const newActivity: ActivityItem = {
        id: `act-${Date.now()}`,
        type: Math.random() > 0.5 ? 'communication' : 'system',
        message: Math.random() > 0.5 ? 'Squad position updated' : 'System health check completed',
        timestamp: 'Just now'
      }

      setActivity(prev => [newActivity, ...prev.slice(0, 9)]) // Keep last 10 items
    }, 30000) // Update every 30 seconds

    return () => clearInterval(interval)
  }, [])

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

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'join': return '👤'
      case 'objective': return '🎯'
      case 'communication': return '💬'
      case 'system': return '⚙️'
      default: return '📡'
    }
  }

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'join': return 'text-green-400'
      case 'objective': return 'text-blue-400'
      case 'communication': return 'text-purple-400'
      case 'system': return 'text-gray-400'
      default: return 'text-gray-400'
    }
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return '↗️'
      case 'down': return '↘️'
      case 'stable': return '➡️'
      default: return '➡️'
    }
  }

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up': return 'text-green-400'
      case 'down': return 'text-red-400'
      case 'stable': return 'text-gray-400'
      default: return 'text-gray-400'
    }
  }

  // Calculate overall stats
  const totalParticipants = participants.length
  const confirmedParticipants = participants.filter(p => p.status === 'confirmed').length
  const avgExperience = participants.reduce((sum, p) => sum + (p.experience || 0), 0) / Math.max(participants.length, 1)
  const avgLeadership = participants.reduce((sum, p) => sum + (p.leadership || 0), 0) / Math.max(participants.length, 1)

  return (
    <motion.div
      className={`space-y-6 ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Analytics Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">📊 Analytics Dashboard</h2>
        <div className="flex items-center space-x-3">
          <select
            value={selectedTimeframe}
            onChange={(e) => setSelectedTimeframe(e.target.value as any)}
            className="bg-gray-800 border border-gray-600 rounded px-3 py-1.5 text-sm text-white"
          >
            <option value="hour">Last Hour</option>
            <option value="operation">This Operation</option>
            <option value="day">Last 24h</option>
          </select>
          <div className="text-xs text-gray-400">
            🕒 Updated: {new Date().toLocaleTimeString()}
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white">📈 Performance Metrics</h3>
          <button
            onClick={() => toggleSection('metrics')}
            className="text-gray-400 hover:text-white transition-colors"
          >
            {expandedSections.has('metrics') ? '▼' : '▶'}
          </button>
        </div>

        <AnimatePresence>
          {expandedSections.has('metrics') && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: ANIMATION_TIMINGS.transition / 1000 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
            >
              {metrics.map((metric, index) => (
                <motion.div
                  key={metric.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-4 bg-${metric.color}-600/10 border border-${metric.color}-500/30 rounded-lg`}
                >
                  <div className={`text-${metric.color}-300 text-xs font-medium mb-1`}>
                    {metric.name}
                  </div>
                  <div className={`text-${metric.color}-400 text-2xl font-bold mb-1`}>
                    {metric.value}{metric.unit}
                  </div>
                  <div className={`text-xs ${getTrendColor(metric.trend)} flex items-center`}>
                    <span className="mr-1">{getTrendIcon(metric.trend)}</span>
                    {metric.trend === 'down' ? '' : '+'}{metric.trendValue}
                    {metric.unit === '%' ? 'pp' : metric.unit} from last op
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Squad Performance */}
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white">🏆 Squad Performance Rankings</h3>
          <button
            onClick={() => toggleSection('squads')}
            className="text-gray-400 hover:text-white transition-colors"
          >
            {expandedSections.has('squads') ? '▼' : '▶'}
          </button>
        </div>

        <AnimatePresence>
          {expandedSections.has('squads') && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: ANIMATION_TIMINGS.transition / 1000 }}
              className="space-y-4"
            >
              {squadPerformance.map((squad, index) => {
                const medalColors = ['text-yellow-400', 'text-gray-300', 'text-orange-400']
                const rankingIcons = ['🥇', '🥈', '🥉']

                return (
                  <motion.div
                    key={squad.squadId}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="p-4 bg-gray-800 rounded-lg"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <span className={`text-2xl ${medalColors[index] || 'text-gray-400'}`}>
                          {rankingIcons[index] || '🏅'}
                        </span>
                        <div>
                          <div className="font-medium text-white">{squad.squadName}</div>
                          <div className="flex items-center space-x-1">
                            {squad.medals.map((medal, i) => (
                              <span key={i} className="text-sm">{medal}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-2xl font-bold ${index === 0 ? 'text-green-400' : index === 1 ? 'text-blue-400' : 'text-yellow-400'}`}>
                          {squad.performance}%
                        </div>
                        <div className="text-xs text-gray-400">Overall Score</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                      <div>
                        <span className="text-gray-400">Efficiency:</span>
                        <div className="flex items-center space-x-2 mt-1">
                          <div className="flex-1 bg-gray-700 rounded-full h-1.5">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${squad.efficiency}%` }}
                              transition={{ duration: 1, delay: index * 0.2 }}
                              className="bg-blue-500 h-1.5 rounded-full"
                            />
                          </div>
                          <span className="text-white text-xs">{squad.efficiency}%</span>
                        </div>
                      </div>

                      <div>
                        <span className="text-gray-400">Coordination:</span>
                        <div className="flex items-center space-x-2 mt-1">
                          <div className="flex-1 bg-gray-700 rounded-full h-1.5">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${squad.coordination}%` }}
                              transition={{ duration: 1, delay: index * 0.2 + 0.1 }}
                              className="bg-purple-500 h-1.5 rounded-full"
                            />
                          </div>
                          <span className="text-white text-xs">{squad.coordination}%</span>
                        </div>
                      </div>

                      <div>
                        <span className="text-gray-400">Response Time:</span>
                        <div className="text-white font-medium mt-1">{squad.responseTime}m</div>
                      </div>

                      <div>
                        <span className="text-gray-400">Objectives:</span>
                        <div className="text-white font-medium mt-1">{squad.objectives} completed</div>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Operation Statistics */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Key Stats */}
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
          <h3 className="text-lg font-bold text-white mb-4">📋 Operation Statistics</h3>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Total Participants:</span>
              <span className="text-white font-bold">{totalParticipants}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-400">Confirmed:</span>
              <span className="text-green-400 font-bold">{confirmedParticipants}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-400">Avg Experience:</span>
              <span className="text-blue-400 font-bold">{Math.round(avgExperience)} XP</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-400">Avg Leadership:</span>
              <span className="text-purple-400 font-bold">{Math.round(avgLeadership)}%</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-400">Active Squads:</span>
              <span className="text-yellow-400 font-bold">{squadPerformance.length}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-400">Operation Duration:</span>
              <span className="text-gray-300 font-bold">42:15</span>
            </div>
          </div>
        </div>

        {/* Activity Feed */}
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-white">📈 Recent Activity</h3>
            <button
              onClick={() => toggleSection('activity')}
              className="text-gray-400 hover:text-white transition-colors"
            >
              {expandedSections.has('activity') ? '▼' : '▶'}
            </button>
          </div>

          <AnimatePresence>
            {expandedSections.has('activity') && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: ANIMATION_TIMINGS.transition / 1000 }}
                className="space-y-3 max-h-80 overflow-y-auto"
              >
                {activity.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-start space-x-3 p-3 bg-gray-800/50 rounded-lg"
                  >
                    <div className="w-2 h-2 bg-green-400 rounded-full mt-2 flex-shrink-0"></div>
                    <div className="flex-1 min-w-0">
                      <div className={`text-sm ${getActivityColor(item.type)}`}>
                        <span className="mr-2">{getActivityIcon(item.type)}</span>
                        {item.message}
                      </div>
                      <div className="text-xs text-gray-400 mt-1 flex items-center justify-between">
                        <span>{item.timestamp}</span>
                        {item.user && (
                          <span className="text-blue-400">@{item.user.split('#')[0]}</span>
                        )}
                        {item.squad && (
                          <span className="text-yellow-400">{item.squad}</span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Export & Reports */}
      {userRole === 'commander' && (
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
          <h3 className="text-lg font-bold text-white mb-4">📊 Reports & Export</h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <motion.button
              className="bg-blue-600 hover:bg-blue-700 py-3 px-4 rounded-lg font-medium transition-all"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              📈 Generate Report
            </motion.button>

            <motion.button
              className="bg-green-600 hover:bg-green-700 py-3 px-4 rounded-lg font-medium transition-all"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              📊 Export Data
            </motion.button>

            <motion.button
              className="bg-purple-600 hover:bg-purple-700 py-3 px-4 rounded-lg font-medium transition-all"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              📧 Email Summary
            </motion.button>
          </div>
        </div>
      )}
    </motion.div>
  )
}

export default AnalyticsTab