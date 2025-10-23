'use client'

import React, { useMemo } from 'react'
import dynamic from 'next/dynamic'
import type { BunkerComplex, BunkerPiece, BunkerPattern } from '@/types/bunker-complex'
import { BUNKER_CONSTANTS } from '@/types/bunker-complex'
import { gridToWorld, GRID_CELL_SIZE } from '@/lib/bunker-grid'

const Circle = dynamic(() => import('react-leaflet').then(mod => mod.Circle), { ssr: false })
const Rectangle = dynamic(() => import('react-leaflet').then(mod => mod.Rectangle), { ssr: false })
const Polyline = dynamic(() => import('react-leaflet').then(mod => mod.Polyline), { ssr: false })
const Popup = dynamic(() => import('react-leaflet').then(mod => mod.Popup), { ssr: false })

interface BunkerComplexLayerProps {
  complexes: BunkerComplex[]
  onComplexClick?: (complexId: string) => void
  onPatternClick?: (complexId: string, patternId: string) => void
  onPieceClick?: (complexId: string, patternId: string, pieceId: string) => void
  onComplexDelete?: (complexId: string) => void
  visible?: boolean
  showBBRadius?: boolean
  showMTRadius?: boolean
  showTrenches?: boolean
}

const FACTION_COLORS = {
  enemy: {
    primary: '#EF4444',
    secondary: '#DC2626',
    border: '#B91C1C',
    bb: '#F59E0B',
    mt: '#8B5CF6'
  },
  friendly: {
    primary: '#3B82F6',
    secondary: '#2563EB',
    border: '#1D4ED8',
    bb: '#10B981',
    mt: '#06B6D4'
  }
}

const PIECE_ICONS = {
  square: '⬜',
  corner: '🔺',
  bunker_core: '🏭',
  maintenance_tunnel: '🔧'
}

const GARRISON_ICONS = {
  rifle: '🔫',
  mg: '🔫',
  at: '🎯',
  artillery: '💣',
  observation: '👁️'
}

export const BunkerComplexLayer: React.FC<BunkerComplexLayerProps> = ({
  complexes,
  onComplexClick,
  onPatternClick,
  onPieceClick,
  onComplexDelete,
  visible = true,
  showBBRadius = true,
  showMTRadius = true,
  showTrenches = true
}) => {
  const renderData = useMemo(() => {
    if (!visible) return { pieces: [], radii: [], trenches: [], connections: [] }

    const pieces: Array<{
      complex: BunkerComplex
      pattern: BunkerPattern
      piece: BunkerPiece
      factionColors: typeof FACTION_COLORS.enemy
    }> = []

    const radii: Array<{
      lat: number
      lng: number
      radius: number
      type: 'bb_ai' | 'bb_decay' | 'mt_decay'
      color: string
    }> = []

    const trenches: Array<{
      coordinates: Array<{ lat: number, lng: number }>
      color: string
    }> = []

    const connections: Array<{
      coordinates: Array<{ lat: number, lng: number }>
      color: string
      isTechConnection: boolean
    }> = []

    complexes.forEach(complex => {
      const factionColors = FACTION_COLORS[complex.faction]

      complex.patterns.forEach(pattern => {
        pattern.pieces.forEach(piece => {
          pieces.push({ complex, pattern, piece, factionColors })

          if (piece.isBunkerBase && showBBRadius) {
            const bbFunc = complex.bunkerBaseFunctions[piece.id]
            if (bbFunc) {
              radii.push({
                lat: pattern.centerPosition.lat,
                lng: pattern.centerPosition.lng,
                radius: bbFunc.aiRadius / 1000,
                type: 'bb_ai',
                color: factionColors.bb
              })
              radii.push({
                lat: pattern.centerPosition.lat,
                lng: pattern.centerPosition.lng,
                radius: bbFunc.decayRadius / 1000,
                type: 'bb_decay',
                color: factionColors.bb
              })
            }
          }

          if (piece.isMaintenanceTunnel && showMTRadius) {
            const mtFunc = complex.maintenanceTunnelFunctions[piece.id]
            if (mtFunc) {
              radii.push({
                lat: pattern.centerPosition.lat,
                lng: pattern.centerPosition.lng,
                radius: mtFunc.decayRadius / 1000,
                type: 'mt_decay',
                color: factionColors.mt
              })
            }
          }
        })

        pattern.pieces.forEach((piece, pieceIdx) => {
          piece.connectedPieceIds.forEach(connectedId => {
            const connectedPiece = pattern.pieces.find(p => p.id === connectedId)
            if (connectedPiece && pieceIdx < pattern.pieces.findIndex(p => p.id === connectedId)) {
              const pos1 = gridToWorld(piece.gridPosition, pattern.centerPosition, pattern.rotation)
              const pos2 = gridToWorld(connectedPiece.gridPosition, pattern.centerPosition, pattern.rotation)

              const isTechConnection = piece.isBunkerBase || connectedPiece.isBunkerBase

              connections.push({
                coordinates: [pos1, pos2],
                color: isTechConnection ? factionColors.bb : factionColors.secondary,
                isTechConnection
              })
            }
          })
        })
      })

      if (showTrenches) {
        complex.trenches.forEach(trench => {
          trenches.push({
            coordinates: trench.pathCoordinates,
            color: factionColors.secondary
          })
        })
      }
    })

    return { pieces, radii, trenches, connections }
  }, [complexes, visible, showBBRadius, showMTRadius, showTrenches])

  if (!visible) return null

  return (
    <>
      {renderData.radii.map((radius, idx) => (
        <Circle
          key={`radius-${idx}`}
          center={[radius.lat, radius.lng]}
          radius={radius.radius}
          pathOptions={{
            color: radius.color,
            fillColor: radius.color,
            fillOpacity: radius.type === 'bb_ai' ? 0.05 : 0.08,
            weight: radius.type === 'bb_ai' ? 2 : 1,
            dashArray: radius.type === 'bb_ai' ? '5,5' : '10,5'
          }}
        />
      ))}

      {renderData.connections.map((connection, idx) => (
        <Polyline
          key={`connection-${idx}`}
          positions={connection.coordinates.map(c => [c.lat, c.lng])}
          pathOptions={{
            color: connection.color,
            weight: connection.isTechConnection ? 4 : 2,
            opacity: connection.isTechConnection ? 0.9 : 0.6,
            dashArray: connection.isTechConnection ? '8,4' : undefined
          }}
        />
      ))}

      {renderData.trenches.map((trench, idx) => (
        <Polyline
          key={`trench-${idx}`}
          positions={trench.coordinates.map(c => [c.lat, c.lng])}
          pathOptions={{
            color: trench.color,
            weight: 3,
            opacity: 0.7
          }}
        />
      ))}

      {renderData.pieces.map(({ complex, pattern, piece, factionColors }, idx) => {
        const healthPercent = (piece.health / piece.maxHealth) * 100

        const icon = piece.garrison
          ? GARRISON_ICONS[piece.garrison]
          : PIECE_ICONS[piece.type]

        const worldPos = gridToWorld(piece.gridPosition, pattern.centerPosition, pattern.rotation)
        const halfSize = GRID_CELL_SIZE * 0.4
        const bounds: [[number, number], [number, number]] = [
          [worldPos.lat - halfSize, worldPos.lng - halfSize],
          [worldPos.lat + halfSize, worldPos.lng + halfSize]
        ]

        return (
          <Rectangle
            key={`piece-${idx}`}
            bounds={bounds}
            pathOptions={{
              fillColor: piece.isBunkerBase ? factionColors.bb : factionColors.primary,
              fillOpacity: 0.8,
              color: piece.isBunkerBase ? '#FBBF24' : factionColors.border,
              weight: piece.isBunkerBase ? 4 : 3,
              className: 'bunker-piece-marker'
            }}
            eventHandlers={{
              click: () => onPieceClick?.(complex.id, pattern.id, piece.id)
            }}
          >
            <Popup>
              <div className="min-w-[280px] p-2">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{icon}</span>
                    <div>
                      <div className="font-bold text-gray-900">
                        {piece.type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </div>
                      <div className="text-sm text-gray-600">
                        {complex.faction === 'enemy' ? 'Enemy' : 'Friendly'} • Tier {piece.tier}
                      </div>
                    </div>
                  </div>
                  <div className={`px-2 py-1 rounded text-xs font-medium ${
                    complex.faction === 'enemy'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {complex.faction.toUpperCase()}
                  </div>
                </div>

                {piece.garrison && (
                  <div className="mb-2 text-sm">
                    <span className="text-gray-600">Garrison:</span>{' '}
                    <span className="font-medium capitalize">{piece.garrison}</span>
                  </div>
                )}

                <div className="mb-3">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium text-gray-700">Health</span>
                    <span className="text-sm text-gray-600">
                      {piece.health.toLocaleString()} / {piece.maxHealth.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        healthPercent > 66 ? 'bg-green-500' :
                        healthPercent > 33 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${healthPercent}%` }}
                    />
                  </div>
                </div>

                {piece.isBunkerBase && (
                  <div className="mb-2 p-2 bg-yellow-50 border border-yellow-200 rounded text-xs">
                    <div className="font-medium text-yellow-900 mb-1">🏭 Bunker Base</div>
                    <div className="text-yellow-800">
                      • AI Radius: {BUNKER_CONSTANTS.BUNKER_BASE.AI_RADIUS}m<br/>
                      • Decay Prevention: {BUNKER_CONSTANTS.BUNKER_BASE.DECAY_RADIUS}m<br/>
                      • Tech Sharing: {complex.bunkerBaseFunctions[piece.id]?.techSharing.pieceCount || 0}/{BUNKER_CONSTANTS.BUNKER_BASE.MAX_TECH_PIECES} pieces
                    </div>
                  </div>
                )}

                {piece.isMaintenanceTunnel && (
                  <div className="mb-2 p-2 bg-purple-50 border border-purple-200 rounded text-xs">
                    <div className="font-medium text-purple-900 mb-1">🔧 Maintenance Tunnel</div>
                    <div className="text-purple-800">
                      • Decay Prevention: {complex.maintenanceTunnelFunctions[piece.id]?.decayRadius || 100}m<br/>
                      • No AI
                    </div>
                  </div>
                )}

                <div className="text-xs text-gray-500 border-t pt-2 mb-3">
                  <div>Complex: {complex.name}</div>
                  <div>Pattern: {pattern.name}</div>
                  <div>Rotation: {piece.rotation}°</div>
                  <div>Grid: ({piece.gridPosition.x}, {piece.gridPosition.y})</div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      onComplexClick?.(complex.id)
                    }}
                    className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-3 py-1 rounded text-sm transition-colors"
                  >
                    View Complex
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      onComplexDelete?.(complex.id)
                    }}
                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </Popup>
          </Rectangle>
        )
      })}
    </>
  )
}

export default BunkerComplexLayer
