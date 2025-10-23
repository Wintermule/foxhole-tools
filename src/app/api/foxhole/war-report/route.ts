/**
 * Foxhole WarAPI Proxy - War Report Endpoint
 * Handles CORS by proxying requests server-side
 *
 * GET /api/foxhole/war-report
 * Returns: War report with real-time casualty data
 */

import { NextRequest, NextResponse } from 'next/server'

const WARAPI_BASE = 'https://war-service-live.foxholeservices.com/api'

export async function GET(request: NextRequest) {
  try {
    // Add cache headers for better performance
    const response = await fetch(`${WARAPI_BASE}/worldconquest/warReport`, {
      headers: {
        'User-Agent': 'foxhole-tools/1.0 (tactical coordination platform)',
      },
      // Cache for 1 minute on server side (frequent updates for casualty data)
      next: { revalidate: 60 }
    })

    if (!response.ok) {
      throw new Error(`WarAPI error: ${response.status}`)
    }

    const warReport = await response.json()

    // Return with CORS headers and cache control
    return NextResponse.json(warReport, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Cache-Control': 'public, max-age=60, s-maxage=120', // 1min browser, 2min CDN
      },
    })
  } catch (error) {
    console.error('Foxhole War Report API Error:', error)

    return NextResponse.json(
      {
        error: 'Failed to fetch war report',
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