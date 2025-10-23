import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    const presets = await prisma.artilleryPreset.findMany({
      orderBy: {
        minRange: 'asc'
      }
    })

    return NextResponse.json({
      success: true,
      presets
    })
  } catch (error) {
    console.error('Error fetching artillery presets:', error)
    return NextResponse.json(
      { error: 'Failed to fetch artillery presets' },
      { status: 500 }
    )
  }
}
