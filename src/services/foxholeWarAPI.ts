/**
 * Foxhole WarAPI Service - Real-time war data integration
 * Official Foxhole WarAPI: https://github.com/clapfoot/warapi
 * License: CC BY-NC 4.0 (Non-commercial use)
 *
 * This service provides real Foxhole war data for tactical coordination
 */

// Internal API proxy endpoints (resolves CORS issues)
const API_BASE = '/api/foxhole'

// Types for Foxhole WarAPI data structures
export interface FoxholeMap {
  regionId: string
  scorchedVictoryTowns: number
  mapItems: MapItem[]
  mapTextItems: MapTextItem[]
  lastUpdated: number
  version: number
}

export interface MapItem {
  teamId: 'WARDENS' | 'COLONIALS' | 'NONE'
  iconType: number
  x: number
  y: number
  flags: number
}

export interface MapTextItem {
  text: string
  x: number
  y: number
  mapMarkerType: 'Major' | 'Minor'
}

export interface WarData {
  warId: string
  warNumber: number
  winner: string | null
  conquestStartTime: number | null
  conquestEndTime: number | null
  resistanceStartTime: number | null
  requiredVictoryTowns: number
}

export interface RegionInfo {
  regionId: string
  regionName: string
  x: number
  y: number
}

class FoxholeWarAPIService {
  private cache = new Map<string, { data: any; timestamp: number; ttl: number }>()

  // Respect WarAPI caching headers - cache for 5 minutes by default
  private getCached<T>(key: string): T | null {
    const cached = this.cache.get(key)
    if (cached && Date.now() - cached.timestamp < cached.ttl) {
      return cached.data
    }
    this.cache.delete(key)
    return null
  }

  private setCache<T>(key: string, data: T, ttlMs: number = 300000): void {
    this.cache.set(key, { data, timestamp: Date.now(), ttl: ttlMs })
  }

  /**
   * Get current war information
   */
  async getCurrentWar(): Promise<WarData> {
    const cacheKey = 'current-war'
    const cached = this.getCached<WarData>(cacheKey)
    if (cached) return cached

    try {
      const response = await fetch(`${API_BASE}/war`)
      if (!response.ok) throw new Error(`API error: ${response.status}`)

      const warData: WarData = await response.json()
      this.setCache(cacheKey, warData, 300000) // Cache for 5 minutes
      return warData
    } catch (error) {
      console.error('Failed to fetch current war data:', error)
      throw new Error('Unable to connect to Foxhole WarAPI')
    }
  }

  /**
   * Get all available maps/regions
   */
  async getMaps(): Promise<RegionInfo[]> {
    const cacheKey = 'maps'
    const cached = this.getCached<RegionInfo[]>(cacheKey)
    if (cached) return cached

    try {
      const response = await fetch(`${API_BASE}/maps`)
      if (!response.ok) throw new Error(`API error: ${response.status}`)

      const maps: RegionInfo[] = await response.json()
      this.setCache(cacheKey, maps, 600000) // Cache for 10 minutes
      return maps
    } catch (error) {
      console.error('Failed to fetch maps data:', error)
      throw new Error('Unable to fetch Foxhole maps')
    }
  }

  /**
   * Get detailed map data for a specific region
   */
  async getMapData(regionId: string): Promise<FoxholeMap> {
    const cacheKey = `map-${regionId}`
    const cached = this.getCached<FoxholeMap>(cacheKey)
    if (cached) return cached

    try {
      const response = await fetch(`${API_BASE}/maps/${regionId}`)
      if (!response.ok) throw new Error(`API error: ${response.status}`)

      const mapData: FoxholeMap = await response.json()
      this.setCache(cacheKey, mapData, 120000) // Cache for 2 minutes (more frequent updates for tactical data)
      return mapData
    } catch (error) {
      console.error(`Failed to fetch map data for ${regionId}:`, error)
      throw new Error(`Unable to fetch map data for ${regionId}`)
    }
  }

  /**
   * Get dynamic war report (real-time casualty data)
   */
  async getWarReport(): Promise<any> {
    const cacheKey = 'war-report'
    const cached = this.getCached<any>(cacheKey)
    if (cached) return cached

    try {
      const response = await fetch(`${API_BASE}/war-report`)
      if (!response.ok) throw new Error(`API error: ${response.status}`)

      const warReport = await response.json()
      this.setCache(cacheKey, warReport, 60000) // Cache for 1 minute (frequent updates)
      return warReport
    } catch (error) {
      console.error('Failed to fetch war report:', error)
      throw new Error('Unable to fetch war report')
    }
  }

  /**
   * Convert Foxhole map coordinates to Leaflet CRS.Simple coordinates
   * Foxhole WarAPI returns normalized coordinates (0.0-1.0)
   * Leaflet CRS.Simple bounds: [-256, 0] to [0, 256]
   * Based on foxhole-router implementation
   */
  foxholeToLeaflet(x: number, y: number, mapSize: number = 1024): [number, number] {
    // WarAPI coordinates are normalized (0.0 to 1.0)
    // CRS.Simple uses bounds of [-256, 0] to [0, 256]
    // Multiply by 256 to scale to map size
    const lat = 0 - (y * 256)
    const lng = x * 256
    return [lat, lng]
  }

  /**
   * Get faction color for UI display
   */
  getFactionColor(teamId: 'WARDENS' | 'COLONIALS' | 'NONE'): string {
    switch (teamId) {
      case 'WARDENS': return '#4F46E5' // Blue
      case 'COLONIALS': return '#059669' // Green
      case 'NONE': return '#6B7280' // Gray
      default: return '#6B7280'
    }
  }

  /**
   * Get faction name for display
   */
  getFactionName(teamId: 'WARDENS' | 'COLONIALS' | 'NONE'): string {
    switch (teamId) {
      case 'WARDENS': return 'Warden'
      case 'COLONIALS': return 'Colonial'
      case 'NONE': return 'Neutral'
      default: return 'Unknown'
    }
  }

  /**
   * Get icon type description for map markers
   */
  getIconDescription(iconType: number): string {
    // Foxhole icon type mappings (partial list - these are common ones)
    const iconTypes: Record<number, string> = {
      5: 'Town Hall',
      6: 'Keep',
      7: 'Observatory',
      8: 'Fort',
      9: 'Bunker Base',
      10: 'Watch Tower',
      11: 'Travel Route',
      12: 'Bridge',
      13: 'Large Ship',
      14: 'Barge',
      15: 'Salvage Field',
      16: 'Component Field',
      17: 'Fuel Field',
      18: 'Sulfur Field',
      19: 'World Map Tent',
      20: 'Travel Route (Destroyed)',
      21: 'Bridge (Destroyed)',
      22: 'Facility',
      23: 'Mass Production Factory',
      24: 'Seaport',
      25: 'Coastal Gun',
      26: 'Soul Factory',
      27: 'Town Base',
      28: 'Hospital',
      29: 'Vehicle Factory',
      30: 'Armory',
      31: 'Supply Station',
      32: 'Workshop',
      33: 'Manufacturing Plant',
      34: 'Refinery',
      35: 'Shipyard',
      36: 'Tech Center',
      37: 'Salvage Mine',
      38: 'Construction Yard',
      39: 'Component Mine',
      40: 'Oil Well'
    }

    return iconTypes[iconType] || `Structure (${iconType})`
  }

  /**
   * Check if a structure is strategically important
   */
  isStrategicStructure(iconType: number): boolean {
    // Show all structures except temporary/minor ones
    const ignoredTypes = [11, 19, 20, 21]  // Travel routes, tents, destroyed structures
    return !ignoredTypes.includes(iconType)
  }
}

// Export singleton instance
export const foxholeWarAPI = new FoxholeWarAPIService()
export default foxholeWarAPI