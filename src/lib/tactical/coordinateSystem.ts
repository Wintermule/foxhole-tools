const FOXHOLE_MAP_SIZE = 1024

export interface FoxholeCoordinate {
  x: number
  y: number
  regionId: string
}

export interface LeafletCoordinate {
  lat: number
  lng: number
}

export interface DrawingGeometry {
  type: 'Point' | 'LineString' | 'Polygon' | 'Circle'
  coordinates: number[][]
  regionId: string
  touchedRegions: string[]
  properties?: Record<string, any>
}

export const coordinateSystem = {
  foxholeToLeaflet(x: number, y: number, mapSize: number = FOXHOLE_MAP_SIZE): LeafletCoordinate {
    const lat = 90 - (y / mapSize) * 180
    const lng = (x / mapSize) * 360 - 180
    return { lat, lng }
  },

  leafletToFoxhole(lat: number, lng: number, mapSize: number = FOXHOLE_MAP_SIZE): { x: number; y: number } {
    const y = (90 - lat) / 180 * mapSize
    const x = (lng + 180) / 360 * mapSize
    return { x, y }
  },

  pointToFoxholeCoord(lat: number, lng: number, regionId: string): FoxholeCoordinate {
    const { x, y } = this.leafletToFoxhole(lat, lng)
    return { x, y, regionId }
  },

  foxholeCoordToLeaflet(coord: FoxholeCoordinate): LeafletCoordinate {
    return this.foxholeToLeaflet(coord.x, coord.y)
  },

  convertGeometryToFoxhole(
    leafletCoords: number[][],
    geometryType: DrawingGeometry['type'],
    regionId: string
  ): DrawingGeometry {
    const foxholeCoords = leafletCoords.map(([lat, lng]) => {
      const { x, y } = this.leafletToFoxhole(lat, lng)
      return [x, y]
    })

    return {
      type: geometryType,
      coordinates: foxholeCoords,
      regionId,
      touchedRegions: [regionId]
    }
  },

  convertGeometryToLeaflet(geometry: DrawingGeometry): number[][] {
    return geometry.coordinates.map(([x, y]) => {
      const { lat, lng } = this.foxholeToLeaflet(x, y)
      return [lat, lng]
    })
  },

  detectTouchedRegions(geometry: DrawingGeometry): string[] {
    return geometry.touchedRegions
  },

  isWithinBounds(x: number, y: number, mapSize: number = FOXHOLE_MAP_SIZE): boolean {
    return x >= 0 && x <= mapSize && y >= 0 && y <= mapSize
  },

  clampToMapBounds(x: number, y: number, mapSize: number = FOXHOLE_MAP_SIZE): { x: number; y: number } {
    return {
      x: Math.max(0, Math.min(mapSize, x)),
      y: Math.max(0, Math.min(mapSize, y))
    }
  }
}

export default coordinateSystem
