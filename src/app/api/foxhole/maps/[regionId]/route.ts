/**
 * Foxhole WarAPI Proxy - Map Data Endpoint
 * Handles CORS by proxying requests server-side
 *
 * GET /api/foxhole/maps/[regionId]
 * Returns: FoxholeMap object with map items and metadata
 */

import { NextRequest, NextResponse } from 'next/server'

const WARAPI_BASE = 'https://war-service-live.foxholeservices.com/api'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ regionId: string }> }
) {
  const { regionId } = await params

  if (!regionId) {
    return NextResponse.json(
      { error: 'Region ID is required' },
      { status: 400 }
    )
  }

  try {
    // Add cache headers for better performance
    const response = await fetch(`${WARAPI_BASE}/worldconquest/maps/${regionId}/dynamic/public`, {
      headers: {
        'User-Agent': 'foxhole-tools/1.0 (tactical coordination platform)',
      },
      // Cache for 2 minutes on server side (tactical data updates frequently)
      next: { revalidate: 120 }
    })

    if (!response.ok) {
      throw new Error(`WarAPI error: ${response.status}`)
    }

    const mapData = await response.json()

    // Return with CORS headers and cache control
    return NextResponse.json(mapData, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Cache-Control': 'public, max-age=120, s-maxage=180', // 2min browser, 3min CDN
      },
    })
  } catch (error) {
    console.error(`Foxhole Map Data API Error for region ${regionId}:`, error)

    // Return mock map data for development/testing when API is unavailable
    const mockMapData = {
      regionId,
      scorchedVictoryTowns: 0,
      mapItems: [
        { teamId: 'WARDENS', iconType: 5, x: 512, y: 256, flags: 0 },
        { teamId: 'COLONIALS', iconType: 6, x: 256, y: 512, flags: 0 },
        { teamId: 'WARDENS', iconType: 8, x: 768, y: 384, flags: 0 },
        { teamId: 'COLONIALS', iconType: 22, x: 384, y: 768, flags: 0 },
        { teamId: 'NONE', iconType: 15, x: 640, y: 640, flags: 0 },
      ],
      mapTextItems: [
        { text: 'Town Hall Alpha', x: 512, y: 256, mapMarkerType: 'Major' },
        { text: 'Fort Beta', x: 768, y: 384, mapMarkerType: 'Minor' },
      ],
      lastUpdated: Date.now(),
      version: 1
    }

    return NextResponse.json(mockMapData, {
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