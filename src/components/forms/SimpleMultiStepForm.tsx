'use client'

import React, { useState } from 'react'

interface SimpleMultiStepFormProps {
  onComplete: (data: any) => void
}

export const SimpleMultiStepForm: React.FC<SimpleMultiStepFormProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0)
  const [formData, setFormData] = useState({
    operationId: '',
    username: '',
    discordId: '',
    primaryRole: '',
    secondaryRole: '',
    experienceLevel: 'BEGINNER',
    gdprConsent: false
  })

  const steps = [
    'Operation Selection',
    'User Profile',
    'Role Preferences',
    'Final Review'
  ]

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      onComplete(formData)
    }
  }

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const updateFormData = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Select Operation</h3>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Operation
              </label>
              <select
                className="w-full rounded-md border border-gray-300 px-3 py-2"
                value={formData.operationId}
                onChange={(e) => updateFormData('operationId', e.target.value)}
              >
                <option value="">Select an operation...</option>
                <option value="op1">Weekend Push - Colonial</option>
                <option value="op2">Logistics Run - Warden</option>
                <option value="op3">Night Raid - Colonial</option>
              </select>
            </div>
          </div>
        )

      case 1:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium">User Profile</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  In-game Username
                </label>
                <input
                  type="text"
                  className="w-full rounded-md border border-gray-300 px-3 py-2"
                  value={formData.username}
                  onChange={(e) => updateFormData('username', e.target.value)}
                  placeholder="Your Foxhole username"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Discord ID
                </label>
                <input
                  type="text"
                  className="w-full rounded-md border border-gray-300 px-3 py-2"
                  value={formData.discordId}
                  onChange={(e) => updateFormData('discordId', e.target.value)}
                  placeholder="YourDiscord#1234"
                />
              </div>
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Role Preferences</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Primary Role
                </label>
                <select
                  className="w-full rounded-md border border-gray-300 px-3 py-2"
                  value={formData.primaryRole}
                  onChange={(e) => updateFormData('primaryRole', e.target.value)}
                >
                  <option value="">Select primary role...</option>
                  <option value="INFANTRY">Infantry</option>
                  <option value="LOGISTICS">Logistics</option>
                  <option value="ARMOR">Armor/Tanks</option>
                  <option value="ARTILLERY">Artillery</option>
                  <option value="ENGINEERING">Engineering</option>
                  <option value="MEDICAL">Medical</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Secondary Role
                </label>
                <select
                  className="w-full rounded-md border border-gray-300 px-3 py-2"
                  value={formData.secondaryRole}
                  onChange={(e) => updateFormData('secondaryRole', e.target.value)}
                >
                  <option value="">Select secondary role...</option>
                  <option value="INFANTRY">Infantry</option>
                  <option value="LOGISTICS">Logistics</option>
                  <option value="ARMOR">Armor/Tanks</option>
                  <option value="ARTILLERY">Artillery</option>
                  <option value="ENGINEERING">Engineering</option>
                  <option value="MEDICAL">Medical</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Experience Level
                </label>
                <select
                  className="w-full rounded-md border border-gray-300 px-3 py-2"
                  value={formData.experienceLevel}
                  onChange={(e) => updateFormData('experienceLevel', e.target.value)}
                >
                  <option value="BEGINNER">Beginner</option>
                  <option value="INTERMEDIATE">Intermediate</option>
                  <option value="ADVANCED">Advanced</option>
                  <option value="EXPERT">Expert</option>
                </select>
              </div>
            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Final Review</h3>
            <div className="bg-gray-50 p-4 rounded-md space-y-2">
              <p><strong>Operation:</strong> {formData.operationId || 'Not selected'}</p>
              <p><strong>Username:</strong> {formData.username || 'Not provided'}</p>
              <p><strong>Discord:</strong> {formData.discordId || 'Not provided'}</p>
              <p><strong>Primary Role:</strong> {formData.primaryRole || 'Not selected'}</p>
              <p><strong>Secondary Role:</strong> {formData.secondaryRole || 'Not selected'}</p>
              <p><strong>Experience:</strong> {formData.experienceLevel}</p>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="gdpr"
                checked={formData.gdprConsent}
                onChange={(e) => updateFormData('gdprConsent', e.target.checked)}
              />
              <label htmlFor="gdpr" className="text-sm text-gray-700">
                I agree to the processing of my data according to GDPR regulations
              </label>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="max-w-md mx-auto">
      {/* Progress bar */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-500 mb-2">
          <span>Step {currentStep + 1} of {steps.length}</span>
          <span>{Math.round(((currentStep + 1) / steps.length) * 100)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          />
        </div>
        <div className="flex justify-between mt-2">
          {steps.map((step, index) => (
            <span
              key={step}
              className={`text-xs ${index <= currentStep ? 'text-blue-600 font-medium' : 'text-gray-400'}`}
            >
              {step}
            </span>
          ))}
        </div>
      </div>

      {/* Form content */}
      <div className="mb-6">
        {renderStep()}
      </div>

      {/* Navigation buttons */}
      <div className="flex justify-between">
        <button
          type="button"
          onClick={handlePrev}
          disabled={currentStep === 0}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>
        <button
          type="button"
          onClick={handleNext}
          disabled={currentStep === 3 && !formData.gdprConsent}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {currentStep === steps.length - 1 ? 'Complete Registration' : 'Next'}
        </button>
      </div>
    </div>
  )
}

export default SimpleMultiStepForm