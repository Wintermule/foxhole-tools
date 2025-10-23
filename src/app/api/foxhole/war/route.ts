/**
 * Foxhole WarAPI Proxy - War Data Endpoint
 * Handles CORS by proxying requests server-side
 *
 * GET /api/foxhole/war
 * Returns: WarData object with current war information
 */

import { NextRequest, NextResponse } from 'next/server'

const WARAPI_BASE = 'https://war-service-live.foxholeservices.com/api'

export async function GET(request: NextRequest) {
  try {
    // Add cache headers for better performance
    const response = await fetch(`${WARAPI_BASE}/worldconquest/war`, {
      headers: {
        'User-Agent': 'foxhole-tools/1.0 (tactical coordination platform)',
      },
      // Cache for 5 minutes on server side
      next: { revalidate: 300 }
    })

    if (!response.ok) {
      throw new Error(`WarAPI error: ${response.status}`)
    }

    const warData = await response.json()

    // Return with CORS headers and cache control
    return NextResponse.json(warData, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Cache-Control': 'public, max-age=300, s-maxage=600', // 5min browser, 10min CDN
      },
    })
  } catch (error) {
    console.error('Foxhole War API Error:', error)

    return NextResponse.json(
      {
        error: 'Failed to fetch current war data',
        message: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      },
      {
        status: 500,
        headers: {
          'Access-Control-Allow-Origin': '*',
        }
      }
    )
  }
}