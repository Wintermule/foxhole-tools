export interface BuildingMetadata {
  filename: string
  displayName: string
  type: 'foundation' | 'upgrade' | 'standalone' | 'component' | 'interior' | 'damage_state' | 'construction'
  category: 'production' | 'defenses' | 'logistics' | 'walls' | 'infrastructure' | 'facility_props' | 'fort_interior' | 'utility' | 'other' | 'decorative'
  layer?: number
  upgradeOf?: string
  isDefault?: boolean
  upgradeType?: string
  replaces?: string[]
  skip?: boolean
  dimensions?: {
    width: number
    height: number
  }
}

export type BuildingCatalog = Record<string, BuildingMetadata>

let cachedCatalog: BuildingCatalog | null = null

export async function loadBuildingCatalog(): Promise<BuildingCatalog> {
  if (cachedCatalog) return cachedCatalog

  const response = await fetch('/assets/buildings/metadata.json')
  const catalog: BuildingCatalog = await response.json()

  cachedCatalog = catalog
  return catalog
}

export function getBuildingsByCategory(catalog: BuildingCatalog, category: string): BuildingMetadata[] {
  return Object.entries(catalog)
    .filter(([_, metadata]) => metadata.category === category && !metadata.skip)
    .map(([name, metadata]) => ({ ...metadata, name } as BuildingMetadata & { name: string }))
}

export function getBuildingTexturePath(buildingName: string, resolution: '256' | '512' | '1024' | '2048' | '4096' = '1024'): string {
  if (resolution === '4096') {
    return `/assets/buildings/buildings_rendered/${buildingName}.png`
  }
  return `/assets/buildings/${resolution}/${buildingName}.png`
}

export function getFoundationUpgrades(catalog: BuildingCatalog, foundationName: string): BuildingMetadata[] {
  return Object.entries(catalog)
    .filter(([_, metadata]) =>
      metadata.type === 'upgrade' &&
      metadata.upgradeOf === foundationName &&
      !metadata.skip
    )
    .map(([name, metadata]) => ({ ...metadata, name } as BuildingMetadata & { name: string }))
}

export function getDefenseBuildings(catalog: BuildingCatalog): BuildingMetadata[] {
  return getBuildingsByCategory(catalog, 'defenses')
    .filter(b => b.type === 'standalone' || b.type === 'foundation')
}

export function getProductionBuildings(catalog: BuildingCatalog): BuildingMetadata[] {
  return getBuildingsByCategory(catalog, 'production')
    .filter(b => b.type === 'foundation')
}

export function getWalls(catalog: BuildingCatalog): BuildingMetadata[] {
  return getBuildingsByCategory(catalog, 'walls')
    .filter(b => b.type === 'standalone')
}

export const BUILDING_CATEGORIES = [
  { id: 'defenses', label: 'Defenses', icon: '🛡️' },
  { id: 'production', label: 'Production', icon: '🏭' },
  { id: 'logistics', label: 'Logistics', icon: '📦' },
  { id: 'walls', label: 'Walls', icon: '🧱' },
  { id: 'infrastructure', label: 'Infrastructure', icon: '🌉' },
] as const
