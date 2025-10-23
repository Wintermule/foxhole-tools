/**
 * useMouseIdle Hook - Ancient Algorithm Implementation
 *
 * Detects user idle state based on interaction activity
 * Zero dependencies - native browser event listeners
 *
 * Pattern: Video player auto-hide (YouTube, Vimeo, Video.js)
 * Research: UX best practices recommend 2-5s idle timeout
 *
 * Activity Events:
 * - mousemove: Mouse movement anywhere
 * - keydown: Keyboard input
 * - touchstart: Touch interaction
 * - wheel: Scroll/zoom
 * - click: Click anywhere
 *
 * Default Timing: 3000ms (research-backed standard)
 *
 * @param timeoutMs - Milliseconds of inactivity before considered idle
 * @returns boolean - true when user is idle, false when active
 */

import { useState, useEffect, useCallback, useRef } from 'react'

export function useMouseIdle(timeoutMs: number = 3000): boolean {
  const [isIdle, setIsIdle] = useState(false)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const lastActivityRef = useRef<number>(Date.now())

  const resetIdleTimer = useCallback(() => {
    lastActivityRef.current = Date.now()
    setIsIdle(false)

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    timeoutRef.current = setTimeout(() => {
      setIsIdle(true)
    }, timeoutMs)
  }, [timeoutMs])

  useEffect(() => {
    const activityEvents = [
      'mousemove',
      'keydown',
      'touchstart',
      'wheel',
      'click'
    ]

    activityEvents.forEach(event => {
      window.addEventListener(event, resetIdleTimer, { passive: true })
    })

    resetIdleTimer()

    return () => {
      activityEvents.forEach(event => {
        window.removeEventListener(event, resetIdleTimer)
      })

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [resetIdleTimer])

  return isIdle
}

export default useMouseIdle
