'use client'

import React, { useMemo } from 'react'
import dynamic from 'next/dynamic'
import type { BunkerPlacement } from './BunkerToolbar'

// Dynamic imports for Leaflet components
const Circle = dynamic(() => import('react-leaflet').then(mod => mod.Circle), { ssr: false })
const CircleMarker = dynamic(() => import('react-leaflet').then(mod => mod.CircleMarker), { ssr: false })
const Popup = dynamic(() => import('react-leaflet').then(mod => mod.Popup), { ssr: false })

interface BunkerLayerProps {
  bunkers: BunkerPlacement[]
  onBunkerClick?: (bunkerId: string) => void
  onBunkerDelete?: (bunkerId: string) => void
  visible?: boolean
}

const BUNKER_ICONS = {
  bunker: '🏗️',
  pillbox: '🏰',
  artillery_pillbox: '🎯',
  anti_tank_pillbox: '🛡️',
  machine_gun_nest: '🔫',
  observation_post: '👁️',
  bunker_base: '🏭'
}

const FACTION_COLORS = {
  enemy: {
    primary: '#EF4444',
    secondary: '#DC2626',
    border: '#B91C1C'
  },
  friendly: {
    primary: '#3B82F6',
    secondary: '#2563EB',
    border: '#1D4ED8'
  }
}

export const BunkerLayer: React.FC<BunkerLayerProps> = ({
  bunkers,
  onBunkerClick,
  onBunkerDelete,
  visible = true
}) => {
  // Memoize bunker markers for performance
  const bunkerMarkers = useMemo(() => {
    if (!visible) return []

    return bunkers.map(bunker => {
      const factionColors = FACTION_COLORS[bunker.faction]
      const icon = BUNKER_ICONS[bunker.type] || '🏗️'
      const healthPercent = (bunker.health / bunker.maxHealth) * 100

      return {
        ...bunker,
        icon,
        colors: factionColors,
        healthPercent,
        radius: bunker.tier * 3 + 5, // T1=8, T2=11, T3=14
        displayName: `${bunker.faction === 'enemy' ? 'Enemy' : 'Friendly'} ${bunker.type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}`
      }
    })
  }, [bunkers, visible])

  if (!visible || bunkerMarkers.length === 0) {
    return null
  }

  return (
    <>
      {bunkerMarkers.map(bunker => (
        <React.Fragment key={bunker.id}>
          {/* Main bunker marker */}
          <CircleMarker
            center={[bunker.position.lat, bunker.position.lng]}
            radius={bunker.radius}
            pathOptions={{
              fillColor: bunker.colors.primary,
              fillOpacity: 0.8,
              color: bunker.colors.border,
              weight: 3,
              className: 'bunker-marker'
            }}
            eventHandlers={{
              click: () => onBunkerClick?.(bunker.id)
            }}
          >
            <Popup>
              <div className="min-w-[250px] p-2">
                {/* Header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{bunker.icon}</span>
                    <div>
                      <div className="font-bold text-gray-900">{bunker.displayName}</div>
                      <div className="text-sm text-gray-600">Tier {bunker.tier}</div>
                    </div>
                  </div>
                  <div className={`px-2 py-1 rounded text-xs font-medium ${
                    bunker.faction === 'enemy'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {bunker.faction.toUpperCase()}
                  </div>
                </div>

                {/* Health Bar */}
                <div className="mb-3">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium text-gray-700">Health</span>
                    <span className="text-sm text-gray-600">
                      {bunker.health.toLocaleString()} / {bunker.maxHealth.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        bunker.healthPercent > 66 ? 'bg-green-500' :
                        bunker.healthPercent > 33 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${bunker.healthPercent}%` }}
                    />
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                  <div>
                    <span className="text-gray-600">Type:</span>
                    <div className="font-medium">{bunker.type.replace('_', ' ')}</div>
                  </div>
                  <div>
                    <span className="text-gray-600">Variant:</span>
                    <div className="font-medium capitalize">{bunker.variant}</div>
                  </div>
                </div>

                {/* Position */}
                <div className="text-xs text-gray-500 mb-3 border-t pt-2">
                  <div>Position: {bunker.position.lat.toFixed(2)}, {bunker.position.lng.toFixed(2)}</div>
                  <div>Rotation: {bunker.rotation}°</div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      onBunkerClick?.(bunker.id)
                    }}
                    className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-3 py-1 rounded text-sm transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      onBunkerDelete?.(bunker.id)
                    }}
                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </Popup>
          </CircleMarker>

          {/* Range indicator circle for certain bunker types */}
          {(bunker.type === 'artillery_pillbox' || bunker.type === 'anti_tank_pillbox') && (
            <Circle
              center={[bunker.position.lat, bunker.position.lng]}
              radius={bunker.type === 'artillery_pillbox' ? 50 : 30}
              pathOptions={{
                color: bunker.colors.primary,
                fillColor: bunker.colors.primary,
                fillOpacity: 0.1,
                weight: 1,
                dashArray: '5,5'
              }}
            />
          )}
        </React.Fragment>
      ))}
    </>
  )
}

export default BunkerLayer