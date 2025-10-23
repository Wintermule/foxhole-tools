/**
 * useCinemaMode Hook - Cinema Mode State Management
 *
 * Manages cinema mode state with smart auto-hide based on user activity
 * Pattern: Video player controls (YouTube/Vimeo UX)
 *
 * Cinema Mode:
 * - Manual activation only (button click)
 * - UI auto-hides after 3s idle
 * - Any interaction shows UI instantly
 * - ESC key exits cinema mode
 *
 * @returns Cinema mode state and controls
 */

import { useState, useCallback } from 'react'
import { useMouseIdle } from './useMouseIdle'

interface CinemaModeAPI {
  isCinemaMode: boolean
  isIdle: boolean
  shouldHideUI: boolean
  enterCinema: () => void
  exitCinema: () => void
  toggleCinema: () => void
}

export function useCinemaMode(): CinemaModeAPI {
  const [isCinemaMode, setIsCinemaMode] = useState(false)
  const isIdle = useMouseIdle(3000)

  const enterCinema = useCallback(() => {
    setIsCinemaMode(true)
  }, [])

  const exitCinema = useCallback(() => {
    setIsCinemaMode(false)
  }, [])

  const toggleCinema = useCallback(() => {
    setIsCinemaMode(prev => !prev)
  }, [])

  return {
    isCinemaMode,
    isIdle,
    shouldHideUI: isCinemaMode && isIdle,
    enterCinema,
    exitCinema,
    toggleCinema
  }
}

export default useCinemaMode
