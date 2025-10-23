'use client'

/**
 * Operation Overview Tab Component
 * Clean summary view with key operation metrics and quick actions
 */

import React from 'react'
import { motion } from 'motion/react'

interface OverviewTabProps {
  operationData: {
    name: string
    code: string
    status: 'preparing' | 'active' | 'completed' | 'cancelled'
    scheduledTime: string
    description: string
    region: string
    primaryObjective: string
  }
  participantCount: number
  squadCount: number
  userRole: string
  onStartOperation?: () => void
  onCompleteOperation?: () => void
  onEmergencyAlert?: () => void
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  operationData,
  participantCount,
  squadCount,
  userRole,
  onStartOperation,
  onCompleteOperation,
  onEmergencyAlert
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'preparing': return 'bg-yellow-600/20 text-yellow-400 border-yellow-500/30'
      case 'active': return 'bg-green-600/20 text-green-400 border-green-500/30'
      case 'completed': return 'bg-blue-600/20 text-blue-400 border-blue-500/30'
      case 'cancelled': return 'bg-red-600/20 text-red-400 border-red-500/30'
      default: return 'bg-gray-600/20 text-gray-400 border-gray-500/30'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'preparing': return '⏳'
      case 'active': return '🔥'
      case 'completed': return '✅'
      case 'cancelled': return '❌'
      default: return '❓'
    }
  }

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Operation Header - Mobile Optimized */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
          <div className="flex-1 min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-white mb-2 truncate">{operationData.name}</h1>
            <div className="flex flex-col xs:flex-row xs:items-center gap-2 xs:gap-4 text-sm text-gray-400">
              <span className="flex items-center gap-1">
                <span>📋</span>
                <span className="font-mono">{operationData.code}</span>
              </span>
              <span className="flex items-center gap-1">
                <span>🗺️</span>
                <span>{operationData.region}</span>
              </span>
              <span className="flex items-center gap-1">
                <span>⏰</span>
                <span className="hidden sm:inline" suppressHydrationWarning>{new Date(operationData.scheduledTime).toLocaleString()}</span>
                <span className="sm:hidden" suppressHydrationWarning>{new Date(operationData.scheduledTime).toLocaleDateString()}</span>
              </span>
            </div>
          </div>
          <div className={`self-start md:self-center px-4 py-2 rounded-lg border ${getStatusColor(operationData.status)} flex items-center gap-2 min-w-0`}>
            <span className="text-lg">{getStatusIcon(operationData.status)}</span>
            <span className="capitalize font-medium whitespace-nowrap">{operationData.status}</span>
          </div>
        </div>

        {operationData.description && (
          <p className="text-gray-300 leading-relaxed">{operationData.description}</p>
        )}
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-bold text-white">{participantCount}</p>
              <p className="text-sm text-gray-400">Participants</p>
            </div>
            <div className="text-3xl">👥</div>
          </div>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-bold text-white">{squadCount}</p>
              <p className="text-sm text-gray-400">Active Squads</p>
            </div>
            <div className="text-3xl">🛡️</div>
          </div>
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-bold text-white capitalize">{userRole}</p>
              <p className="text-sm text-gray-400">Your Role</p>
            </div>
            <div className="text-3xl">
              {userRole === 'commander' ? '👑' :
               userRole === 'squad_leader' ? '⭐' : '🎯'}
            </div>
          </div>
        </div>
      </div>

      {/* Mission Overview */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">🎯 Mission Overview</h3>
        <div className="space-y-3">
          <div>
            <span className="text-gray-400 text-sm">Primary Objective:</span>
            <p className="text-white font-medium">{operationData.primaryObjective}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div className="bg-gray-900/50 rounded-lg p-3">
              <div className="text-sm text-gray-400 mb-1">Engagement Rules</div>
              <div className="text-white">⚔️ Standard Protocol</div>
            </div>
            <div className="bg-gray-900/50 rounded-lg p-3">
              <div className="text-sm text-gray-400 mb-1">Communication</div>
              <div className="text-white">📻 Command Channel Active</div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      {userRole === 'commander' && (
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
          <h3 className="text-lg font-bold text-white mb-4">⚡ Command Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {operationData.status === 'preparing' && onStartOperation && (
              <button
                onClick={onStartOperation}
                className="bg-green-600 hover:bg-green-700 py-3 px-4 rounded-lg font-medium transition-colors text-left"
              >
                🚀 Start Operation
              </button>
            )}

            {operationData.status === 'active' && onCompleteOperation && (
              <button
                onClick={onCompleteOperation}
                className="bg-blue-600 hover:bg-blue-700 py-3 px-4 rounded-lg font-medium transition-colors text-left"
              >
                ✅ Complete Operation
              </button>
            )}

            <button
              className="bg-indigo-600 hover:bg-indigo-700 py-3 px-4 rounded-lg font-medium transition-colors text-left"
            >
              📢 Broadcast Message
            </button>

            {onEmergencyAlert && (
              <button
                onClick={onEmergencyAlert}
                className="bg-red-600 hover:bg-red-700 py-3 px-4 rounded-lg font-medium transition-colors text-left"
              >
                🚨 Emergency Alert
              </button>
            )}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="bg-gray-800 border border-gray-700 rounded-xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">📈 Recent Activity</h3>
        <div className="space-y-3">
          <div className="flex items-center space-x-3 p-3 bg-gray-900/50 rounded-lg">
            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            <div className="flex-1">
              <div className="text-sm text-white">Alpha Squad joined the operation</div>
              <div className="text-xs text-gray-400">2 minutes ago</div>
            </div>
          </div>

          <div className="flex items-center space-x-3 p-3 bg-gray-900/50 rounded-lg">
            <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
            <div className="flex-1">
              <div className="text-sm text-white">Tactical map updated with new markers</div>
              <div className="text-xs text-gray-400">5 minutes ago</div>
            </div>
          </div>

          <div className="flex items-center space-x-3 p-3 bg-gray-900/50 rounded-lg">
            <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
            <div className="flex-1">
              <div className="text-sm text-white">Ready check initiated</div>
              <div className="text-xs text-gray-400">8 minutes ago</div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default OverviewTab