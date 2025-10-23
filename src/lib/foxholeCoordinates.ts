/**
 * Foxhole Coordinate System - First Principles Implementation
 *
 * Converts region-local normalized coordinates (0.0-1.0) to world coordinates.
 *
 * Mathematical Model:
 * - Map bounds: [-256, 0] to [0, 256] in Leaflet CRS.Simple (256×256 square)
 * - Each region occupies a 32×32 unit square in world coordinates
 * - Hexagon centers (from LogiWaze) are the anchor points for these squares
 * - WarAPI returns normalized coords (0.0-1.0) relative to each region's square
 *
 * Coordinate Transformation:
 * 1. Get hexagon center from HEXAGON_REGION_CENTERS (anchor point)
 * 2. Treat region as 32×32 square centered on that point
 * 3. Map local coords (0-1) linearly across the square
 */

import { HEXAGON_REGION_CENTERS } from './foxholeHexagons'

const REGION_SIZE = 32

/**
 * Convert region-local normalized coordinates to world coordinates
 *
 * @param regionId - Region identifier (e.g. 'DeadLandsHex')
 * @param localX - Normalized X coordinate within region (0.0 to 1.0)
 * @param localY - Normalized Y coordinate within region (0.0 to 1.0)
 * @returns [lat, lng] in Leaflet CRS.Simple coordinate system
 *
 * @example
 * // Center of DeadLandsHex
 * regionLocalToWorldCoords('DeadLandsHex', 0.5, 0.5)
 * // Returns: [-128, 128] (the origin)
 */
export function regionLocalToWorldCoords(
  regionId: string,
  localX: number,
  localY: number
): [number, number] {
  const hexCenter = HEXAGON_REGION_CENTERS[regionId]

  if (!hexCenter) {
    throw new Error(`Unknown region: ${regionId}`)
  }

  const worldLat = hexCenter[0] + REGION_SIZE / 2 - localY * REGION_SIZE
  const worldLng = hexCenter[1] - REGION_SIZE / 2 + localX * REGION_SIZE

  return [worldLat, worldLng]
}
