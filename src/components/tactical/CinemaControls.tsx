'use client'

/**
 * CinemaControls Component
 *
 * Always-visible exit button for cinema mode
 * Fixed position bottom-right corner with subtle opacity
 *
 * Pattern: Video player persistent controls
 * Timing: φ-ratio transitions (324ms)
 */

import React from 'react'

interface CinemaControlsProps {
  onExit: () => void
}

export function CinemaControls({ onExit }: CinemaControlsProps) {
  return (
    <div className="fixed bottom-4 right-4 z-[10001]">
      <button
        onClick={onExit}
        className="bg-gray-900/90 backdrop-blur-sm border border-gray-600 rounded px-4 py-2 text-white hover:bg-gray-800 transition-all duration-[324ms] opacity-60 hover:opacity-100"
        title="Exit Cinema Mode (ESC)"
      >
        <span className="flex items-center gap-2">
          <span>🎬</span>
          <span className="text-sm font-medium">Exit Cinema</span>
        </span>
      </button>
    </div>
  )
}

export default CinemaControls
