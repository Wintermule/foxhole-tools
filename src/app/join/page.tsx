'use client'

/**
 * Join Operation Wizard - iRacing-Inspired Discovery & Onboarding
 * Streamlined 4-step process for participants to find and join operations
 * φ-ratio optimized with mathematical animations and intuitive UX
 */

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'motion/react'
import WizardSteps from '@/components/WizardSteps'

// Mathematical constants
const PHI = 1.618033988749895
const FIBONACCI_SEQUENCE = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144] as const

// Animation timings based on φ-ratio
const STEP_ANIMATIONS = {
  transition: Math.round(200 * PHI), // ~324ms
  stagger: Math.round(100 * PHI),    // ~162ms
  pulse: Math.round(1000 * PHI),     // ~1618ms
}

// Mock data for available operations
const AVAILABLE_OPERATIONS = [
  {
    id: 'steel-thunder-001',
    name: 'Operation Steel Thunder',
    description: 'Major assault operation targeting strategic bridge positions in the northern sector',
    commander: 'GhostWolf#1234',
    scheduledTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    participants: 23,
    capacity: 50,
    faction: 'warden' as const,
    region: 'Northern Reach',
    difficulty: 'Advanced',
    estimatedDuration: '3-4 hours',
    tags: ['Assault', 'Multi-Squad', 'Bridge Control'],
    status: 'recruiting' as const
  },
  {
    id: 'swift-wolf-739',
    name: 'Operation Swift Wolf',
    description: 'Fast reconnaissance mission with optional combat objectives',
    commander: 'IronEagle#5678',
    scheduledTime: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
    participants: 8,
    capacity: 15,
    faction: 'colonial' as const,
    region: 'Eastern Front',
    difficulty: 'Intermediate',
    estimatedDuration: '1-2 hours',
    tags: ['Reconnaissance', 'Fast-Paced', 'Optional Combat'],
    status: 'recruiting' as const
  },
  {
    id: 'iron-shield-445',
    name: 'Operation Iron Shield',
    description: 'Defensive operation protecting critical supply routes and logistics',
    commander: 'StormBlade#9012',
    scheduledTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    participants: 34,
    capacity: 40,
    faction: 'warden' as const,
    region: 'Central Plains',
    difficulty: 'Beginner Friendly',
    estimatedDuration: '2-3 hours',
    tags: ['Defense', 'Logistics', 'Training Friendly'],
    status: 'recruiting' as const
  }
]

interface JoinFormData {
  discordName: string
  preferredRole: string
  experience: 'new' | 'some' | 'experienced' | 'veteran'
  timezone: string
  selectedOperation?: string
  personalNote?: string
}

export default function JoinOperationWizard() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState<JoinFormData>({
    discordName: '',
    preferredRole: 'Infantry',
    experience: 'some',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  })

  const [searchFilter, setSearchFilter] = useState('')
  const [factionFilter, setFactionFilter] = useState<'all' | 'warden' | 'colonial'>('all')
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | 'beginner' | 'intermediate' | 'advanced'>('all')

  // Define wizard steps
  const steps = [
    { id: '1', label: 'Player Profile', description: 'Tell us about yourself' },
    { id: '2', label: 'Find Operations', description: 'Browse available missions' },
    { id: '3', label: 'Select & Review', description: 'Choose your operation' },
    { id: '4', label: 'Join & Confirm', description: 'Complete registration' }
  ]

  // Filter operations based on search criteria
  const filteredOperations = AVAILABLE_OPERATIONS.filter(op => {
    const matchesSearch = op.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
                         op.description.toLowerCase().includes(searchFilter.toLowerCase()) ||
                         op.tags.some(tag => tag.toLowerCase().includes(searchFilter.toLowerCase()))

    const matchesFaction = factionFilter === 'all' || op.faction === factionFilter

    const matchesDifficulty = difficultyFilter === 'all' ||
                             (difficultyFilter === 'beginner' && op.difficulty === 'Beginner Friendly') ||
                             (difficultyFilter === 'intermediate' && op.difficulty === 'Intermediate') ||
                             (difficultyFilter === 'advanced' && op.difficulty === 'Advanced')

    return matchesSearch && matchesFaction && matchesDifficulty
  })

  // Navigation handlers
  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep(prev => prev + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1)
    }
  }

  const handleOperationSelect = (operationId: string) => {
    setFormData(prev => ({ ...prev, selectedOperation: operationId }))
    handleNext()
  }

  const handleJoinComplete = () => {
    const selectedOp = AVAILABLE_OPERATIONS.find(op => op.id === formData.selectedOperation)
    if (selectedOp) {
      // Navigate to the operation page
      router.push(`/ops/${selectedOp.id}`)
    }
  }

  // Step content renderers
  const renderPlayerProfile = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: STEP_ANIMATIONS.transition / 1000 }}
      className="space-y-8"
    >
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-white mb-4">Create Your Player Profile</h2>
        <p className="text-gray-300 text-lg">Help commanders understand your background and preferences</p>
      </div>

      <div className="grid gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Discord Username *
          </label>
          <input
            type="text"
            value={formData.discordName}
            onChange={(e) => setFormData(prev => ({ ...prev, discordName: e.target.value }))}
            placeholder="YourName#1234"
            className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Preferred Role
          </label>
          <select
            value={formData.preferredRole}
            onChange={(e) => setFormData(prev => ({ ...prev, preferredRole: e.target.value }))}
            className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          >
            <option value="Infantry">🛡️ Infantry</option>
            <option value="Medic">⚕️ Medic</option>
            <option value="Engineer">🔧 Engineer</option>
            <option value="Driver">🚗 Driver</option>
            <option value="Gunner">🎯 Gunner</option>
            <option value="Observer">👁️ Observer</option>
            <option value="Logi">📦 Logistics</option>
            <option value="Squad Leader">⭐ Squad Leader</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Experience Level
          </label>
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: 'new', label: '🌱 New Player', desc: 'Just getting started' },
              { value: 'some', label: '📈 Some Experience', desc: 'Know the basics' },
              { value: 'experienced', label: '⚡ Experienced', desc: 'Comfortable with tactics' },
              { value: 'veteran', label: '👑 Veteran', desc: 'Deep game knowledge' }
            ].map((level) => (
              <label
                key={level.value}
                className={`cursor-pointer p-4 rounded-lg border-2 transition-colors ${
                  formData.experience === level.value
                    ? 'border-blue-500 bg-blue-600/20 text-blue-300'
                    : 'border-gray-600 bg-gray-800/50 text-gray-300 hover:border-gray-500'
                }`}
              >
                <input
                  type="radio"
                  name="experience"
                  value={level.value}
                  checked={formData.experience === level.value}
                  onChange={(e) => setFormData(prev => ({ ...prev, experience: e.target.value as any }))}
                  className="sr-only"
                />
                <div className="text-sm font-medium">{level.label}</div>
                <div className="text-xs text-gray-400 mt-1">{level.desc}</div>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Timezone
          </label>
          <input
            type="text"
            value={formData.timezone}
            onChange={(e) => setFormData(prev => ({ ...prev, timezone: e.target.value }))}
            className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            placeholder="UTC, EST, PST, etc."
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleNext}
          disabled={!formData.discordName.trim()}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed px-8 py-3 rounded-lg font-medium transition-colors"
        >
          Next: Find Operations →
        </button>
      </div>
    </motion.div>
  )

  const renderFindOperations = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: STEP_ANIMATIONS.transition / 1000 }}
      className="space-y-6"
    >
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-white mb-4">Discover Operations</h2>
        <p className="text-gray-300 text-lg">Find missions that match your playstyle and schedule</p>
      </div>

      {/* Search and Filters */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <input
              type="text"
              placeholder="Search operations..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <select
              value={factionFilter}
              onChange={(e) => setFactionFilter(e.target.value as any)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            >
              <option value="all">All Factions</option>
              <option value="warden">Warden</option>
              <option value="colonial">Colonial</option>
            </select>
          </div>

          <div>
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as any)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            >
              <option value="all">All Difficulties</option>
              <option value="beginner">Beginner Friendly</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
        </div>
      </div>

      {/* Operations List */}
      <div className="space-y-4">
        {filteredOperations.map((operation, index) => (
          <motion.div
            key={operation.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:border-gray-600 transition-colors cursor-pointer"
            onClick={() => handleOperationSelect(operation.id)}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-xl font-bold text-white">{operation.name}</h3>
                  <span className={`px-2 py-1 rounded text-sm ${
                    operation.faction === 'warden' ? 'bg-blue-600/20 text-blue-400' : 'bg-green-600/20 text-green-400'
                  }`}>
                    {operation.faction === 'warden' ? 'Warden' : 'Colonial'}
                  </span>
                  <span className="px-2 py-1 rounded text-sm bg-purple-600/20 text-purple-400">
                    {operation.difficulty}
                  </span>
                </div>

                <p className="text-gray-300 mb-3">{operation.description}</p>

                <div className="flex flex-wrap gap-2 mb-3">
                  {operation.tags.map(tag => (
                    <span key={tag} className="px-2 py-1 bg-gray-700 text-gray-300 rounded text-sm">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <div className="text-gray-400">Commander</div>
                    <div className="text-white font-medium">{operation.commander}</div>
                  </div>
                  <div>
                    <div className="text-gray-400">Start Time</div>
                    <div className="text-white font-medium">
                      {new Date(operation.scheduledTime).toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-400">Duration</div>
                    <div className="text-white font-medium">{operation.estimatedDuration}</div>
                  </div>
                  <div>
                    <div className="text-gray-400">Region</div>
                    <div className="text-white font-medium">{operation.region}</div>
                  </div>
                </div>
              </div>

              <div className="ml-6 text-right">
                <div className="text-2xl font-bold text-white">
                  {operation.participants}/{operation.capacity}
                </div>
                <div className="text-sm text-gray-400">Participants</div>
                <div className="w-20 bg-gray-700 rounded-full h-2 mt-2">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-green-500 h-2 rounded-full"
                    style={{ width: `${(operation.participants / operation.capacity) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="flex justify-between">
        <button
          onClick={handlePrevious}
          className="bg-gray-600 hover:bg-gray-700 px-8 py-3 rounded-lg font-medium transition-colors"
        >
          ← Previous
        </button>
        <button
          disabled
          className="bg-gray-600 cursor-not-allowed px-8 py-3 rounded-lg font-medium opacity-50"
        >
          Select an operation to continue
        </button>
      </div>
    </motion.div>
  )

  const renderSelectAndReview = () => {
    const selectedOperation = AVAILABLE_OPERATIONS.find(op => op.id === formData.selectedOperation)
    if (!selectedOperation) return null

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: STEP_ANIMATIONS.transition / 1000 }}
        className="space-y-8"
      >
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-white mb-4">Review Your Selection</h2>
          <p className="text-gray-300 text-lg">Confirm your choice and add any personal notes</p>
        </div>

        {/* Selected Operation Details */}
        <div className="bg-blue-600/10 border border-blue-500/30 rounded-xl p-6">
          <div className="flex items-center space-x-3 mb-4">
            <h3 className="text-2xl font-bold text-white">{selectedOperation.name}</h3>
            <span className={`px-3 py-1 rounded ${
              selectedOperation.faction === 'warden' ? 'bg-blue-600/20 text-blue-400' : 'bg-green-600/20 text-green-400'
            }`}>
              {selectedOperation.faction === 'warden' ? 'Warden' : 'Colonial'}
            </span>
          </div>

          <p className="text-gray-300 mb-4">{selectedOperation.description}</p>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <div>
              <div className="text-gray-400">Commander</div>
              <div className="text-white font-medium">{selectedOperation.commander}</div>
            </div>
            <div>
              <div className="text-gray-400">Start Time</div>
              <div className="text-white font-medium">
                {new Date(selectedOperation.scheduledTime).toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-gray-400">Duration</div>
              <div className="text-white font-medium">{selectedOperation.estimatedDuration}</div>
            </div>
            <div>
              <div className="text-gray-400">Region</div>
              <div className="text-white font-medium">{selectedOperation.region}</div>
            </div>
            <div>
              <div className="text-gray-400">Difficulty</div>
              <div className="text-white font-medium">{selectedOperation.difficulty}</div>
            </div>
            <div>
              <div className="text-gray-400">Spots Available</div>
              <div className="text-white font-medium">
                {selectedOperation.capacity - selectedOperation.participants} remaining
              </div>
            </div>
          </div>
        </div>

        {/* Player Profile Summary */}
        <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-6">
          <h4 className="text-lg font-semibold text-white mb-4">Your Profile</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <div className="text-gray-400">Discord</div>
              <div className="text-white font-medium">{formData.discordName}</div>
            </div>
            <div>
              <div className="text-gray-400">Preferred Role</div>
              <div className="text-white font-medium">{formData.preferredRole}</div>
            </div>
            <div>
              <div className="text-gray-400">Experience</div>
              <div className="text-white font-medium capitalize">{formData.experience}</div>
            </div>
            <div>
              <div className="text-gray-400">Timezone</div>
              <div className="text-white font-medium">{formData.timezone}</div>
            </div>
          </div>
        </div>

        {/* Optional Personal Note */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Personal Note to Commander (Optional)
          </label>
          <textarea
            value={formData.personalNote || ''}
            onChange={(e) => setFormData(prev => ({ ...prev, personalNote: e.target.value }))}
            placeholder="Share anything else the commander should know about your availability, special skills, or questions..."
            rows={4}
            className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div className="flex justify-between">
          <button
            onClick={handlePrevious}
            className="bg-gray-600 hover:bg-gray-700 px-8 py-3 rounded-lg font-medium transition-colors"
          >
            ← Previous
          </button>
          <button
            onClick={handleNext}
            className="bg-blue-600 hover:bg-blue-700 px-8 py-3 rounded-lg font-medium transition-colors"
          >
            Continue to Join →
          </button>
        </div>
      </motion.div>
    )
  }

  const renderJoinConfirm = () => {
    const selectedOperation = AVAILABLE_OPERATIONS.find(op => op.id === formData.selectedOperation)
    if (!selectedOperation) return null

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: STEP_ANIMATIONS.transition / 1000 }}
        className="space-y-8 text-center"
      >
        <div className="mb-8">
          <div className="text-6xl mb-4">🎯</div>
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Join!</h2>
          <p className="text-gray-300 text-lg">You're about to join <strong>{selectedOperation.name}</strong></p>
        </div>

        <div className="bg-green-600/10 border border-green-500/30 rounded-xl p-6">
          <h3 className="text-xl font-semibold text-green-400 mb-4">What happens next?</h3>
          <div className="text-left space-y-3 text-gray-300">
            <div className="flex items-start space-x-3">
              <span className="text-green-400 font-bold">1.</span>
              <span>You'll be added to the operation roster immediately</span>
            </div>
            <div className="flex items-start space-x-3">
              <span className="text-green-400 font-bold">2.</span>
              <span>The commander will receive your registration and profile</span>
            </div>
            <div className="flex items-start space-x-3">
              <span className="text-green-400 font-bold">3.</span>
              <span>You'll get access to the operation dashboard and communications</span>
            </div>
            <div className="flex items-start space-x-3">
              <span className="text-green-400 font-bold">4.</span>
              <span>Check Discord for briefings and tactical updates</span>
            </div>
          </div>
        </div>

        <div className="bg-yellow-600/10 border border-yellow-500/30 rounded-xl p-4">
          <p className="text-yellow-300 text-sm">
            <strong>Remember:</strong> Operations require commitment. Please only join if you can attend the scheduled time.
          </p>
        </div>

        <div className="flex justify-between">
          <button
            onClick={handlePrevious}
            className="bg-gray-600 hover:bg-gray-700 px-8 py-3 rounded-lg font-medium transition-colors"
          >
            ← Previous
          </button>
          <button
            onClick={handleJoinComplete}
            className="bg-green-600 hover:bg-green-700 px-8 py-3 rounded-lg font-medium transition-colors"
          >
            🚀 Join Operation!
          </button>
        </div>
      </motion.div>
    )
  }

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1: return renderPlayerProfile()
      case 2: return renderFindOperations()
      case 3: return renderSelectAndReview()
      case 4: return renderJoinConfirm()
      default: return null
    }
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
                href="/ops/create"
                className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg transition-colors text-sm"
              >
                👑 Create Operation
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Wizard Steps */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-12"
        >
          <WizardSteps
            steps={steps}
            currentStep={currentStep}
            completedSteps={[]}
            onStepClick={setCurrentStep}
            allowNavigateBack={true}
          />
        </motion.div>

        {/* Main Content */}
        <AnimatePresence mode="wait">
          <div key={currentStep}>
            {renderCurrentStep()}
          </div>
        </AnimatePresence>
      </div>
    </div>
  )
}