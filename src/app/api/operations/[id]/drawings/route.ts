import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { validateDrawingPermission } from '@/lib/api/drawing-auth'
import { checkDrawingRateLimit } from '@/lib/api/drawing-rate-limit'

const prisma = new PrismaClient()

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: operationId } = await params
    const body = await request.json()

    const userId = body.userId || 'demo-user'

    const permission = await validateDrawingPermission(
      userId,
      operationId,
      'create'
    )

    if (!permission.allowed) {
      return NextResponse.json(
        { error: permission.reason },
        { status: 403 }
      )
    }

    const rateLimit = checkDrawingRateLimit(userId)
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error: 'Rate limit exceeded',
          resetAt: rateLimit.resetAt
        },
        { status: 429 }
      )
    }

    const { geometry, properties, regionId, tempId } = body

    const drawing = await prisma.$transaction(async (tx) => {
      const drawingId = `drawing-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

      const event = await tx.drawingEvent.create({
        data: {
          drawingId,
          operationId,
          eventType: 'created',
          geometryType: geometry.type,
          coordinates: geometry.coordinates,
          anchorRegionId: regionId,
          touchedRegions: [regionId],
          properties: properties || {},
          userId,
          userRole: permission.userRole || 'unknown',
          version: 1
        }
      })

      const tacticalDrawing = await tx.tacticalDrawing.create({
        data: {
          id: drawingId,
          operationId,
          anchorRegionId: regionId,
          touchedRegions: [regionId],
          geometryType: geometry.type,
          coordinates: geometry.coordinates,
          properties: properties || {},
          createdBy: userId,
          createdByRole: permission.userRole || 'unknown',
          currentVersion: 1
        }
      })

      return tacticalDrawing
    })

    return NextResponse.json({
      success: true,
      drawing,
      tempId,
      remaining: rateLimit.remaining
    })
  } catch (error) {
    console.error('Error creating drawing:', error)
    return NextResponse.json(
      { error: 'Failed to create drawing' },
      { status: 500 }
    )
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: operationId } = await params
    const { searchParams } = new URL(request.url)
    const regionId = searchParams.get('regionId')
    const userId = searchParams.get('userId') || 'demo-user'

    const permission = await validateDrawingPermission(
      userId,
      operationId,
      'view'
    )

    if (!permission.allowed) {
      return NextResponse.json(
        { error: permission.reason },
        { status: 403 }
      )
    }

    // Handle demo operations - return empty array instead of hitting database
    if (userId === 'demo-user' || operationId.includes('demo')) {
      return NextResponse.json({
        success: true,
        drawings: []
      })
    }

    const where: any = {
      operationId,
      deletedAt: null
    }

    if (regionId) {
      where.anchorRegionId = regionId
    }

    const drawings = await prisma.tacticalDrawing.findMany({
      where,
      orderBy: {
        createdAt: 'asc'
      }
    })

    return NextResponse.json({
      success: true,
      drawings
    })
  } catch (error) {
    console.error('Error fetching drawings:', error)
    return NextResponse.json(
      { error: 'Failed to fetch drawings' },
      { status: 500 }
    )
  }
}
