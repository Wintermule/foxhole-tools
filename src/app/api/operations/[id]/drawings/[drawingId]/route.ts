import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { validateDrawingPermission } from '@/lib/api/drawing-auth'

const prisma = new PrismaClient()

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; drawingId: string }> }
) {
  try {
    const { id: operationId, drawingId } = await params
    const body = await request.json()

    const userId = body.userId || 'demo-user'

    const permission = await validateDrawingPermission(
      userId,
      operationId,
      'update',
      drawingId
    )

    if (!permission.allowed) {
      return NextResponse.json(
        { error: permission.reason },
        { status: 403 }
      )
    }

    const { geometry, properties } = body

    const drawing = await prisma.$transaction(async (tx) => {
      const currentDrawing = await tx.tacticalDrawing.findUnique({
        where: { id: drawingId }
      })

      if (!currentDrawing) {
        throw new Error('Drawing not found')
      }

      const nextVersion = currentDrawing.currentVersion + 1

      await tx.drawingEvent.create({
        data: {
          drawingId,
          operationId,
          eventType: 'updated',
          geometryType: geometry?.type || currentDrawing.geometryType,
          coordinates: geometry?.coordinates || currentDrawing.coordinates,
          anchorRegionId: currentDrawing.anchorRegionId,
          touchedRegions: currentDrawing.touchedRegions,
          properties: properties || currentDrawing.properties,
          userId,
          userRole: permission.userRole || 'unknown',
          version: nextVersion
        }
      })

      const updatedDrawing = await tx.tacticalDrawing.update({
        where: { id: drawingId },
        data: {
          ...(geometry && {
            geometryType: geometry.type,
            coordinates: geometry.coordinates
          }),
          ...(properties && { properties }),
          currentVersion: nextVersion
        }
      })

      return updatedDrawing
    })

    return NextResponse.json({
      success: true,
      drawing
    })
  } catch (error) {
    console.error('Error updating drawing:', error)
    return NextResponse.json(
      { error: 'Failed to update drawing' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; drawingId: string }> }
) {
  try {
    const { id: operationId, drawingId } = await params
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId') || 'demo-user'

    const permission = await validateDrawingPermission(
      userId,
      operationId,
      'delete',
      drawingId
    )

    if (!permission.allowed) {
      return NextResponse.json(
        { error: permission.reason },
        { status: 403 }
      )
    }

    const drawing = await prisma.$transaction(async (tx) => {
      const currentDrawing = await tx.tacticalDrawing.findUnique({
        where: { id: drawingId }
      })

      if (!currentDrawing) {
        throw new Error('Drawing not found')
      }

      const nextVersion = currentDrawing.currentVersion + 1

      await tx.drawingEvent.create({
        data: {
          drawingId,
          operationId,
          eventType: 'deleted',
          geometryType: currentDrawing.geometryType,
          coordinates: currentDrawing.coordinates as any,
          anchorRegionId: currentDrawing.anchorRegionId,
          touchedRegions: currentDrawing.touchedRegions,
          properties: currentDrawing.properties as any,
          userId,
          userRole: permission.userRole || 'unknown',
          version: nextVersion
        }
      })

      const deletedDrawing = await tx.tacticalDrawing.update({
        where: { id: drawingId },
        data: {
          deletedAt: new Date(),
          currentVersion: nextVersion
        }
      })

      return deletedDrawing
    })

    return NextResponse.json({
      success: true,
      drawing
    })
  } catch (error) {
    console.error('Error deleting drawing:', error)
    return NextResponse.json(
      { error: 'Failed to delete drawing' },
      { status: 500 }
    )
  }
}
