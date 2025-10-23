'use client'

/**
 * Professional Tab Container Component
 * Inspired by modern UI patterns with role-based access control
 * Uses φ-ratio proportions and mathematical animations
 */

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'motion/react'

// Mathematical constants
const PHI = 1.618033988749895
const FIBONACCI_SEQUENCE = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144]

// φ-Ratio optimized animation timings
const TAB_ANIMATIONS = {
  switch: Math.round(250 * PHI),    // ~405ms
  fade: Math.round(150 * PHI),      // ~243ms
  slide: Math.round(300 * PHI),     // ~486ms
  hover: Math.round(120 * PHI),     // ~194ms
}

export interface TabItem {
  id: string
  label: string
  icon?: string
  badge?: number | string
  disabled?: boolean
  requiredRole?: string[]
  content: React.ReactNode
}

export interface TabContainerProps {
  tabs: TabItem[]
  defaultTab?: string
  userRole?: string
  onTabChange?: (tabId: string) => void
  className?: string
  variant?: 'default' | 'pills' | 'underline'
}

export const TabContainer: React.FC<TabContainerProps> = ({
  tabs,
  defaultTab,
  userRole = 'participant',
  onTabChange,
  className = '',
  variant = 'default'
}) => {
  // Filter tabs based on user role
  const availableTabs = tabs.filter(tab =>
    !tab.requiredRole || tab.requiredRole.includes(userRole)
  )

  const [activeTab, setActiveTab] = useState<string>(
    defaultTab || availableTabs[0]?.id || ''
  )

  // Mobile menu state
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const activeTabData = availableTabs.find(tab => tab.id === activeTab)

  useEffect(() => {
    if (onTabChange) {
      onTabChange(activeTab)
    }
  }, [activeTab, onTabChange])

  const handleTabClick = (tabId: string) => {
    const tab = availableTabs.find(t => t.id === tabId)
    if (tab && !tab.disabled) {
      setActiveTab(tabId)
      setIsMobileMenuOpen(false) // Close mobile menu on tab selection
    }
  }

  // Close mobile menu when clicking outside (for mobile)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement
      if (isMobileMenuOpen && !target.closest('.mobile-tab-menu') && !target.closest('.mobile-menu-button')) {
        setIsMobileMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isMobileMenuOpen])

  const getTabStyles = () => {
    switch (variant) {
      case 'pills':
        return {
          container: 'bg-gray-800 rounded-lg p-1',
          tab: (isActive: boolean) => `
            px-4 py-2 rounded-md text-sm font-medium transition-all duration-300
            ${isActive
              ? 'bg-blue-500 text-white shadow-lg'
              : 'text-gray-400 hover:text-white hover:bg-gray-700'
            }
          `,
          content: 'mt-4'
        }
      case 'underline':
        return {
          container: 'border-b border-gray-700',
          tab: (isActive: boolean) => `
            px-4 py-3 text-sm font-medium border-b-2 transition-all duration-300
            ${isActive
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-gray-400 hover:text-white hover:border-gray-500'
            }
          `,
          content: 'mt-6'
        }
      default:
        return {
          container: 'bg-gray-900 border-b border-gray-700',
          tab: (isActive: boolean) => `
            px-6 py-3 text-sm font-medium border-b-2 transition-all duration-300
            ${isActive
              ? 'border-blue-500 text-blue-400 bg-gray-800/50'
              : 'border-transparent text-gray-400 hover:text-white hover:border-gray-500'
            }
          `,
          content: 'mt-0'
        }
    }
  }

  const styles = getTabStyles()

  return (
    <div className={`w-full ${className}`}>
      {/* Mobile Tab Navigation Header */}
      <div className="md:hidden flex items-center justify-between bg-gray-900 border-b border-gray-700 px-4 py-3">
        <div className="flex items-center space-x-3">
          {activeTabData?.icon && (
            <span className="text-lg text-blue-400">
              {activeTabData.icon}
            </span>
          )}
          <h2 className="text-white font-medium">
            {activeTabData?.label || 'Navigation'}
          </h2>
          {activeTabData?.badge && (
            <span className="bg-red-500 text-white text-xs rounded-full min-w-[1.25rem] h-5 flex items-center justify-center px-2">
              {activeTabData.badge}
            </span>
          )}
        </div>

        {/* Mobile Menu Button - φ-ratio optimized spacing */}
        <motion.button
          className="mobile-menu-button p-2 text-gray-400 hover:text-white transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900 rounded-md"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          whileTap={{ scale: 0.95 }}
          style={{ minWidth: Math.round(FIBONACCI_SEQUENCE[5] * 2), minHeight: Math.round(FIBONACCI_SEQUENCE[5] * 2) }} // 34px touch target
        >
          <motion.div
            animate={isMobileMenuOpen ? "open" : "closed"}
            variants={{
              closed: { rotate: 0 },
              open: { rotate: 180 }
            }}
            transition={{ duration: TAB_ANIMATIONS.fade / 1000 }}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </motion.div>
        </motion.button>
      </div>

      {/* Mobile Tab Menu Dropdown */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            className="mobile-tab-menu md:hidden bg-gray-800 border-b border-gray-700 shadow-lg"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: TAB_ANIMATIONS.slide / 1000 }}
          >
            <div className="py-2">
              {availableTabs.map((tab, index) => {
                const isActive = tab.id === activeTab
                const isDisabled = tab.disabled

                return (
                  <motion.button
                    key={tab.id}
                    onClick={() => handleTabClick(tab.id)}
                    disabled={isDisabled}
                    className={`
                      w-full flex items-center justify-between px-4 py-3 text-left transition-all duration-200
                      ${isActive
                        ? 'bg-blue-500/20 text-blue-400 border-r-2 border-blue-500'
                        : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                      }
                      ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                    `}
                    style={{ minHeight: Math.round(FIBONACCI_SEQUENCE[6] * 1.5) }} // Touch-friendly height
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: TAB_ANIMATIONS.fade / 1000,
                      delay: index * 0.03
                    }}
                    whileTap={!isDisabled ? { scale: 0.98 } : {}}
                  >
                    <div className="flex items-center space-x-3">
                      {tab.icon && (
                        <span className="text-lg flex-shrink-0">
                          {tab.icon}
                        </span>
                      )}
                      <span className="font-medium">{tab.label}</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      {tab.badge && (
                        <span className="bg-red-500 text-white text-xs rounded-full min-w-[1.25rem] h-5 flex items-center justify-center px-2">
                          {tab.badge}
                        </span>
                      )}
                      {isActive && (
                        <span className="text-blue-400">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </span>
                      )}
                    </div>
                  </motion.button>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Tab Navigation - Hidden on mobile */}
      <div className={`hidden md:flex overflow-x-auto ${styles.container}`}>
        {availableTabs.map((tab, index) => {
          const isActive = tab.id === activeTab
          const isDisabled = tab.disabled

          return (
            <motion.button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              disabled={isDisabled}
              className={`
                ${styles.tab(isActive)}
                ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                flex items-center space-x-2 whitespace-nowrap relative
              `}
              whileHover={!isDisabled ? { scale: 1.02 } : {}}
              whileTap={!isDisabled ? { scale: 0.98 } : {}}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: TAB_ANIMATIONS.fade / 1000,
                delay: index * 0.05
              }}
            >
              {/* Tab Icon */}
              {tab.icon && (
                <span className="text-lg flex-shrink-0">
                  {tab.icon}
                </span>
              )}

              {/* Tab Label */}
              <span>{tab.label}</span>

              {/* Badge/Notification */}
              {tab.badge && (
                <motion.span
                  className="bg-red-500 text-white text-xs rounded-full min-w-[1.25rem] h-5 flex items-center justify-center px-1"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                >
                  {tab.badge}
                </motion.span>
              )}

              {/* Active indicator (for pills variant) */}
              {isActive && variant === 'pills' && (
                <motion.div
                  className="absolute inset-0 bg-blue-500 rounded-md -z-10"
                  layoutId="activeTab"
                  transition={{ duration: TAB_ANIMATIONS.switch / 1000 }}
                />
              )}
            </motion.button>
          )
        })}
      </div>

      {/* Tab Content */}
      <div className={styles.content}>
        <AnimatePresence mode="wait">
          {activeTabData && (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{
                duration: TAB_ANIMATIONS.slide / 1000,
                ease: [0.4, 0.0, 0.2, 1] // Custom easing curve
              }}
              className="w-full"
            >
              {activeTabData.content}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default TabContainer