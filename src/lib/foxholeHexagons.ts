/**
 * Foxhole Hexagon Geometry - Pointy-Top Hexagonal Grid
 *
 * Implements the correct hexagonal positioning used by LogiWaze and Kastow tiles.
 * Based on NoUDerp/LogiWaze coordinate system.
 *
 * Mathematical Model:
 * - Map bounds: [-256, 0] to [0, 256] in Leaflet CRS.Simple (256×256 square)
 * - Origin: (128, -128) - center of the Foxhole world (DeadLandsHex at [-128, 128])
 * - Pointy-top hexagons (vertical orientation, points at top/bottom)
 * - Hexagonal offset grid with staggered positioning
 * - regionWidth = 256 / 7 ≈ 36.571 units
 * - regionHeight = regionWidth * √3 / 2 ≈ 31.674 units
 */

export type HexVertex = [number, number] // [lat, lng]

const MAP_BOUNDS = {
  min: [-256, 0],
  max: [0, 256],
}

const MAP_WIDTH = MAP_BOUNDS.max[1] - MAP_BOUNDS.min[1] // 256
const MAP_ORIGIN = { x: 128, y: -128 }
const REGION_WIDTH = MAP_WIDTH / 7 // ≈ 36.571
const REGION_HEIGHT = (REGION_WIDTH * Math.sqrt(3)) / 2 // ≈ 31.674

/**
 * Foxhole region centers using hexagonal offset coordinates
 * Source: NoUDerp/LogiWaze Regions.ts
 *
 * Positioning pattern:
 * - Horizontal: ±0.75, ±1.5, ±2.25, ±3 × regionWidth
 * - Vertical: ±0.5, ±1, ±1.5, ±2, ±2.5, ±3 × regionHeight
 */
export const HEXAGON_REGION_CENTERS: Record<string, [number, number]> = {
  'DeadLandsHex': [MAP_ORIGIN.y, MAP_ORIGIN.x],
  'CallahansPassageHex': [MAP_ORIGIN.y + REGION_HEIGHT, MAP_ORIGIN.x],
  'MarbanHollow': [MAP_ORIGIN.y + 0.5 * REGION_HEIGHT, MAP_ORIGIN.x + 0.75 * REGION_WIDTH],
  'UmbralWildwoodHex': [MAP_ORIGIN.y - REGION_HEIGHT, MAP_ORIGIN.x],
  'HeartlandsHex': [MAP_ORIGIN.y - 1.5 * REGION_HEIGHT, MAP_ORIGIN.x - 0.75 * REGION_WIDTH],
  'LochMorHex': [MAP_ORIGIN.y - 0.5 * REGION_HEIGHT, MAP_ORIGIN.x - 0.75 * REGION_WIDTH],
  'LinnMercyHex': [MAP_ORIGIN.y + 0.5 * REGION_HEIGHT, MAP_ORIGIN.x - 0.75 * REGION_WIDTH],
  'ReachingTrailHex': [MAP_ORIGIN.y + 2 * REGION_HEIGHT, MAP_ORIGIN.x],
  'StonecradleHex': [MAP_ORIGIN.y + REGION_HEIGHT, MAP_ORIGIN.x - 1.5 * REGION_WIDTH],
  'FarranacCoastHex': [MAP_ORIGIN.y + 0.5 * REGION_HEIGHT, MAP_ORIGIN.x - 2.25 * REGION_WIDTH],
  'WestgateHex': [MAP_ORIGIN.y - 0.5 * REGION_HEIGHT, MAP_ORIGIN.x - 2.25 * REGION_WIDTH],
  'FishermansRowHex': [MAP_ORIGIN.y, MAP_ORIGIN.x - 3 * REGION_WIDTH],
  'OarbreakerHex': [MAP_ORIGIN.y + REGION_HEIGHT, MAP_ORIGIN.x - 3 * REGION_WIDTH],
  'GreatMarchHex': [MAP_ORIGIN.y - 2 * REGION_HEIGHT, MAP_ORIGIN.x],
  'TempestIslandHex': [MAP_ORIGIN.y, MAP_ORIGIN.x + 3 * REGION_WIDTH],
  'GodcroftsHex': [MAP_ORIGIN.y + REGION_HEIGHT, MAP_ORIGIN.x + 3 * REGION_WIDTH],
  'EndlessShoreHex': [MAP_ORIGIN.y - 0.5 * REGION_HEIGHT, MAP_ORIGIN.x + 2.25 * REGION_WIDTH],
  'AllodsBightHex': [MAP_ORIGIN.y - REGION_HEIGHT, MAP_ORIGIN.x + 1.5 * REGION_WIDTH],
  'WeatheredExpanseHex': [MAP_ORIGIN.y + REGION_HEIGHT, MAP_ORIGIN.x + 1.5 * REGION_WIDTH],
  'DrownedValeHex': [MAP_ORIGIN.y - 0.5 * REGION_HEIGHT, MAP_ORIGIN.x + 0.75 * REGION_WIDTH],
  'ShackledChasmHex': [MAP_ORIGIN.y - 1.5 * REGION_HEIGHT, MAP_ORIGIN.x + 0.75 * REGION_WIDTH],
  'ViperPitHex': [MAP_ORIGIN.y + 1.5 * REGION_HEIGHT, MAP_ORIGIN.x + 0.75 * REGION_WIDTH],
  'NevishLineHex': [MAP_ORIGIN.y + 1.5 * REGION_HEIGHT, MAP_ORIGIN.x - 2.25 * REGION_WIDTH],
  'AcrithiaHex': [MAP_ORIGIN.y - 2.5 * REGION_HEIGHT, MAP_ORIGIN.x + 0.75 * REGION_WIDTH],
  'RedRiverHex': [MAP_ORIGIN.y - 2.5 * REGION_HEIGHT, MAP_ORIGIN.x - 0.75 * REGION_WIDTH],
  'CallumsCapeHex': [MAP_ORIGIN.y + 2 * REGION_HEIGHT, MAP_ORIGIN.x - 1.5 * REGION_WIDTH],
  'SpeakingWoodsHex': [MAP_ORIGIN.y + 2.5 * REGION_HEIGHT, MAP_ORIGIN.x - 0.75 * REGION_WIDTH],
  'BasinSionnachHex': [MAP_ORIGIN.y + 3 * REGION_HEIGHT, MAP_ORIGIN.x],
  'HowlCountyHex': [MAP_ORIGIN.y + 2.5 * REGION_HEIGHT, MAP_ORIGIN.x + 0.75 * REGION_WIDTH],
  'ClansheadValleyHex': [MAP_ORIGIN.y + 2 * REGION_HEIGHT, MAP_ORIGIN.x + 1.5 * REGION_WIDTH],
  'MorgensCrossingHex': [MAP_ORIGIN.y + 1.5 * REGION_HEIGHT, MAP_ORIGIN.x + 2.25 * REGION_WIDTH],
  'TheFingersHex': [MAP_ORIGIN.y - REGION_HEIGHT, MAP_ORIGIN.x + 3 * REGION_WIDTH],
  'TerminusHex': [MAP_ORIGIN.y - 2 * REGION_HEIGHT, MAP_ORIGIN.x + 1.5 * REGION_WIDTH],
  'KalokaiHex': [MAP_ORIGIN.y - 3 * REGION_HEIGHT, MAP_ORIGIN.x],
  'AshFieldsHex': [MAP_ORIGIN.y - 2 * REGION_HEIGHT, MAP_ORIGIN.x - 1.5 * REGION_WIDTH],
  'OriginHex': [MAP_ORIGIN.y - 1.5 * REGION_HEIGHT, MAP_ORIGIN.x - 2.25 * REGION_WIDTH],
  'StemaLandingHex': [MAP_ORIGIN.y - REGION_HEIGHT, MAP_ORIGIN.x - 3 * REGION_WIDTH],
  'MooringCountyHex': [MAP_ORIGIN.y + 1.5 * REGION_HEIGHT, MAP_ORIGIN.x - 0.75 * REGION_WIDTH],
  'ReaversPassHex': [MAP_ORIGIN.y - 1.5 * REGION_HEIGHT, MAP_ORIGIN.x + 2.25 * REGION_WIDTH],
  'StlicanShelfHex': [MAP_ORIGIN.y + 0.5 * REGION_HEIGHT, MAP_ORIGIN.x + 2.25 * REGION_WIDTH],
  'KingsCageHex': [MAP_ORIGIN.y, MAP_ORIGIN.x - 1.5 * REGION_WIDTH],
  'SableportHex': [MAP_ORIGIN.y - REGION_HEIGHT, MAP_ORIGIN.x - 1.5 * REGION_WIDTH],
  'ClahstraHex': [MAP_ORIGIN.y, MAP_ORIGIN.x + 1.5 * REGION_WIDTH],
}

/**
 * Calculate hexagon vertices for a pointy-top hexagon
 *
 * Pointy-top hexagon vertex order (starting from top, clockwise):
 * 0: Top
 * 1: Top-right
 * 2: Bottom-right
 * 3: Bottom
 * 4: Bottom-left
 * 5: Top-left
 *
 * @param center - [lat, lng] center of the hexagon
 * @param width - width of the hexagon (distance between left and right vertices)
 * @param height - height of the hexagon (distance between top and bottom vertices)
 * @returns Array of 6 vertices as [lat, lng] tuples
 */
function calculatePointyTopHexVertices(
  center: [number, number],
  width: number,
  height: number
): HexVertex[] {
  const [centerLat, centerLng] = center

  return [
    [centerLat, centerLng - width / 2],                     // Top (left on screen)
    [centerLat + height / 2, centerLng - width / 4],        // Top-right
    [centerLat + height / 2, centerLng + width / 4],        // Bottom-right
    [centerLat, centerLng + width / 2],                     // Bottom (right on screen)
    [centerLat - height / 2, centerLng + width / 4],        // Bottom-left
    [centerLat - height / 2, centerLng - width / 4],        // Top-left
  ]
}

/**
 * Calculate hexagon vertices for a given region
 *
 * @param regionId - Region identifier (e.g. 'DeadLandsHex')
 * @returns Array of 6 vertices as [lat, lng] tuples, or null if region not found
 *
 * @example
 * calculateHexVertices('DeadLandsHex')
 * // Returns array of 6 vertices forming the hexagon border
 */
export function calculateHexVertices(regionId: string): HexVertex[] | null {
  const center = HEXAGON_REGION_CENTERS[regionId]

  if (!center) {
    console.warn(`Unknown region for hexagon: ${regionId}`)
    return null
  }

  return calculatePointyTopHexVertices(center, REGION_WIDTH, REGION_HEIGHT)
}

/**
 * Get hexagon vertices for all known regions
 *
 * @returns Map of regionId to hexagon vertices
 *
 * @example
 * const hexagons = getAllRegionHexagons()
 * hexagons['DeadLandsHex'] // Array of 6 vertices
 */
export function getAllRegionHexagons(): Record<string, HexVertex[]> {
  const hexagons: Record<string, HexVertex[]> = {}

  for (const regionId of Object.keys(HEXAGON_REGION_CENTERS)) {
    const vertices = calculateHexVertices(regionId)
    if (vertices) {
      hexagons[regionId] = vertices
    }
  }

  return hexagons
}
