/**
 * useFullscreen Hook - Ancient Algorithm Implementation
 *
 * Native Fullscreen API from first principles - ZERO dependencies
 * Cross-browser support: webkit, moz, MS prefixes
 *
 * Mathematical precision: φ-ratio transition timing (324ms)
 *
 * Usage:
 *   const { isFullscreen, enter, exit, toggle } = useFullscreen(elementRef)
 */

import { useState, useEffect, useCallback, RefObject } from 'react'

interface FullscreenAPI {
  isFullscreen: boolean
  isSupported: boolean
  enter: () => Promise<void>
  exit: () => Promise<void>
  toggle: () => Promise<void>
  error: string | null
}

const PHI = 1.618033988749895
const TRANSITION_DURATION = Math.round(200 * PHI)

export function useFullscreen(elementRef: RefObject<HTMLElement>): FullscreenAPI {
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isSupported = typeof document !== 'undefined' && (
    document.fullscreenEnabled ||
    (document as any).webkitFullscreenEnabled ||
    (document as any).mozFullScreenEnabled ||
    (document as any).msFullscreenEnabled
  )

  const getFullscreenElement = useCallback((): Element | null => {
    return (
      document.fullscreenElement ||
      (document as any).webkitFullscreenElement ||
      (document as any).mozFullScreenElement ||
      (document as any).msFullscreenElement ||
      null
    )
  }, [])

  const requestFullscreen = useCallback(async (element: HTMLElement): Promise<void> => {
    try {
      if (element.requestFullscreen) {
        await element.requestFullscreen()
      } else if ((element as any).webkitRequestFullscreen) {
        await (element as any).webkitRequestFullscreen()
      } else if ((element as any).mozRequestFullScreen) {
        await (element as any).mozRequestFullScreen()
      } else if ((element as any).msRequestFullscreen) {
        await (element as any).msRequestFullscreen()
      } else {
        throw new Error('Fullscreen API not supported in this browser')
      }
      setError(null)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to enter fullscreen'
      setError(message)
      console.error('Fullscreen error:', err)
    }
  }, [])

  const exitFullscreen = useCallback(async (): Promise<void> => {
    try {
      if (document.exitFullscreen) {
        await document.exitFullscreen()
      } else if ((document as any).webkitExitFullscreen) {
        await (document as any).webkitExitFullscreen()
      } else if ((document as any).mozCancelFullScreen) {
        await (document as any).mozCancelFullScreen()
      } else if ((document as any).msExitFullscreen) {
        await (document as any).msExitFullscreen()
      }
      setError(null)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to exit fullscreen'
      setError(message)
      console.error('Fullscreen exit error:', err)
    }
  }, [])

  const enter = useCallback(async (): Promise<void> => {
    if (!elementRef.current) {
      setError('Element ref not available')
      return
    }

    if (!isSupported) {
      setError('Fullscreen not supported in this browser. Try pressing F11.')
      return
    }

    await requestFullscreen(elementRef.current)
  }, [elementRef, isSupported, requestFullscreen])

  const exit = useCallback(async (): Promise<void> => {
    if (getFullscreenElement()) {
      await exitFullscreen()
    }
  }, [exitFullscreen, getFullscreenElement])

  const toggle = useCallback(async (): Promise<void> => {
    if (isFullscreen) {
      await exit()
    } else {
      await enter()
    }
  }, [isFullscreen, enter, exit])

  useEffect(() => {
    const handleFullscreenChange = () => {
      const fullscreenElement = getFullscreenElement()
      setIsFullscreen(fullscreenElement === elementRef.current)
    }

    const events = [
      'fullscreenchange',
      'webkitfullscreenchange',
      'mozfullscreenchange',
      'MSFullscreenChange'
    ]

    events.forEach(event => {
      document.addEventListener(event, handleFullscreenChange)
    })

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, handleFullscreenChange)
      })
    }
  }, [elementRef, getFullscreenElement])

  return {
    isFullscreen,
    isSupported,
    enter,
    exit,
    toggle,
    error
  }
}

export default useFullscreen
