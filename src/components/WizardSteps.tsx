'use client'

/**
 * iRacing-Inspired Wizard Steps Component
 * Horizontal step breadcrumb navigation with visual progress indicators
 * Uses φ-ratio proportions and Fibonacci-based animations
 */

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'

// Mathematical constants
const PHI = 1.618033988749895
const FIBONACCI_SEQUENCE = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144]

// Animation timings based on φ-ratio
const STEP_ANIMATIONS = {
  transition: Math.round(200 * PHI), // ~324ms
  stagger: Math.round(100 * PHI),    // ~162ms
  pulse: Math.round(1000 * PHI),     // ~1618ms
}

export interface WizardStep {
  id: string
  label: string
  description?: string
  icon?: string
}

export interface WizardStepsProps {
  steps: WizardStep[]
  currentStep: number
  completedSteps: number[]
  onStepClick?: (stepIndex: number) => void
  allowNavigateBack?: boolean
  className?: string
}

export const WizardSteps: React.FC<WizardStepsProps> = ({
  steps,
  currentStep,
  completedSteps,
  onStepClick,
  allowNavigateBack = true,
  className = ''
}) => {
  // Mobile collapsed state
  const [isMobileExpanded, setIsMobileExpanded] = useState(false)

  const handleStepClick = (stepIndex: number) => {
    if (!onStepClick) return

    // Allow navigation to completed steps or current step
    if (allowNavigateBack && (completedSteps.includes(stepIndex) || stepIndex === currentStep)) {
      onStepClick(stepIndex)
      setIsMobileExpanded(false) // Collapse mobile menu after selection
    }
  }

  const getStepState = (stepIndex: number): 'completed' | 'current' | 'pending' => {
    if (completedSteps.includes(stepIndex)) return 'completed'
    if (stepIndex === currentStep) return 'current'
    return 'pending'
  }

  const getStepStyles = (state: 'completed' | 'current' | 'pending') => {
    switch (state) {
      case 'completed':
        return {
          circle: 'bg-green-500 text-white border-green-500',
          label: 'text-green-400',
          connector: 'bg-green-500'
        }
      case 'current':
        return {
          circle: 'bg-blue-500 text-white border-blue-500 ring-4 ring-blue-500/30',
          label: 'text-blue-400 font-medium',
          connector: 'bg-gray-600'
        }
      case 'pending':
        return {
          circle: 'bg-gray-700 text-gray-400 border-gray-600',
          label: 'text-gray-500',
          connector: 'bg-gray-600'
        }
    }
  }

  const currentStepData = steps[currentStep]
  const currentStepState = getStepState(currentStep)
  const currentStepStyles = getStepStyles(currentStepState)

  return (
    <div className={`w-full ${className}`}>
      {/* Mobile Collapsed Header */}
      <div className="md:hidden">
        <motion.div
          className="flex items-center justify-between bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 cursor-pointer"
          onClick={() => setIsMobileExpanded(!isMobileExpanded)}
          whileTap={{ scale: 0.98 }}
          style={{ minHeight: Math.round(FIBONACCI_SEQUENCE[6] * 1.5) }} // Touch-friendly height
        >
          <div className="flex items-center space-x-3">
            {/* Current Step Circle */}
            <div className={`
              w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-medium
              ${currentStepStyles.circle}
            `}>
              {currentStepState === 'completed' ? '✓' : currentStepData?.icon || (currentStep + 1)}
            </div>

            {/* Current Step Info */}
            <div>
              <div className={`text-sm font-medium ${currentStepStyles.label}`}>
                {currentStepData?.label || 'Step'}
              </div>
              <div className="text-xs text-gray-400">
                Step {currentStep + 1} of {steps.length}
              </div>
            </div>
          </div>

          {/* Expand/Collapse Icon */}
          <motion.div
            animate={isMobileExpanded ? "open" : "closed"}
            variants={{
              closed: { rotate: 0 },
              open: { rotate: 180 }
            }}
            transition={{ duration: STEP_ANIMATIONS.transition / 1000 }}
            className="text-gray-400"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </motion.div>
        </motion.div>

        {/* Mobile Expanded Steps */}
        <AnimatePresence>
          {isMobileExpanded && (
            <motion.div
              className="mt-2 bg-gray-800 border border-gray-700 rounded-lg overflow-hidden"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: STEP_ANIMATIONS.transition / 1000 }}
            >
              <div className="p-2 space-y-1">
                {steps.map((step, index) => {
                  const state = getStepState(index)
                  const styles = getStepStyles(state)
                  const isClickable = allowNavigateBack && (completedSteps.includes(index) || index === currentStep)

                  return (
                    <motion.div
                      key={step.id}
                      className={`
                        flex items-center p-3 rounded-md transition-all duration-200
                        ${state === 'current' ? 'bg-blue-500/20 border border-blue-500/30' : 'hover:bg-gray-700'}
                        ${isClickable ? 'cursor-pointer' : 'cursor-default'}
                      `}
                      onClick={() => handleStepClick(index)}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: STEP_ANIMATIONS.transition / 1000,
                        delay: index * 0.05
                      }}
                      whileTap={isClickable ? { scale: 0.98 } : {}}
                    >
                      {/* Step Circle */}
                      <div className={`
                        w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-medium mr-3
                        ${styles.circle}
                      `}>
                        {state === 'completed' ? '✓' : step.icon || (index + 1)}
                      </div>

                      {/* Step Info */}
                      <div className="flex-1">
                        <div className={`text-sm font-medium ${styles.label}`}>
                          {step.label}
                        </div>
                        {step.description && (
                          <div className="text-xs text-gray-500 mt-1">
                            {step.description}
                          </div>
                        )}
                      </div>

                      {/* Current Step Indicator */}
                      {state === 'current' && (
                        <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                      )}
                    </motion.div>
                  )
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Desktop Horizontal Layout */}
      <div className="hidden md:block">
        <div className="flex items-center justify-between relative">
          {steps.map((step, index) => {
            const state = getStepState(index)
            const styles = getStepStyles(state)
            const isClickable = allowNavigateBack && (completedSteps.includes(index) || index === currentStep)
            const showConnector = index < steps.length - 1

            return (
              <div key={step.id} className="flex items-center flex-1">
                {/* Step Circle and Label */}
                <div className="flex flex-col items-center relative z-10">
                  <motion.div
                    className={`
                      w-12 h-12 rounded-full border-2 flex items-center justify-center text-sm font-medium
                      transition-all duration-300 relative
                      ${styles.circle}
                      ${isClickable ? 'cursor-pointer hover:scale-110' : 'cursor-default'}
                    `}
                    onClick={() => handleStepClick(index)}
                    whileHover={isClickable ? { scale: 1.1 } : {}}
                    whileTap={isClickable ? { scale: 0.95 } : {}}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{
                      duration: STEP_ANIMATIONS.transition / 1000,
                      delay: index * (STEP_ANIMATIONS.stagger / 1000)
                    }}
                  >
                    {state === 'completed' ? (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ duration: 0.2 }}
                      >
                        ✓
                      </motion.div>
                    ) : step.icon ? (
                      step.icon
                    ) : (
                      index + 1
                    )}

                    {/* Current step pulse animation */}
                    {state === 'current' && (
                      <motion.div
                        className="absolute inset-0 rounded-full border-2 border-blue-400"
                        animate={{
                          scale: [1, 1.2, 1],
                          opacity: [0.5, 0, 0.5]
                        }}
                        transition={{
                          duration: STEP_ANIMATIONS.pulse / 1000,
                          repeat: Infinity,
                          ease: "easeInOut"
                        }}
                      />
                    )}
                  </motion.div>

                  {/* Step Label */}
                  <div className="mt-3 text-center min-w-0">
                    <div className={`text-sm ${styles.label} transition-colors duration-300`}>
                      {step.label}
                    </div>
                    {step.description && (
                      <div className="text-xs text-gray-500 mt-1 max-w-24 break-words">
                        {step.description}
                      </div>
                    )}
                  </div>
                </div>

                {/* Connector Line */}
                {showConnector && (
                  <div className="flex-1 px-4">
                    <motion.div
                      className={`h-0.5 ${styles.connector} transition-colors duration-300`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{
                        duration: STEP_ANIMATIONS.transition / 1000,
                        delay: (index + 0.5) * (STEP_ANIMATIONS.stagger / 1000)
                      }}
                    />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Progress Bar (responsive) */}
      <div className="mt-4 md:mt-8 w-full bg-gray-700 rounded-full h-1 overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-blue-500 to-green-500"
          initial={{ width: 0 }}
          animate={{
            width: `${((completedSteps.length + (currentStep >= 0 ? 0.5 : 0)) / steps.length) * 100}%`
          }}
          transition={{ duration: 0.5 }}
        />
      </div>
    </div>
  )
}

export default WizardSteps