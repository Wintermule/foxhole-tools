'use client'

/**
 * Operation Creation Wizard
 * iRacing-inspired step-by-step operation setup
 * 5-step flow: Basic Info → Mission Setup → Squad Config → Map Selection → Review & Launch
 */

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'motion/react'
import WizardSteps from '@/components/WizardSteps'

// Mathematical constants
const PHI = 1.618033988749895
const FIBONACCI_SEQUENCE = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144]

// Step definitions matching iRacing style
const WIZARD_STEPS = [
  { id: 'basic', label: 'Basic Info', description: 'Operation details', icon: '📋' },
  { id: 'mission', label: 'Mission Setup', description: 'Objectives & strategy', icon: '🎯' },
  { id: 'squads', label: 'Squad Config', description: 'Team organization', icon: '👥' },
  { id: 'map', label: 'Map Selection', description: 'Tactical area', icon: '🗺️' },
  { id: 'review', label: 'Review & Launch', description: 'Final confirmation', icon: '🚀' }
]

interface OperationData {
  // Step 1: Basic Info
  name: string
  description: string
  scheduledTime: string
  accessLevel: 'public' | 'private' | 'restricted'
  estimatedDuration: number

  // Step 2: Mission Setup
  primaryObjective: string
  secondaryObjectives: string[]
  strategy: string
  roe: string

  // Step 3: Squad Config
  maxParticipants: number
  squadTemplate: string
  requiredRoles: string[]

  // Step 4: Map Selection
  region: string
  spawnPoints: Array<{x: number, y: number, name: string}>
  tacticalMarkers: Array<{x: number, y: number, type: string, description: string}>

  // Step 5: Review
  isReviewed: boolean
}

export default function CreateOperationPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(0)
  const [completedSteps, setCompletedSteps] = useState<number[]>([])

  const [operationData, setOperationData] = useState<OperationData>({
    name: '',
    description: '',
    scheduledTime: '',
    accessLevel: 'public',
    estimatedDuration: 2,
    primaryObjective: '',
    secondaryObjectives: [],
    strategy: '',
    roe: '',
    maxParticipants: 21, // Fibonacci number
    squadTemplate: 'mixed',
    requiredRoles: [],
    region: 'DeadLandsHex',
    spawnPoints: [],
    tacticalMarkers: [],
    isReviewed: false
  })

  const handleNext = () => {
    // Mark current step as completed
    if (!completedSteps.includes(currentStep)) {
      setCompletedSteps([...completedSteps, currentStep])
    }

    if (currentStep < WIZARD_STEPS.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleStepClick = (stepIndex: number) => {
    setCurrentStep(stepIndex)
  }

  const handleLaunchOperation = () => {
    // Generate operation code (like your existing swift-wolf-739 pattern)
    const adjectives = ['swift', 'iron', 'ghost', 'storm', 'thunder', 'steel', 'shadow', 'fire']
    const animals = ['wolf', 'eagle', 'bear', 'hawk', 'tiger', 'fox', 'lion', 'shark']
    const numbers = Math.floor(Math.random() * 900) + 100

    const operationCode = `${adjectives[Math.floor(Math.random() * adjectives.length)]}-${animals[Math.floor(Math.random() * animals.length)]}-${numbers}`

    // Navigate to the created operation
    router.push(`/ops/${operationCode}`)
  }

  const updateOperationData = (updates: Partial<OperationData>) => {
    setOperationData(prev => ({ ...prev, ...updates }))
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 0: // Basic Info
        return (
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Operation Name *
              </label>
              <input
                type="text"
                value={operationData.name}
                onChange={(e) => updateOperationData({ name: e.target.value })}
                placeholder="e.g., Operation Thunderstrike"
                className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Description
              </label>
              <textarea
                value={operationData.description}
                onChange={(e) => updateOperationData({ description: e.target.value })}
                placeholder="Brief description of the operation objectives and context"
                rows={4}
                className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Scheduled Time
                </label>
                <input
                  type="datetime-local"
                  value={operationData.scheduledTime}
                  onChange={(e) => updateOperationData({ scheduledTime: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Access Level
                </label>
                <select
                  value={operationData.accessLevel}
                  onChange={(e) => updateOperationData({ accessLevel: e.target.value as any })}
                  className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-blue-500 focus:outline-none"
                >
                  <option value="public">🌐 Public - Anyone can join</option>
                  <option value="restricted">🔒 Restricted - Invite only</option>
                  <option value="private">🔐 Private - Regiment members only</option>
                </select>
              </div>
            </div>
          </motion.div>
        )

      case 1: // Mission Setup
        return (
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Primary Objective *
              </label>
              <select
                value={operationData.primaryObjective}
                onChange={(e) => updateOperationData({ primaryObjective: e.target.value })}
                className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-blue-500 focus:outline-none"
              >
                <option value="">Select primary objective</option>
                <option value="assault">🗡️ Assault - Capture territory</option>
                <option value="defense">🛡️ Defense - Hold positions</option>
                <option value="logistics">📦 Logistics - Supply operations</option>
                <option value="reconnaissance">👁️ Reconnaissance - Gather intel</option>
                <option value="special">⚡ Special Operations - Custom mission</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Strategy & Approach
              </label>
              <textarea
                value={operationData.strategy}
                onChange={(e) => updateOperationData({ strategy: e.target.value })}
                placeholder="Describe the overall strategy, approach, and tactical considerations"
                rows={4}
                className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Rules of Engagement
              </label>
              <select
                value={operationData.roe}
                onChange={(e) => updateOperationData({ roe: e.target.value })}
                className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-blue-500 focus:outline-none"
              >
                <option value="">Select engagement rules</option>
                <option value="aggressive">🔥 Aggressive - Maximum pressure</option>
                <option value="standard">⚔️ Standard - Balanced approach</option>
                <option value="defensive">🛡️ Defensive - Minimize casualties</option>
                <option value="stealth">🥷 Stealth - Avoid detection</option>
              </select>
            </div>
          </motion.div>
        )

      case 2: // Squad Config
        return (
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Maximum Participants
                </label>
                <select
                  value={operationData.maxParticipants}
                  onChange={(e) => updateOperationData({ maxParticipants: parseInt(e.target.value) })}
                  className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-blue-500 focus:outline-none"
                >
                  <option value={13}>Small Operation (13 members)</option>
                  <option value={21}>Medium Operation (21 members)</option>
                  <option value={34}>Large Operation (34 members)</option>
                  <option value={55}>Major Operation (55 members)</option>
                </select>
                <p className="text-xs text-gray-400 mt-1">Fibonacci-optimized squad sizes</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Squad Template
                </label>
                <select
                  value={operationData.squadTemplate}
                  onChange={(e) => updateOperationData({ squadTemplate: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-blue-500 focus:outline-none"
                >
                  <option value="mixed">🎭 Mixed - Balanced composition</option>
                  <option value="assault">⚔️ Assault - Combat focused</option>
                  <option value="defense">🛡️ Defense - Fortification specialists</option>
                  <option value="logistics">📦 Logistics - Supply focused</option>
                  <option value="custom">⚙️ Custom - Manual configuration</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Required Roles
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {['Squad Leader', 'Infantry', 'Medic', 'Engineer', 'Driver', 'Logi', 'Gunner', 'Observer'].map(role => (
                  <label key={role} className="flex items-center space-x-2 p-2 bg-gray-800 rounded cursor-pointer hover:bg-gray-700">
                    <input
                      type="checkbox"
                      checked={operationData.requiredRoles.includes(role)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          updateOperationData({ requiredRoles: [...operationData.requiredRoles, role] })
                        } else {
                          updateOperationData({ requiredRoles: operationData.requiredRoles.filter(r => r !== role) })
                        }
                      }}
                      className="text-blue-500"
                    />
                    <span className="text-sm text-gray-300">{role}</span>
                  </label>
                ))}
              </div>
            </div>
          </motion.div>
        )

      case 3: // Map Selection
        return (
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Foxhole Region
              </label>
              <select
                value={operationData.region}
                onChange={(e) => updateOperationData({ region: e.target.value })}
                className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-blue-500 focus:outline-none"
              >
                <option value="DeadLandsHex">Deadlands</option>
                <option value="CallahansPassageHex">Callahan's Passage</option>
                <option value="MarbanHollowHex">Marban Hollow</option>
                <option value="UmbralWildwoodHex">Umbral Wildwood</option>
                <option value="MooringCountyHex">Mooring County</option>
              </select>
            </div>

            <div className="bg-gray-800 rounded-lg p-6 text-center">
              <div className="text-gray-400 mb-4">
                <div className="text-4xl mb-2">🗺️</div>
                <p>Interactive map selection will be available here</p>
                <p className="text-sm">Click to set spawn points and tactical markers</p>
              </div>
              <div className="text-sm text-gray-500">
                Selected: {operationData.region}
              </div>
            </div>
          </motion.div>
        )

      case 4: // Review & Launch
        return (
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="bg-gray-800 rounded-lg p-6">
              <h3 className="text-lg font-bold text-white mb-4">Operation Summary</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-gray-400">Operation Name</div>
                  <div className="text-white font-medium">{operationData.name || 'Unnamed Operation'}</div>
                </div>

                <div>
                  <div className="text-gray-400">Primary Objective</div>
                  <div className="text-white font-medium">{operationData.primaryObjective || 'Not set'}</div>
                </div>

                <div>
                  <div className="text-gray-400">Max Participants</div>
                  <div className="text-white font-medium">{operationData.maxParticipants} members</div>
                </div>

                <div>
                  <div className="text-gray-400">Region</div>
                  <div className="text-white font-medium">{operationData.region}</div>
                </div>

                <div>
                  <div className="text-gray-400">Access Level</div>
                  <div className="text-white font-medium capitalize">{operationData.accessLevel}</div>
                </div>

                <div>
                  <div className="text-gray-400">Squad Template</div>
                  <div className="text-white font-medium capitalize">{operationData.squadTemplate}</div>
                </div>
              </div>

              {operationData.description && (
                <div className="mt-4">
                  <div className="text-gray-400 text-sm">Description</div>
                  <div className="text-white">{operationData.description}</div>
                </div>
              )}
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="reviewed"
                checked={operationData.isReviewed}
                onChange={(e) => updateOperationData({ isReviewed: e.target.checked })}
                className="text-blue-500"
              />
              <label htmlFor="reviewed" className="text-gray-300">
                I have reviewed the operation details and am ready to launch
              </label>
            </div>
          </motion.div>
        )

      default:
        return null
    }
  }

  const canProceed = () => {
    switch (currentStep) {
      case 0:
        return operationData.name.trim().length > 0
      case 1:
        return operationData.primaryObjective.length > 0
      case 2:
        return true // Squad config always valid
      case 3:
        return operationData.region.length > 0
      case 4:
        return operationData.isReviewed
      default:
        return false
    }
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="border-b border-gray-700 bg-gray-800">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Create New Operation</h1>
              <p className="text-gray-400">Set up a tactical coordination operation</p>
            </div>
            <Link
              href="/"
              className="text-gray-400 hover:text-white transition-colors"
            >
              ← Back to Operations
            </Link>
          </div>
        </div>
      </div>

      {/* Wizard Steps */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <WizardSteps
          steps={WIZARD_STEPS}
          currentStep={currentStep}
          completedSteps={completedSteps}
          onStepClick={handleStepClick}
          allowNavigateBack={true}
          className="mb-8"
        />

        {/* Step Content */}
        <div className="max-w-3xl mx-auto">
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-8">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-white mb-2">
                {WIZARD_STEPS[currentStep]?.label}
              </h2>
              <p className="text-gray-400">
                {WIZARD_STEPS[currentStep]?.description}
              </p>
            </div>

            {renderStepContent()}
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8">
            <button
              onClick={handlePrevious}
              disabled={currentStep === 0}
              className="px-6 py-3 bg-gray-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-600 transition-colors"
            >
              ← Previous
            </button>

            <div className="flex space-x-3">
              {currentStep === WIZARD_STEPS.length - 1 ? (
                <>
                  <button
                    className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-500 transition-colors"
                  >
                    Save Draft
                  </button>
                  <button
                    onClick={handleLaunchOperation}
                    disabled={!canProceed()}
                    className="px-8 py-3 bg-blue-500 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-600 transition-colors font-medium"
                  >
                    🚀 Launch Operation
                  </button>
                </>
              ) : (
                <button
                  onClick={handleNext}
                  disabled={!canProceed()}
                  className="px-6 py-3 bg-blue-500 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-600 transition-colors"
                >
                  Next →
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}