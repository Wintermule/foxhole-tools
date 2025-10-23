import { regionLocalToWorldCoords, REGION_GRID } from '../foxholeCoordinates'

describe('foxholeCoordinates', () => {
  describe('regionLocalToWorldCoords', () => {
    test('should convert center of DeadLandsHex to world coordinates', () => {
      // DeadLandsHex is at grid position (7, 0) based on API
      // Center of any region (0.5, 0.5) should map to center of that 32x32 tile
      const [lat, lng] = regionLocalToWorldCoords('DeadLandsHex', 0.5, 0.5)

      // DeadLandsHex at grid (7,0) means:
      // worldLat = -(0 * 32 + 0.5 * 32) = -16
      // worldLng = 7 * 32 + 0.5 * 32 = 240
      expect(lat).toBe(-16)
      expect(lng).toBe(240)
    })

    test('should convert top-left corner of TheFingersHex', () => {
      // TheFingersHex is at grid position (0, 0) based on API data
      // Top-left corner (0.0, 0.0) should map to world origin of that tile
      const [lat, lng] = regionLocalToWorldCoords('TheFingersHex', 0.0, 0.0)

      // TheFingersHex at (0,0) means worldLat = -(0*32 + 0*32) = -0, worldLng = 0
      expect(lat).toBeCloseTo(0, 10) // Use toBeCloseTo to handle -0 vs 0
      expect(lng).toBe(0)
    })

    test('should convert bottom-right corner of region correctly', () => {
      // Bottom-right (1.0, 1.0) should be at edge of 32x32 tile
      const [lat, lng] = regionLocalToWorldCoords('TheFingersHex', 1.0, 1.0)

      expect(lat).toBe(-32) // Y inverted in Leaflet
      expect(lng).toBe(32)
    })

    test('should handle region at different grid position', () => {
      // TempestIslandHex is at grid (1, 0) based on API
      const [lat, lng] = regionLocalToWorldCoords('TempestIslandHex', 0.0, 0.0)

      // Grid position (1, 0) means offset by 32 in lng
      expect(lat).toBeCloseTo(0, 10) // Use toBeCloseTo to handle -0
      expect(lng).toBe(32)
    })

    test('should throw error for unknown region', () => {
      expect(() => {
        regionLocalToWorldCoords('UnknownRegionHex', 0.5, 0.5)
      }).toThrow('Unknown region')
    })
  })

  describe('REGION_GRID', () => {
    test('should contain TheFingersHex at origin', () => {
      expect(REGION_GRID['TheFingersHex']).toEqual({ x: 0, y: 0 })
    })

    test('should contain all major regions', () => {
      // Based on API data, should have ~43 regions
      const regionCount = Object.keys(REGION_GRID).length
      expect(regionCount).toBeGreaterThan(40)
    })
  })
})
