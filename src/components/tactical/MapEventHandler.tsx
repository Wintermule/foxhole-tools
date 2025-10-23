'use client'

import { useEffect } from 'react'
import { useMap } from 'react-leaflet'
import type { LeafletMouseEvent } from 'leaflet'

interface MapEventHandlerProps {
  drawMode: boolean
  onClick?: (event: LeafletMouseEvent) => void
  onMouseMove?: (event: LeafletMouseEvent) => void
}

export const MapEventHandler: React.FC<MapEventHandlerProps> = ({
  drawMode,
  onClick,
  onMouseMove
}) => {
  const map = useMap()

  useEffect(() => {
    if (!map) return

    if (drawMode) {
      map.dragging.disable()
      map.doubleClickZoom.disable()
    } else {
      map.dragging.enable()
      map.doubleClickZoom.enable()
    }
  }, [map, drawMode])

  useEffect(() => {
    if (!map) return

    const handleClick = (event: LeafletMouseEvent) => {
      if (onClick) {
        onClick(event)
      }
    }

    const handleMouseMove = (event: LeafletMouseEvent) => {
      if (onMouseMove) {
        onMouseMove(event)
      }
    }

    map.on('click', handleClick)
    map.on('mousemove', handleMouseMove)

    return () => {
      map.off('click', handleClick)
      map.off('mousemove', handleMouseMove)
    }
  }, [map, onClick, onMouseMove])

  return null
}

export default MapEventHandler
