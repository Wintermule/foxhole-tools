'use client'

/**
 * Communications Tab Component
 * Advanced voice coordination, quick polls, and real-time messaging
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
  toast: Math.round(300 * PHI),      // ~486ms
} as const

// Type definitions
interface Poll {
  id: number
  question: string
  options: string[]
  votes: Record<string, number>
  timestamp: string
}

interface Message {
  id: number
  type: 'system' | 'broadcast' | 'poll'
  text: string
  timestamp: string
}

interface Squad {
  id: number
  name: string
  color: string
  connected: number
  maxSize: number
}

interface CommunicationsTabProps {
  userRole: 'commander' | 'squad_leader' | 'infantry'
  userSquadId?: number | null
  participantCount: number
  onBroadcast?: (message: string) => void
  onQuickPoll?: (question: string) => void
  className?: string
}

const VOICE_SQUADS: Squad[] = [
  { id: 1, name: 'Alpha Squad', color: 'red', connected: 4, maxSize: 5 },
  { id: 2, name: 'Bravo Squad', color: 'blue', connected: 4, maxSize: 6 },
  { id: 3, name: 'Charlie Squad', color: 'green', connected: 3, maxSize: 4 }
]

const QUICK_POLL_TEMPLATES = [
  { label: '📊 Ready check', question: 'Are you ready to move out?' },
  { label: '📦 Supply check', question: 'Do you need supplies?' },
  { label: '🏠 Regroup check', question: 'Should we regroup at base?' },
  { label: '⚡ Status check', question: 'What is your current status?' },
  { label: '🎯 Objective check', question: 'Are you ready for next objective?' }
]

export const CommunicationsTab: React.FC<CommunicationsTabProps> = ({
  userRole,
  userSquadId,
  participantCount,
  onBroadcast,
  onQuickPoll,
  className = ''
}) => {
  // Communication state
  const [broadcastMessage, setBroadcastMessage] = useState('')
  const [showBroadcast, setShowBroadcast] = useState(false)
  const [activePoll, setActivePoll] = useState<Poll | null>(null)

  // Voice state
  const [voiceConnected, setVoiceConnected] = useState(false)
  const [currentChannel, setCurrentChannel] = useState<string | null>(null)
  const [autoAssignVoice, setAutoAssignVoice] = useState(true)

  // UI state
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['quick-polls', 'voice-channels']))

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

  const handleBroadcast = () => {
    if (!broadcastMessage.trim()) return

    if (onBroadcast) {
      onBroadcast(broadcastMessage)
    }

    setBroadcastMessage('')
    setShowBroadcast(false)
  }

  const handleQuickPoll = (question: string) => {
    const poll: Poll = {
      id: Date.now(),
      question,
      options: ['Yes', 'No'],
      votes: { 'Yes': 0, 'No': 0 },
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }

    setActivePoll(poll)

    if (onQuickPoll) {
      onQuickPoll(question)
    }
  }

  const handleVoteOnPoll = (option: string) => {
    if (!activePoll) return

    setActivePoll(prev => {
      if (!prev) return null
      return {
        ...prev,
        votes: {
          ...prev.votes,
          [option]: prev.votes[option] + 1
        }
      }
    })
  }

  const handleVoiceAction = (action: string, squadId?: number) => {
    switch (action) {
      case 'join-command':
        setCurrentChannel('command')
        setVoiceConnected(true)
        break
      case 'join-squad':
        setCurrentChannel(`squad-${squadId}`)
        setVoiceConnected(true)
        break
      case 'disconnect':
        setCurrentChannel(null)
        setVoiceConnected(false)
        break
      case 'mute-all':
        // Handle mute all logic
        break
      case 'emergency-mute':
        // Handle emergency mute
        break
      case 'radio-check':
        // Handle radio check
        break
    }
  }

  return (
    <motion.div
      className={`space-y-6 ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Quick Actions Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          onClick={() => setShowBroadcast(true)}
          className="bg-indigo-600 hover:bg-indigo-700 py-3 px-4 rounded-lg font-medium transition-all transform hover:scale-105 active:scale-95"
        >
          📢 Broadcast
        </button>

        <button
          onClick={() => handleQuickPoll('Are you ready to move out?')}
          className="bg-blue-600 hover:bg-blue-700 py-3 px-4 rounded-lg font-medium transition-all transform hover:scale-105 active:scale-95"
        >
          📊 Quick Poll
        </button>

        <button
          onClick={() => handleVoiceAction(voiceConnected ? 'disconnect' : 'join-command')}
          className={`py-3 px-4 rounded-lg font-medium transition-all transform hover:scale-105 active:scale-95 ${
            voiceConnected
              ? 'bg-green-600 hover:bg-green-700'
              : 'bg-purple-600 hover:bg-purple-700'
          }`}
        >
          {voiceConnected ? '🔗 Connected' : '🎙️ Join Voice'}
        </button>

        <button
          onClick={() => handleVoiceAction('emergency-mute')}
          className="bg-red-600 hover:bg-red-700 py-3 px-4 rounded-lg font-medium transition-all transform hover:scale-105 active:scale-95"
        >
          🔇 Emergency
        </button>
      </div>

      {/* Quick Polls Section */}
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white">📊 Quick Polls</h3>
          <button
            onClick={() => toggleSection('quick-polls')}
            className="text-gray-400 hover:text-white transition-colors"
            title={expandedSections.has('quick-polls') ? 'Collapse' : 'Expand'}
          >
            {expandedSections.has('quick-polls') ? '▼' : '▶'}
          </button>
        </div>

        <AnimatePresence>
          {expandedSections.has('quick-polls') && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: ANIMATION_TIMINGS.transition / 1000 }}
              className="space-y-3"
            >
              {/* Poll Templates */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {QUICK_POLL_TEMPLATES.map((template, index) => (
                  <motion.button
                    key={index}
                    onClick={() => handleQuickPoll(template.question)}
                    className="bg-gray-700 hover:bg-gray-600 py-2 px-4 rounded-lg text-sm transition-colors text-left"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {template.label}
                  </motion.button>
                ))}
              </div>

              {/* Active Poll Display */}
              {activePoll && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-4 p-4 bg-blue-600/10 border border-blue-500/30 rounded-lg"
                >
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-medium text-blue-300">Active Poll:</p>
                    <button
                      onClick={() => setActivePoll(null)}
                      className="text-blue-400 hover:text-blue-300 text-sm"
                    >
                      ✕ Close
                    </button>
                  </div>
                  <p className="text-white mb-3">{activePoll.question}</p>

                  <div className="flex gap-3 mb-3">
                    {activePoll.options.map((option) => (
                      <button
                        key={option}
                        onClick={() => handleVoteOnPoll(option)}
                        className="bg-gray-700 hover:bg-gray-600 px-3 py-2 rounded text-sm transition-colors"
                      >
                        {option}
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-3">
                    {Object.entries(activePoll.votes).map(([option, count]) => (
                      <span
                        key={option}
                        className={`text-xs px-2 py-1 rounded ${
                          option === 'Yes'
                            ? 'bg-green-600/20 text-green-300'
                            : 'bg-red-600/20 text-red-300'
                        }`}
                      >
                        {option}: {count}
                      </span>
                    ))}
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Voice Coordination Section */}
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white">🎙️ Voice Coordination</h3>
          <div className="flex items-center space-x-2">
            {voiceConnected && (
              <span className="text-xs bg-green-600/20 text-green-300 px-2 py-1 rounded flex items-center">
                🟢 Connected to {currentChannel === 'command' ? 'Command' : `Squad ${currentChannel?.replace('squad-', '')}`}
              </span>
            )}
            <button
              onClick={() => toggleSection('voice-channels')}
              className="text-gray-400 hover:text-white transition-colors"
            >
              {expandedSections.has('voice-channels') ? '▼' : '▶'}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {expandedSections.has('voice-channels') && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: ANIMATION_TIMINGS.transition / 1000 }}
              className="space-y-4"
            >
              {/* Main Command Channel */}
              <div className="p-3 bg-purple-600/10 border border-purple-500/30 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-purple-300 font-medium">📻 Command Channel</span>
                  <span className="text-xs bg-purple-600/20 text-purple-300 px-2 py-1 rounded">
                    3 connected
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleVoiceAction('join-command')}
                    className="bg-purple-600 hover:bg-purple-700 px-3 py-1.5 rounded text-sm transition-colors"
                  >
                    Join Voice
                  </button>
                  <button
                    onClick={() => handleVoiceAction('mute-all')}
                    className="bg-gray-700 hover:bg-gray-600 px-3 py-1.5 rounded text-sm transition-colors"
                  >
                    Mute All
                  </button>
                </div>
              </div>

              {/* Squad Voice Channels */}
              <div className="space-y-3">
                {VOICE_SQUADS.map((squad, index) => (
                  <motion.div
                    key={squad.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`p-3 bg-${squad.color}-600/10 border border-${squad.color}-500/30 rounded-lg`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-${squad.color}-300 font-medium`}>
                        🎧 {squad.name}
                      </span>
                      <div className="flex items-center space-x-2">
                        <span className={`text-xs bg-${squad.color}-600/20 text-${squad.color}-300 px-2 py-1 rounded`}>
                          {squad.connected}/{squad.maxSize}
                        </span>
                        <div className={`w-2 h-2 rounded-full ${squad.connected > 0 ? `bg-${squad.color}-400` : 'bg-gray-500'}`} />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleVoiceAction('join-squad', squad.id)}
                        className={`bg-${squad.color}-600 hover:bg-${squad.color}-700 px-3 py-1.5 rounded text-sm transition-colors text-white`}
                      >
                        Connect
                      </button>
                      <button className="bg-gray-700 hover:bg-gray-600 px-3 py-1.5 rounded text-sm transition-colors">
                        Monitor
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Voice Controls */}
              <div className="border-t border-gray-700 pt-4">
                <h4 className="text-sm font-medium text-gray-300 mb-3">Quick Actions</h4>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleVoiceAction('broadcast-all')}
                    className="bg-green-600 hover:bg-green-700 py-2 px-3 rounded text-sm transition-all transform hover:scale-105"
                  >
                    📢 All Squads
                  </button>
                  <button
                    onClick={() => handleVoiceAction('squad-leaders')}
                    className="bg-yellow-600 hover:bg-yellow-700 py-2 px-3 rounded text-sm transition-all transform hover:scale-105"
                  >
                    ⚠️ Squad Leaders
                  </button>
                  <button
                    onClick={() => handleVoiceAction('emergency-mute')}
                    className="bg-red-600 hover:bg-red-700 py-2 px-3 rounded text-sm transition-all transform hover:scale-105"
                  >
                    🔇 Emergency Mute
                  </button>
                  <button
                    onClick={() => handleVoiceAction('radio-check')}
                    className="bg-blue-600 hover:bg-blue-700 py-2 px-3 rounded text-sm transition-all transform hover:scale-105"
                  >
                    🎵 Radio Check
                  </button>
                </div>
              </div>

              {/* Auto-Assignment Setting */}
              <div className="p-3 bg-gray-800 rounded-lg">
                <label className="flex items-center space-x-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoAssignVoice}
                    onChange={(e) => setAutoAssignVoice(e.target.checked)}
                    className="rounded"
                  />
                  <span className="text-gray-300">Auto-assign voice channels by squad</span>
                </label>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Broadcast Message Modal */}
      <AnimatePresence>
        {showBroadcast && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowBroadcast(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: ANIMATION_TIMINGS.transition / 1000 }}
              className="bg-gray-900 border border-gray-700 rounded-xl p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-lg font-bold text-white mb-4">📢 Broadcast Message</h2>

              <textarea
                value={broadcastMessage}
                onChange={(e) => setBroadcastMessage(e.target.value)}
                placeholder="Type your message to all participants..."
                rows={4}
                className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:border-blue-500 focus:outline-none transition-colors resize-none"
                autoFocus
              />

              <div className="flex justify-between items-center mt-4">
                <span className="text-sm text-gray-400">
                  Will be sent to {participantCount} participants
                </span>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowBroadcast(false)}
                    className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
                  >
                    Cancel
                  </button>
                  <motion.button
                    onClick={handleBroadcast}
                    disabled={!broadcastMessage.trim()}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-600 px-4 py-2 rounded-lg text-white font-medium transition-colors"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Send Broadcast
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Connection Status Indicator */}
      {voiceConnected && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-4 left-4 bg-green-600/20 border border-green-500/30 rounded-lg p-3 backdrop-blur-sm"
        >
          <div className="flex items-center space-x-2">
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="w-2 h-2 bg-green-400 rounded-full"
            />
            <span className="text-green-300 text-sm font-medium">Voice Connected</span>
            <button
              onClick={() => handleVoiceAction('disconnect')}
              className="text-green-400 hover:text-green-300 text-xs ml-2"
            >
              Disconnect
            </button>
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}

export default CommunicationsTab