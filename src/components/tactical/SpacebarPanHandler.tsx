'use client'

import { useEffect } from 'react'
import { useMap } from 'react-leaflet'

interface SpacebarPanHandlerProps {
  drawMode: boolean
  enabled: boolean
}

export const SpacebarPanHandler: React.FC<SpacebarPanHandlerProps> = ({
  drawMode,
  enabled
}) => {
  const map = useMap()

  useEffect(() => {
    if (!map || !enabled) return

    let isPanning = false
    let spacePressed = false
    let lastPos: { x: number; y: number } | null = null
    const mapContainer = map.getContainer()

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && drawMode && !spacePressed) {
        e.preventDefault()
        spacePressed = true
        mapContainer.style.cursor = 'grab'
        map.dragging.disable()
        map.doubleClickZoom.disable()
      }
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault()
        spacePressed = false
        isPanning = false
        lastPos = null
        mapContainer.style.cursor = drawMode ? 'crosshair' : ''
        if (!drawMode) {
          map.dragging.enable()
          map.doubleClickZoom.enable()
        }
      }
    }

    const handleMouseDown = (e: MouseEvent) => {
      if (spacePressed && e.button === 0) {
        e.preventDefault()
        isPanning = true
        lastPos = { x: e.clientX, y: e.clientY }
        mapContainer.style.cursor = 'grabbing'
      } else if (spacePressed && e.button === 1) {
        e.preventDefault()
        isPanning = true
        lastPos = { x: e.clientX, y: e.clientY }
        mapContainer.style.cursor = 'grabbing'
      }
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (isPanning && lastPos) {
        const deltaX = lastPos.x - e.clientX
        const deltaY = lastPos.y - e.clientY

        map.panBy([deltaX, deltaY], { animate: false })

        lastPos = { x: e.clientX, y: e.clientY }
      }
    }

    const handleMouseUp = (e: MouseEvent) => {
      if (isPanning && (e.button === 0 || e.button === 1)) {
        e.preventDefault()
        isPanning = false
        lastPos = null
        mapContainer.style.cursor = spacePressed ? 'grab' : (drawMode ? 'crosshair' : '')
      }
    }

    const handleMouseLeave = () => {
      if (isPanning) {
        isPanning = false
        lastPos = null
        mapContainer.style.cursor = spacePressed ? 'grab' : (drawMode ? 'crosshair' : '')
      }
    }

    const handleMiddleMouseDown = (e: MouseEvent) => {
      if (!drawMode) return

      if (e.button === 1) {
        e.preventDefault()
        isPanning = true
        lastPos = { x: e.clientX, y: e.clientY }
        mapContainer.style.cursor = 'grabbing'
        map.dragging.disable()
      }
    }

    const handleMiddleMouseUp = (e: MouseEvent) => {
      if (e.button === 1 && isPanning && !spacePressed) {
        e.preventDefault()
        isPanning = false
        lastPos = null
        mapContainer.style.cursor = drawMode ? 'crosshair' : ''
        if (!drawMode) {
          map.dragging.enable()
        }
      }
    }

    const handleContextMenu = (e: MouseEvent) => {
      if (drawMode && spacePressed) {
        e.preventDefault()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('keyup', handleKeyUp)
    mapContainer.addEventListener('mousedown', handleMouseDown)
    mapContainer.addEventListener('mousemove', handleMouseMove)
    mapContainer.addEventListener('mouseup', handleMouseUp)
    mapContainer.addEventListener('mouseleave', handleMouseLeave)
    mapContainer.addEventListener('mousedown', handleMiddleMouseDown)
    mapContainer.addEventListener('mouseup', handleMiddleMouseUp)
    mapContainer.addEventListener('contextmenu', handleContextMenu)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('keyup', handleKeyUp)
      mapContainer.removeEventListener('mousedown', handleMouseDown)
      mapContainer.removeEventListener('mousemove', handleMouseMove)
      mapContainer.removeEventListener('mouseup', handleMouseUp)
      mapContainer.removeEventListener('mouseleave', handleMouseLeave)
      mapContainer.removeEventListener('mousedown', handleMiddleMouseDown)
      mapContainer.removeEventListener('mouseup', handleMiddleMouseUp)
      mapContainer.removeEventListener('contextmenu', handleContextMenu)

      if (mapContainer) {
        mapContainer.style.cursor = ''
      }
      if (map) {
        map.dragging.enable()
        map.doubleClickZoom.enable()
      }
    }
  }, [map, drawMode, enabled])

  return null
}

export default SpacebarPanHandler
