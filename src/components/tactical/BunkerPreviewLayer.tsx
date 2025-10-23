'use client'

import React, { useMemo } from 'react'
import dynamic from 'next/dynamic'
import type { BunkerBaseType, GarrisonType, PillboxType, BunkerPattern } from '@/types/bunker-complex'
import { worldToGrid, gridToWorld, GRID_CELL_SIZE } from '@/lib/bunker-grid'

// Dynamic imports for Leaflet components
const Rectangle = dynamic(() => import('react-leaflet').then(mod => mod.Rectangle), { ssr: false })
const Circle = dynamic(() => import('react-leaflet').then(mod => mod.Circle), { ssr: false })

interface BunkerPreviewLayerProps {
  baseType: BunkerBaseType | null
  garrison: GarrisonType | null
  pillboxType: PillboxType | null
  faction: 'enemy' | 'friendly'
  tier: 1 | 2 | 3
  rotation: 0 | 90 | 180 | 270
  cursorPosition: { lat: number, lng: number } | null
  visible: boolean
  activePattern?: BunkerPattern | null
  snapToGrid?: boolean
}

const FACTION_COLORS = {
  enemy: {
    primary: '#EF4444',
    border: '#B91C1C'
  },
  friendly: {
    primary: '#3B82F6',
    border: '#1D4ED8'
  }
}

export const BunkerPreviewLayer: React.FC<BunkerPreviewLayerProps> = ({
  baseType,
  garrison,
  pillboxType,
  faction,
  tier,
  rotation,
  cursorPosition,
  visible,
  activePattern,
  snapToGrid = true
}) => {
  const snappedPosition = useMemo(() => {
    if (!cursorPosition || !snapToGrid) return cursorPosition
    if (!activePattern) return cursorPosition

    const gridPos = worldToGrid(cursorPosition, activePattern.centerPosition, activePattern.rotation)
    return gridToWorld(gridPos, activePattern.centerPosition, activePattern.rotation)
  }, [cursorPosition, snapToGrid, activePattern])

  if (!visible || (!baseType && !pillboxType) || !snappedPosition) {
    return null
  }

  const factionColors = FACTION_COLORS[faction]

  const baseRadius = baseType === 'square' ? 12 : baseType === 'corner' ? 10 : 8
  const tierMultiplier = tier === 3 ? 1.3 : tier === 2 ? 1.15 : 1
  const radius = baseRadius * tierMultiplier

  return (
    <>
      {/* Preview bunker marker */}
      <Rectangle
        bounds={[[snappedPosition.lat - GRID_CELL_SIZE * 0.4, snappedPosition.lng - GRID_CELL_SIZE * 0.4], [snappedPosition.lat + GRID_CELL_SIZE * 0.4, snappedPosition.lng + GRID_CELL_SIZE * 0.4]]}
        pathOptions={{
          fillColor: factionColors.primary,
          fillOpacity: 0.5,
          color: factionColors.border,
          weight: 2,
          dashArray: '5,5',
          className: 'bunker-preview'
        }}
      />

      {/* Range preview for artillery and AT garrisons */}
      {(garrison === 'artillery' || garrison === 'at') && (
        <Circle
          center={[snappedPosition.lat, snappedPosition.lng]}
          radius={garrison === 'artillery' ? 50 : 30}
          pathOptions={{
            color: factionColors.primary,
            fillColor: factionColors.primary,
            fillOpacity: 0.05,
            weight: 1,
            dashArray: '10,10'
          }}
        />
      )}

      {/* Rotation indicator */}
      {baseType && rotation !== 0 && (
        <Rectangle
          bounds={[
            [
              snappedPosition.lat + Math.sin((rotation * Math.PI) / 180) * 0.3 - GRID_CELL_SIZE * 0.1,
              snappedPosition.lng + Math.cos((rotation * Math.PI) / 180) * 0.3 - GRID_CELL_SIZE * 0.1
            ],
            [
              snappedPosition.lat + Math.sin((rotation * Math.PI) / 180) * 0.3 + GRID_CELL_SIZE * 0.1,
              snappedPosition.lng + Math.cos((rotation * Math.PI) / 180) * 0.3 + GRID_CELL_SIZE * 0.1
            ]
          ]}
          pathOptions={{
            fillColor: '#FBBF24',
            fillOpacity: 0.8,
            color: '#F59E0B',
            weight: 1
          }}
        />
      )}
    </>
  )
}

export default BunkerPreviewLayer