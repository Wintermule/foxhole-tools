'use client'

/**
 * Modern Operations Dashboard - iRacing-Inspired Tabbed Interface
 * Streamlined design replacing the overwhelming single-page layout
 * φ-ratio optimized with mathematical animations and role-based access
 */

import React, { useState, useEffect, useMemo } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'motion/react'

// Import our new tab system components
import TabContainer, { type TabItem } from '@/components/TabContainer'
import OverviewTab from '@/components/operations/OverviewTab'
import SquadManagementTab, { type Participant } from '@/components/operations/SquadManagementTab'
import CommunicationsTab from '@/components/operations/CommunicationsTab'
import CoordinationTab from '@/components/operations/CoordinationTab'
import TacticalPlanningTab from '@/components/operations/TacticalPlanningTab'
import AnalyticsTab from '@/components/operations/AnalyticsTab'

// Template system imports
import { createTemplateService } from '@/lib/services/template-service'
import { TemplateEditor } from '@/components/templates/TemplateEditor'
import type { SquadTemplate as TemplateServiceTemplate } from '@/components/templates/types'

// Mathematical constants
const PHI = 1.618033988749895
const FIBONACCI_SEQUENCE = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144] as const

// Enhanced participant data with squad organization and experience
const MOCK_PARTICIPANTS: Participant[] = [
  { id: 1, discordName: 'GhostWolf#1234', joinedAt: '10:23', status: 'confirmed', role: 'Squad Leader', experience: 850, squadId: 1, isSquadLeader: true, leadership: 95 },
  { id: 2, discordName: 'IronEagle#5678', joinedAt: '10:25', status: 'confirmed', role: 'Infantry', experience: 420, squadId: 1, isSquadLeader: false, leadership: 65 },
  { id: 3, discordName: 'StormBlade#9012', joinedAt: '10:27', status: 'maybe', role: 'Medic', experience: 320, squadId: 1, isSquadLeader: false, leadership: 70 },
  { id: 4, discordName: 'NightHammer#3456', joinedAt: '10:30', status: 'confirmed', role: 'Engineer', experience: 680, squadId: 1, isSquadLeader: false, leadership: 80 },
  { id: 5, discordName: 'FireShield#7890', joinedAt: '10:32', status: 'confirmed', role: 'Infantry', experience: 290, squadId: 1, isSquadLeader: false, leadership: 55 },

  { id: 6, discordName: 'SteelArrow#2468', joinedAt: '10:35', status: 'confirmed', role: 'Squad Leader', experience: 720, squadId: 2, isSquadLeader: true, leadership: 88 },
  { id: 7, discordName: 'ThunderStorm#1357', joinedAt: '10:38', status: 'confirmed', role: 'Gunner', experience: 510, squadId: 2, isSquadLeader: false, leadership: 72 },
  { id: 8, discordName: 'IronWolf#9753', joinedAt: '10:40', status: 'confirmed', role: 'Observer', experience: 380, squadId: 2, isSquadLeader: false, leadership: 68 },
  { id: 9, discordName: 'GhostFury#4682', joinedAt: '10:42', status: 'confirmed', role: 'Driver', experience: 450, squadId: 2, isSquadLeader: false, leadership: 63 },
  { id: 10, discordName: 'StormEagle#1975', joinedAt: '10:45', status: 'maybe', role: 'Logi', experience: 340, squadId: 2, isSquadLeader: false, leadership: 58 },

  { id: 11, discordName: 'BattleHawk#8642', joinedAt: '10:48', status: 'confirmed', role: 'Squad Leader', experience: 950, squadId: 3, isSquadLeader: true, leadership: 92 },
  { id: 12, discordName: 'ShadowBlade#3579', joinedAt: '10:50', status: 'confirmed', role: 'Infantry', experience: 390, squadId: 3, isSquadLeader: false, leadership: 60 },
  { id: 13, discordName: 'IronStorm#7531', joinedAt: '10:52', status: 'confirmed', role: 'Medic', experience: 470, squadId: 3, isSquadLeader: false, leadership: 75 },
]

// Tactical objectives for map integration
const TACTICAL_OBJECTIVES = [
  {
    id: 'obj-1',
    type: 'primary' as const,
    name: 'Westgate Bridge',
    lat: 45.2,
    lng: -75.8,
    status: 'in_progress' as const,
    assignedSquads: [1]
  },
  {
    id: 'obj-2',
    type: 'secondary' as const,
    name: 'Forward Base',
    lat: 45.4,
    lng: -75.4,
    status: 'completed' as const,
    assignedSquads: [2]
  },
  {
    id: 'obj-3',
    type: 'defend' as const,
    name: 'Supply Route',
    lat: 45.1,
    lng: -76.0,
    status: 'pending' as const,
    assignedSquads: [3]
  }
]

export default function ModernOperationDashboard() {
  const params = useParams()
  const code = params.code as string

  // User role management
  const [userRole, setUserRole] = useState<'commander' | 'squad_leader' | 'infantry'>('commander')
  const [userSquadId, setUserSquadId] = useState<number | null>(1)

  // User ID for tactical drawing persistence
  const userId = 'demo-user'
  const operationId = code || 'demo-operation'

  // Template system state
  const [templates, setTemplates] = useState<TemplateServiceTemplate[]>([])
  const [showTemplateEditor, setShowTemplateEditor] = useState(false)

  // Template service instantiation
  const templateService = useMemo(() =>
    createTemplateService({
      tenantId: 'demo-regiment',
      userId: userId
    }), [userId]
  )

  // Core operation state
  const [participants, setParticipants] = useState(MOCK_PARTICIPANTS)

  // Load templates on mount
  useEffect(() => {
    const loadTemplates = async () => {
      const loaded = await templateService.getAll()
      setTemplates(loaded)
    }
    loadTemplates()
  }, [templateService])
  const [operationData, setOperationData] = useState<{
    name: string
    code: string
    status: 'preparing' | 'active' | 'completed'
    scheduledTime: string
    description: string
    region: string
    primaryObjective: string
    capacity: number
    faction: 'warden' | 'colonial'
  }>({
    name: 'Operation Steel Thunder',
    code: code || 'ST-2024-001',
    status: 'preparing',
    scheduledTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // 2 hours from now
    description: 'Major assault operation targeting strategic bridge positions in the northern sector. Multi-squad coordination required for simultaneous objectives.',
    region: 'Northern Reach',
    primaryObjective: 'Secure and hold Westgate Bridge crossing for logistics convoy',
    capacity: 50,
    faction: 'warden'
  })

  // Tactical map state
  const [selectedRegion, setSelectedRegion] = useState('DeadLandsHex')
  const [tacticalObjectives] = useState(TACTICAL_OBJECTIVES)

  // Generate squad positions from participant data
  const squadPositions = Array.from(new Set(participants.map(p => p.squadId).filter(Boolean))).map(squadId => {
    const squadMembers = participants.filter(p => p.squadId === squadId)
    const squadName = squadId === 1 ? 'Alpha' : squadId === 2 ? 'Bravo' : 'Charlie'
    const colors = { 1: '#EF4444', 2: '#3B82F6', 3: '#10B981' }

    // Position squads in tactical formations around objectives
    const basePositions = [
      { lat: 45.0, lng: -75.6 }, // Alpha near primary objective
      { lat: 45.4, lng: -75.4 }, // Bravo near secondary objective
      { lat: 45.1, lng: -76.0 }  // Charlie near defense point
    ]

    return {
      squadId: squadId!,
      squadName,
      lat: basePositions[squadId! - 1]?.lat || 45.0,
      lng: basePositions[squadId! - 1]?.lng || -75.5,
      color: colors[squadId! as keyof typeof colors] || '#6B7280',
      memberCount: squadMembers.length,
      status: 'active' as const
    }
  })

  // Event handlers
  const handleStartOperation = () => {
    setOperationData(prev => ({ ...prev, status: 'active' }))
  }

  const handleCompleteOperation = () => {
    setOperationData(prev => ({ ...prev, status: 'completed' }))
  }

  const handleBroadcast = (message: string) => {
    console.log('Broadcasting message:', message)
    // Add toast notification or similar feedback
  }

  const handleQuickPoll = (question: string) => {
    console.log('Starting quick poll:', question)
    // Handle poll creation
  }

  const handleEmergencyAlert = () => {
    console.log('Emergency alert sent!')
    // Handle emergency alert
  }

  const handleObjectiveUpdate = (objective: any) => {
    console.log('Objective updated:', objective)
    // Handle objective state changes
  }

  const handleMapClick = (lat: number, lng: number) => {
    console.log(`Map clicked at: ${lat}, ${lng}`)
    // Handle tactical marker placement
  }

  // Calculate key metrics
  const confirmedCount = participants.filter(p => p.status === 'confirmed').length
  const progressPercentage = (confirmedCount / operationData.capacity) * 100

  // Configure tabs based on user role
  const createTabs = (): TabItem[] => {
    const baseTabs: TabItem[] = [
      {
        id: 'overview',
        label: 'Overview',
        icon: '📋',
        content: (
          <OverviewTab
            operationData={operationData}
            participantCount={confirmedCount}
            squadCount={squadPositions.length}
            userRole={userRole}
            onStartOperation={handleStartOperation}
            onCompleteOperation={handleCompleteOperation}
            onEmergencyAlert={handleEmergencyAlert}
          />
        )
      },
      {
        id: 'squads',
        label: 'Squad Management',
        icon: '👥',
        badge: participants.filter(p => !p.squadId).length || undefined,
        content: (
          <SquadManagementTab
            participants={participants}
            onParticipantsChange={setParticipants}
            userRole={userRole}
            userSquadId={userSquadId}
            onManageTemplates={() => setShowTemplateEditor(true)}
          />
        )
      },
      {
        id: 'communications',
        label: 'Communications',
        icon: '📻',
        content: (
          <CommunicationsTab
            userRole={userRole}
            userSquadId={userSquadId}
            participantCount={confirmedCount}
            onBroadcast={handleBroadcast}
            onQuickPoll={handleQuickPoll}
          />
        )
      },
      {
        id: 'coordination',
        label: 'Coordination',
        icon: '⚡',
        content: (
          <CoordinationTab
            userRole={userRole}
            userSquadId={userSquadId}
            participants={participants.map(p => ({ ...p, squadId: p.squadId ?? undefined }))}
            operationData={operationData}
            onStartOperation={handleStartOperation}
            onCompleteOperation={handleCompleteOperation}
            onBroadcast={handleBroadcast}
            onEmergencyAlert={handleEmergencyAlert}
            onQuickPoll={handleQuickPoll}
          />
        )
      },
      {
        id: 'tactical',
        label: 'Tactical Planning',
        icon: '🗺️',
        content: (
          <TacticalPlanningTab
            userRole={userRole}
            selectedRegion={selectedRegion}
            onRegionChange={setSelectedRegion}
            tacticalObjectives={tacticalObjectives}
            squadPositions={squadPositions}
            onObjectiveUpdate={handleObjectiveUpdate}
            onMapClick={handleMapClick}
            operationId={operationId}
            userId={userId}
          />
        )
      }
    ]

    // Add Analytics tab for commanders and squad leaders
    if (userRole === 'commander' || userRole === 'squad_leader') {
      baseTabs.push({
        id: 'analytics',
        label: 'Analytics',
        icon: '📊',
        requiredRole: ['commander', 'squad_leader'],
        content: (
          <AnalyticsTab
            userRole={userRole}
            participants={participants.map(p => ({ ...p, squadId: p.squadId ?? undefined }))}
          />
        )
      })
    }

    return baseTabs
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Navigation */}
      <nav className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">FH</span>
              </div>
              <span className="text-xl font-bold">Foxhole Ops</span>
            </Link>

            <div className="flex items-center space-x-4">
              <Link
                href={`/join/${code}`}
                className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg transition-colors text-sm"
              >
                👀 View Join Page
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-8">
        {/* Role Selector - Demo purposes */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 bg-blue-600/10 border border-blue-500/30 rounded-xl p-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="text-blue-300 font-medium">🎯 Your Role:</span>
              <select
                value={userRole}
                onChange={(e) => setUserRole(e.target.value as any)}
                className="bg-gray-800 border border-gray-600 rounded px-3 py-2 text-sm text-white"
              >
                <option value="commander">👑 Operation Commander</option>
                <option value="squad_leader">⭐ Squad Leader</option>
                <option value="infantry">🛡️ Infantry</option>
              </select>
              {(userRole === 'squad_leader' || userRole === 'infantry') && (
                <select
                  value={userSquadId || ''}
                  onChange={(e) => setUserSquadId(parseInt(e.target.value))}
                  className="bg-gray-800 border border-gray-600 rounded px-3 py-2 text-sm text-white"
                >
                  <option value="1">Alpha Squad</option>
                  <option value="2">Bravo Squad</option>
                  <option value="3">Charlie Squad</option>
                </select>
              )}
            </div>
            <span className="text-xs bg-blue-600/20 text-blue-300 px-2 py-1 rounded">
              Demo Mode - Role simulation for testing
            </span>
          </div>
        </motion.div>

        {/* Operation Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gray-900 border border-gray-700 rounded-xl p-6 mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-white">{operationData.name}</h1>
              <p className="text-gray-400 mt-1">
                {new Date(operationData.scheduledTime).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: '2-digit',
                  day: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: false
                })} •
                <span className={`ml-2 px-2 py-1 rounded text-sm ${
                  operationData.faction === 'warden' ? 'bg-blue-600/20 text-blue-400' : 'bg-green-600/20 text-green-400'
                }`}>
                  {operationData.faction === 'warden' ? 'Warden' : 'Colonial'}
                </span>
                •
                <span className={`ml-2 px-2 py-1 rounded text-sm font-medium ${
                  operationData.status === 'preparing' ? 'bg-yellow-600/20 text-yellow-400' :
                  operationData.status === 'active' ? 'bg-green-600/20 text-green-400' :
                  'bg-gray-600/20 text-gray-400'
                }`}>
                  {operationData.status === 'preparing' ? '⏳ Preparing' :
                   operationData.status === 'active' ? '🟢 Active' :
                   '✅ Completed'}
                </span>
              </p>
            </div>

            <div className="text-right">
              <div className="text-2xl font-bold text-white">
                {confirmedCount}/{operationData.capacity}
              </div>
              <div className="text-sm text-gray-400">Confirmed</div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="relative">
            <div className="w-full bg-gray-700 rounded-full h-3">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(progressPercentage, 100)}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="bg-gradient-to-r from-blue-500 to-green-500 h-3 rounded-full"
              />
            </div>
            <div className="absolute inset-0 flex items-center justify-center text-xs font-medium text-white">
              {Math.round(progressPercentage)}% filled
            </div>
          </div>

          {operationData.description && (
            <p className="text-gray-300 mt-4 leading-relaxed">{operationData.description}</p>
          )}
        </motion.div>

        {/* Main Tabbed Interface */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <TabContainer
            tabs={createTabs()}
            defaultTab="overview"
            userRole={userRole}
            variant="default"
            onTabChange={(tabId) => {
              // Track tab usage analytics
            }}
          />
        </motion.div>

        {/* Template Editor Modal */}
        <AnimatePresence>
          {showTemplateEditor && (
            <motion.div
              className="fixed inset-0 bg-black/90 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowTemplateEditor(false)}
            >
              <motion.div
                className="bg-slate-900 rounded-xl border border-slate-700 max-w-6xl w-full max-h-[90vh] overflow-hidden"
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                onClick={(e) => e.stopPropagation()}
              >
                <TemplateEditor
                  mode="custom"
                  userContext={{
                    userId: userId,
                    regimentId: 'demo-regiment',
                    isRegimentLeader: userRole === 'commander'
                  }}
                  availableTemplates={templates}
                  onSave={async (template) => {
                    const created = await templateService.create(template)
                    setTemplates(prev => [...prev, created])
                    setShowTemplateEditor(false)
                  }}
                  onCancel={() => setShowTemplateEditor(false)}
                  onDelete={async (templateId) => {
                    await templateService.delete(templateId)
                    setTemplates(prev => prev.filter(t => t.id !== templateId))
                  }}
                  onDuplicate={async (template) => {
                    const duplicated = {
                      ...template,
                      id: undefined,
                      name: `Copy of ${template.name}`,
                      isSystemDefault: false,
                    }
                    const created = await templateService.create(duplicated)
                    setTemplates(prev => [...prev, created])
                  }}
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}