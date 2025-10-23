import { calculateHexVertices, getAllRegionHexagons } from '../foxholeHexagons'

describe('foxholeHexagons', () => {
  describe('calculateHexVertices', () => {
    test('should return 6 vertices for a hexagon', () => {
      const vertices = calculateHexVertices('DeadLandsHex')

      expect(vertices).toHaveLength(6)
    })

    test('should return vertices as [lat, lng] tuples', () => {
      const vertices = calculateHexVertices('TheFingersHex')

      for (const vertex of vertices) {
        expect(Array.isArray(vertex)).toBe(true)
        expect(vertex).toHaveLength(2)
        expect(typeof vertex[0]).toBe('number')
        expect(typeof vertex[1]).toBe('number')
      }
    })

    test('should position hexagon at correct world coordinates', () => {
      // TheFingersHex is at grid (0,0)
      const vertices = calculateHexVertices('TheFingersHex')

      // Calculate center point (average of all vertices)
      const centerLat = vertices.reduce((sum, v) => sum + v[0], 0) / 6
      const centerLng = vertices.reduce((sum, v) => sum + v[1], 0) / 6

      // Center should be around (0-16, 16) for region at (0,0) with REGION_SIZE=32
      expect(centerLat).toBeCloseTo(-16, 0)
      expect(centerLng).toBeCloseTo(16, 0)
    })

    test('should create hexagon with appropriate size', () => {
      const vertices = calculateHexVertices('DeadLandsHex')

      // Calculate bounding box
      const lats = vertices.map(v => v[0])
      const lngs = vertices.map(v => v[1])

      const latSpan = Math.max(...lats) - Math.min(...lats)
      const lngSpan = Math.max(...lngs) - Math.min(...lngs)

      // Hexagon should span approximately 29 units (0.9 * 32 with padding)
      expect(latSpan).toBeGreaterThan(24)
      expect(latSpan).toBeLessThan(38)
      expect(lngSpan).toBeGreaterThan(24)
      expect(lngSpan).toBeLessThan(38)
    })

    test('should handle different grid positions', () => {
      const hex1 = calculateHexVertices('TheFingersHex')    // Grid (0,0)
      const hex2 = calculateHexVertices('TempestIslandHex') // Grid (1,0)

      // Calculate centers
      const center1Lng = hex1.reduce((sum, v) => sum + v[1], 0) / 6
      const center2Lng = hex2.reduce((sum, v) => sum + v[1], 0) / 6

      // TempestIslandHex should be ~32 units to the right
      expect(center2Lng - center1Lng).toBeCloseTo(32, 0)
    })

    test('should throw error for unknown region', () => {
      expect(() => {
        calculateHexVertices('UnknownRegionHex')
      }).toThrow('Unknown region')
    })
  })

  describe('getAllRegionHexagons', () => {
    test('should return hexagons for all regions', () => {
      const hexagons = getAllRegionHexagons()

      expect(Object.keys(hexagons).length).toBeGreaterThan(40)
    })

    test('should have vertices for each region', () => {
      const hexagons = getAllRegionHexagons()

      for (const [regionId, vertices] of Object.entries(hexagons)) {
        expect(vertices).toHaveLength(6)
        expect(regionId).toBeTruthy()
      }
    })
  })
})
