'use client'

/**
 * MapResizeHandler - Ancient Algorithm Implementation
 *
 * ResizeObserver-based map invalidation from first principles
 * ZERO dependencies - pure Browser API
 *
 * Automatically calls map.invalidateSize() when container resizes:
 * - Fullscreen transitions (enter/exit)
 * - Window resize
 * - Sidebar/panel toggle
 * - Any container dimension change
 *
 * Mathematical precision:
 * - Fibonacci debouncing: 89ms (F[11])
 * - Prevents excessive invalidateSize calls during rapid resizing
 *
 * Educational error handling for browsers without ResizeObserver
 */

import { useEffect, useRef } from 'react'
import { useMap } from 'react-leaflet'

const PHI = 1.618033988749895
const FIBONACCI_11 = 89 // Fibonacci debounce interval (ms)
const FULLSCREEN_TRANSITION = Math.round(200 * PHI) // 324ms - matches useFullscreen transition
const FULLSCREEN_DELAY = FULLSCREEN_TRANSITION + FIBONACCI_11 // 413ms total

export function MapResizeHandler() {
  const map = useMap()
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null)
  const previousSizeRef = useRef<{ width: number; height: number } | null>(null)

  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') {
      console.warn(
        'ResizeObserver not supported in this browser. Map may not resize correctly during fullscreen transitions. ' +
        'Consider upgrading to a modern browser (Chrome 64+, Firefox 69+, Safari 13.1+).'
      )
      return
    }

    const mapContainer = map.getContainer()

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (!entry) return

      const newWidth = entry.contentRect.width
      const newHeight = entry.contentRect.height

      const previousSize = previousSizeRef.current
      previousSizeRef.current = { width: newWidth, height: newHeight }

      let delay = FIBONACCI_11

      if (previousSize) {
        const widthChange = Math.abs(newWidth - previousSize.width) / previousSize.width
        const heightChange = Math.abs(newHeight - previousSize.height) / previousSize.height

        if (widthChange > 0.5 || heightChange > 0.5) {
          delay = FULLSCREEN_DELAY
        }
      }

      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
      }

      debounceTimerRef.current = setTimeout(() => {
        try {
          map.invalidateSize({
            animate: false,
            pan: false
          })
        } catch (error) {
          console.error('MapResizeHandler: Failed to invalidate map size', error)
        }
      }, delay)
    })

    resizeObserver.observe(mapContainer)

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
      }
      resizeObserver.disconnect()
    }
  }, [map])

  return null
}

export default MapResizeHandler
