'use client'

import { useState, useEffect, useMemo } from 'react'
import type { BuildingCatalog, BuildingMetadata } from '@/lib/bunker-builder/building-catalog'
import { loadBuildingCatalog, BUILDING_CATEGORIES, getBuildingTexturePath } from '@/lib/bunker-builder/building-catalog'

interface BuildingPaletteProps {
  onSelectBuilding: (buildingName: string) => void
  selectedBuilding: string | null
}

export function BuildingPalette({ onSelectBuilding, selectedBuilding }: BuildingPaletteProps) {
  const [catalog, setCatalog] = useState<BuildingCatalog | null>(null)
  const [activeCategory, setActiveCategory] = useState<string>('defenses')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    loadBuildingCatalog().then(setCatalog)
  }, [])

  const filteredBuildings = useMemo(() => {
    if (!catalog) return []

    const buildings = Object.entries(catalog)
      .filter(([_, metadata]) => {
        if (metadata.skip) return false
        if (metadata.category !== activeCategory) return false
        if (metadata.type === 'damage_state' || metadata.type === 'construction') return false

        if (activeCategory === 'defenses') {
          return metadata.type === 'standalone' || metadata.type === 'foundation'
        }
        if (activeCategory === 'production') {
          return metadata.type === 'foundation'
        }
        if (activeCategory === 'walls') {
          return metadata.type === 'standalone'
        }

        return metadata.type === 'standalone' || metadata.type === 'foundation'
      })
      .map(([name, metadata]) => ({ name, ...metadata }))

    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      return buildings.filter(b =>
        b.displayName.toLowerCase().includes(query) ||
        b.name.toLowerCase().includes(query)
      )
    }

    return buildings
  }, [catalog, activeCategory, searchQuery])

  if (!catalog) {
    return (
      <div className="bg-gray-900 rounded-lg p-4 border border-gray-700">
        <div className="text-center text-gray-400">Loading buildings...</div>
      </div>
    )
  }

  return (
    <div className="bg-gray-900 rounded-lg p-4 border border-gray-700 flex flex-col h-full">
      <h2 className="text-lg font-semibold mb-3">Building Palette</h2>

      <div className="mb-3">
        <input
          type="text"
          placeholder="Search buildings..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-sm focus:outline-none focus:border-blue-500"
        />
      </div>

      <div className="flex gap-1 mb-3 flex-wrap">
        {BUILDING_CATEGORIES.map(category => (
          <button
            key={category.id}
            onClick={() => setActiveCategory(category.id)}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${
              activeCategory === category.id
                ? 'bg-blue-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            {category.icon} {category.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto space-y-1 pr-1">
        {filteredBuildings.length === 0 ? (
          <div className="text-sm text-gray-500 text-center py-8">
            {searchQuery ? 'No buildings match your search' : 'No buildings in this category'}
          </div>
        ) : (
          filteredBuildings.map(building => (
            <BuildingCard
              key={building.name}
              name={building.name}
              metadata={building}
              isSelected={selectedBuilding === building.name}
              onClick={() => onSelectBuilding(building.name)}
            />
          ))
        )}
      </div>

      <div className="mt-3 pt-3 border-t border-gray-700 text-xs text-gray-500">
        {filteredBuildings.length} buildings
      </div>
    </div>
  )
}

interface BuildingCardProps {
  name: string
  metadata: BuildingMetadata & { name: string }
  isSelected: boolean
  onClick: () => void
}

function BuildingCard({ name, metadata, isSelected, onClick }: BuildingCardProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2 p-2 rounded text-left transition-colors ${
        isSelected
          ? 'bg-blue-600 text-white'
          : 'bg-gray-800 hover:bg-gray-700 text-gray-300'
      }`}
    >
      <div className="w-12 h-12 bg-gray-950 rounded flex items-center justify-center flex-shrink-0 overflow-hidden">
        <img
          src={getBuildingTexturePath(name, '256')}
          alt={metadata.displayName}
          className="w-full h-full object-contain"
          loading="lazy"
        />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium truncate">{metadata.displayName}</div>
        <div className="text-xs opacity-75 truncate">{metadata.type}</div>
      </div>
    </button>
  )
}
