/**
 * Foxhole WarAPI Proxy - Maps Endpoint
 * Handles CORS by proxying requests server-side
 *
 * GET /api/foxhole/maps
 * Returns: Array of RegionInfo objects
 */

import { NextRequest, NextResponse } from 'next/server'

const WARAPI_BASE = 'https://war-service-live.foxholeservices.com/api'

export async function GET(request: NextRequest) {
  try {
    // Add cache headers for better performance
    const response = await fetch(`${WARAPI_BASE}/worldconquest/maps`, {
      headers: {
        'User-Agent': 'foxhole-tools/1.0 (tactical coordination platform)',
      },
      // Cache for 10 minutes on server side
      next: { revalidate: 600 }
    })

    if (!response.ok) {
      throw new Error(`WarAPI error: ${response.status}`)
    }

    const mapNames: string[] = await response.json()

    const maps = mapNames.map((regionId, index) => ({
      regionId,
      regionName: regionId.replace(/Hex$/, '').replace(/([A-Z])/g, ' $1').trim(),
      x: index % 8,
      y: Math.floor(index / 8)
    }))

    // Return with CORS headers and cache control
    return NextResponse.json(maps, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Cache-Control': 'public, max-age=300, s-maxage=600', // 5min browser, 10min CDN
      },
    })
  } catch (error) {
    console.error('Foxhole Maps API Error:', error)

    // Return mock data for development/testing when API is unavailable
    const mockMaps = [
      { regionId: 'DeadLandsHex', regionName: 'Deadlands', x: 0, y: 0 },
      { regionId: 'CallahansPassageHex', regionName: "Callahan's Passage", x: 1, y: 0 },
      { regionId: 'MarbanHollowHex', regionName: 'Marban Hollow', x: 2, y: 0 },
      { regionId: 'UmbralWildwoodHex', regionName: 'Umbral Wildwood', x: 0, y: 1 },
      { regionId: 'MooringCountyHex', regionName: 'Mooring County', x: 1, y: 1 },
    ]

    return NextResponse.json(mockMaps, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Cache-Control': 'public, max-age=60, s-maxage=120', // Shorter cache for mock data
        'X-Data-Source': 'mock-fallback',
      },
    })
  }
}