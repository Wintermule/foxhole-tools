'use client'

import { useState } from 'react'

interface UserRegistrationFormProps {
  onComplete: (data: UserRegistrationData) => void
}

interface UserRegistrationData {
  discordUsername: string
  faction: 'warden' | 'colonial' | ''
  preferredRoles: string[]
  experience: string
  timezone: string
  notifications: {
    discord: boolean
    email: boolean
  }
}

const ROLES = [
  'Infantry', 'Medic', 'Engineer', 'Driver', 'Logi', 'Gunner', 'Observer', 'Commander'
]

const EXPERIENCE_LEVELS = [
  'New to Foxhole',
  '< 50 hours',
  '50-200 hours',
  '200-500 hours',
  '500+ hours',
  'Veteran (1000+ hours)'
]

export function UserRegistrationForm({ onComplete }: UserRegistrationFormProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState<UserRegistrationData>({
    discordUsername: '',
    faction: '',
    preferredRoles: [],
    experience: '',
    timezone: '',
    notifications: {
      discord: true,
      email: false
    }
  })

  const steps = [
    {
      title: 'Discord & Faction',
      description: 'Connect your Discord and choose your faction'
    },
    {
      title: 'Preferences',
      description: 'Tell us about your playstyle and experience'
    },
    {
      title: 'Notifications',
      description: 'How would you like to stay updated?'
    }
  ]

  const handleRoleToggle = (role: string) => {
    setFormData(prev => ({
      ...prev,
      preferredRoles: prev.preferredRoles.includes(role)
        ? prev.preferredRoles.filter(r => r !== role)
        : [...prev.preferredRoles, role]
    }))
  }

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1)
    } else {
      handleSubmit()
    }
  }

  const handleBack = () => {
    setCurrentStep(prev => Math.max(0, prev - 1))
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500))

    onComplete(formData)
    setIsSubmitting(false)
  }

  const isStepValid = () => {
    switch (currentStep) {
      case 0:
        return formData.discordUsername && formData.faction
      case 1:
        return formData.experience
      case 2:
        return true // Notifications are optional
      default:
        return false
    }
  }

  return (
    <div className="max-w-md mx-auto">
      {/* Progress Indicator */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          {steps.map((step, index) => (
            <div key={index} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                index <= currentStep
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-400'
              }`}>
                {index + 1}
              </div>
              {index < steps.length - 1 && (
                <div className={`w-12 h-1 mx-2 transition-all ${
                  index < currentStep ? 'bg-blue-600' : 'bg-gray-700'
                }`} />
              )}
            </div>
          ))}
        </div>
        <div className="text-center">
          <h2 className="text-xl font-bold text-white">{steps[currentStep].title}</h2>
          <p className="text-gray-400 text-sm">{steps[currentStep].description}</p>
        </div>
      </div>

      {/* Step Content */}
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
        {currentStep === 0 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-white">Discord Username *</label>
              <input
                type="text"
                value={formData.discordUsername}
                onChange={(e) => setFormData(prev => ({ ...prev, discordUsername: e.target.value }))}
                placeholder="YourName#1234"
                className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:border-blue-500 focus:outline-none transition-colors"
              />
              <p className="text-xs text-gray-400 mt-1">We'll use this for operation coordination</p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-white">Choose Your Faction *</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, faction: 'warden' }))}
                  className={`py-3 px-4 rounded-lg border font-medium transition-all ${
                    formData.faction === 'warden'
                      ? 'border-blue-500 bg-blue-600/20 text-blue-400'
                      : 'border-gray-600 bg-gray-800 text-gray-300 hover:border-gray-500'
                  }`}
                >
                  Warden
                </button>
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, faction: 'colonial' }))}
                  className={`py-3 px-4 rounded-lg border font-medium transition-all ${
                    formData.faction === 'colonial'
                      ? 'border-green-500 bg-green-600/20 text-green-400'
                      : 'border-gray-600 bg-gray-800 text-gray-300 hover:border-gray-500'
                  }`}
                >
                  Colonial
                </button>
              </div>
            </div>
          </div>
        )}

        {currentStep === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2 text-white">Experience Level *</label>
              <select
                value={formData.experience}
                onChange={(e) => setFormData(prev => ({ ...prev, experience: e.target.value }))}
                className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-blue-500 focus:outline-none transition-colors"
              >
                <option value="">Select your experience...</option>
                {EXPERIENCE_LEVELS.map(level => (
                  <option key={level} value={level}>{level}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-white">Preferred Roles (optional)</label>
              <div className="grid grid-cols-2 gap-2">
                {ROLES.map(role => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => handleRoleToggle(role)}
                    className={`py-2 px-3 rounded-lg border text-sm font-medium transition-all ${
                      formData.preferredRoles.includes(role)
                        ? 'border-blue-500 bg-blue-600/20 text-blue-400'
                        : 'border-gray-600 bg-gray-800 text-gray-300 hover:border-gray-500'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-white">Timezone (optional)</label>
              <input
                type="text"
                value={formData.timezone}
                onChange={(e) => setFormData(prev => ({ ...prev, timezone: e.target.value }))}
                placeholder="UTC-5, PST, GMT+1, etc."
                className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:border-blue-500 focus:outline-none transition-colors"
              />
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-3 text-white">Notification Preferences</label>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-white">Discord Notifications</div>
                    <div className="text-sm text-gray-400">Get notified about operations you've joined</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({
                      ...prev,
                      notifications: { ...prev.notifications, discord: !prev.notifications.discord }
                    }))}
                    className={`relative w-12 h-6 rounded-full transition-colors ${
                      formData.notifications.discord ? 'bg-blue-600' : 'bg-gray-600'
                    }`}
                  >
                    <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                      formData.notifications.discord ? 'translate-x-6' : 'translate-x-0.5'
                    }`} />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-white">Email Updates</div>
                    <div className="text-sm text-gray-400">Weekly summaries and important updates</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({
                      ...prev,
                      notifications: { ...prev.notifications, email: !prev.notifications.email }
                    }))}
                    className={`relative w-12 h-6 rounded-full transition-colors ${
                      formData.notifications.email ? 'bg-blue-600' : 'bg-gray-600'
                    }`}
                  >
                    <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                      formData.notifications.email ? 'translate-x-6' : 'translate-x-0.5'
                    }`} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-6">
          <button
            type="button"
            onClick={handleBack}
            disabled={currentStep === 0}
            className="px-4 py-2 text-gray-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            ← Back
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={!isStepValid() || isSubmitting}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed px-6 py-2 rounded-lg font-medium text-white transition-all transform hover:scale-105 disabled:transform-none"
          >
            {isSubmitting ? (
              <span className="flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Creating Account...
              </span>
            ) : currentStep === steps.length - 1 ? (
              'Create Account'
            ) : (
              'Next →'
            )}
          </button>
        </div>
      </div>
    </div>
  )
}