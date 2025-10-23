'use client'

import React, { useMemo } from 'react'
import dynamic from 'next/dynamic'
import { GRID_CELL_SIZE } from '@/lib/bunker-grid'
import type { BunkerPattern } from '@/types/bunker-complex'

const Circle = dynamic(() => import('react-leaflet').then(mod => mod.Circle), { ssr: false })
const CircleMarker = dynamic(() => import('react-leaflet').then(mod => mod.CircleMarker), { ssr: false })
const Polyline = dynamic(() => import('react-leaflet').then(mod => mod.Polyline), { ssr: false })

interface BunkerGridLayerProps {
  visible: boolean
  centerPosition: { lat: number, lng: number } | null
  activePattern?: BunkerPattern | null
  gridRadius?: number
}

export const BunkerGridLayer: React.FC<BunkerGridLayerProps> = ({
  visible,
  centerPosition,
  activePattern,
  gridRadius = 20
}) => {
  const gridLines = useMemo(() => {
    if (!visible || !centerPosition) return { horizontal: [], vertical: [], dots: [] }

    const horizontal: Array<{ start: [number, number], end: [number, number] }> = []
    const vertical: Array<{ start: [number, number], end: [number, number] }> = []
    const dots: Array<{ lat: number, lng: number }> = []

    const gridOffset = gridRadius * GRID_CELL_SIZE
    const lineCount = gridRadius * 2 + 1

    for (let i = 0; i < lineCount; i++) {
      const offset = (i - gridRadius) * GRID_CELL_SIZE

      horizontal.push({
        start: [centerPosition.lat + offset, centerPosition.lng - gridOffset],
        end: [centerPosition.lat + offset, centerPosition.lng + gridOffset]
      })

      vertical.push({
        start: [centerPosition.lat - gridOffset, centerPosition.lng + offset],
        end: [centerPosition.lat + gridOffset, centerPosition.lng + offset]
      })

      for (let j = 0; j < lineCount; j++) {
        const offsetX = (j - gridRadius) * GRID_CELL_SIZE
        dots.push({
          lat: centerPosition.lat + offset,
          lng: centerPosition.lng + offsetX
        })
      }
    }

    return { horizontal, vertical, dots }
  }, [visible, centerPosition, gridRadius])

  if (!visible || !centerPosition) return null

  return (
    <>
      {gridLines.horizontal.map((line, idx) => (
        <Polyline
          key={`h-${idx}`}
          positions={[line.start, line.end]}
          pathOptions={{
            color: '#4B5563',
            weight: 1,
            opacity: 0.4,
            dashArray: '2,4'
          }}
        />
      ))}

      {gridLines.vertical.map((line, idx) => (
        <Polyline
          key={`v-${idx}`}
          positions={[line.start, line.end]}
          pathOptions={{
            color: '#4B5563',
            weight: 1,
            opacity: 0.4,
            dashArray: '2,4'
          }}
        />
      ))}

      {gridLines.dots.map((dot, idx) => (
        <CircleMarker
          key={`dot-${idx}`}
          center={[dot.lat, dot.lng]}
          radius={2}
          pathOptions={{
            fillColor: '#6B7280',
            fillOpacity: 0.5,
            color: '#6B7280',
            weight: 1,
            opacity: 0.5
          }}
        />
      ))}

      {centerPosition && (
        <Circle
          center={[centerPosition.lat, centerPosition.lng]}
          radius={gridRadius * GRID_CELL_SIZE * 3.125}
          pathOptions={{
            color: '#3B82F6',
            fillColor: '#3B82F6',
            fillOpacity: 0.03,
            weight: 2,
            opacity: 0.5,
            dashArray: '5,10'
          }}
        />
      )}
    </>
  )
}

export default BunkerGridLayer
