/**
 * Garrison Firing Arc Calculator - Ancient Algorithm Implementation
 *
 * Pure geometry implementation for garrison firing arcs and coverage analysis.
 * No external dependencies - all math from first principles.
 *
 * Source: https://foxhole.wiki.gg/wiki/Garrison
 * Geometric Model:
 * - Rifle Garrison: 360° circle, 26m range
 * - MG Garrison: 90° wedge, 31.5m range
 * - AT Garrison: 180° semicircle, 28m range
 * - Artillery Garrison: 120° arc, 25-175m range (T1), 25-600m (T2/T3)
 * - Coastal Gun: 360° circle, 150m accurate / 200m inaccurate, immune to night
 * - Night vision: 35m → 15m (linear interpolation 18:00-00:00-06:00)
 * - Spotlight bonus: +33% night vision range
 * - Artillery/Coastal maintain full range at night
 */

import { PI } from './mathematical-constants'

export enum GarrisonType {
  RIFLE = 'RIFLE',
  MG = 'MG',
  AT = 'AT',
  ARTILLERY = 'ARTILLERY',
  COASTAL = 'COASTAL',
}

export interface GarrisonPosition {
  type: GarrisonType
  x: number
  y: number
  rotation: number
}

export interface GarrisonArc {
  type: GarrisonType
  centerX: number
  centerY: number
  range: number
  startAngle: number
  endAngle: number
  rotation: number
  retaliationRange: number
  minRange?: number
  accuracyRadius?: number
  immuneToNight?: boolean
  tier?: 1 | 2 | 3
}

const GARRISON_RANGES: Record<GarrisonType, number> = {
  [GarrisonType.RIFLE]: 26,
  [GarrisonType.MG]: 31.5,
  [GarrisonType.AT]: 28,
  [GarrisonType.ARTILLERY]: 175,
  [GarrisonType.COASTAL]: 150,
}

const GARRISON_ARC_DEGREES: Record<GarrisonType, number> = {
  [GarrisonType.RIFLE]: 360,
  [GarrisonType.MG]: 90,
  [GarrisonType.AT]: 180,
  [GarrisonType.ARTILLERY]: 120,
  [GarrisonType.COASTAL]: 360,
}

const RETALIATION_RANGES: Record<GarrisonType, number> = {
  [GarrisonType.RIFLE]: 43,
  [GarrisonType.MG]: 43,
  [GarrisonType.AT]: 58,
  [GarrisonType.ARTILLERY]: 600,
  [GarrisonType.COASTAL]: 200,
}

const NIGHT_VISION_MAX = 35
const NIGHT_VISION_MIN = 15
const SPOTLIGHT_BONUS = 0.33

const DUSK_HOUR = 18
const MIDNIGHT_HOUR = 0
const DAWN_HOUR = 6

const ARTILLERY_MIN_RANGE = 25
const ARTILLERY_ACCURACY_RADIUS_T1 = 40
const ARTILLERY_ACCURACY_RADIUS_T2 = 35
const ARTILLERY_ACCURACY_RADIUS_T3 = 25

const COASTAL_ACCURATE_RANGE = 150
const COASTAL_MAX_RANGE = 200

export function getGarrisonRange(type: GarrisonType): number {
  return GARRISON_RANGES[type]
}

export function getGarrisonArcDegrees(type: GarrisonType): number {
  return GARRISON_ARC_DEGREES[type]
}

export function getRetaliationRange(type: GarrisonType): number {
  return RETALIATION_RANGES[type]
}

function degreesToRadians(degrees: number): number {
  return (degrees * PI) / 180
}

function radiansToDegrees(radians: number): number {
  return (radians * 180) / PI
}

function normalizeAngle(degrees: number): number {
  let normalized = degrees % 360
  if (normalized < 0) {
    normalized += 360
  }
  return normalized
}

export function calculateFiringArc(position: GarrisonPosition, tier: 1 | 2 | 3 = 1): GarrisonArc {
  const range = getGarrisonRange(position.type)
  const arcDegrees = getGarrisonArcDegrees(position.type)
  const retaliationRange = getRetaliationRange(position.type)

  let startAngle: number
  let endAngle: number

  if (arcDegrees === 360) {
    startAngle = -180
    endAngle = 180
  } else if (arcDegrees === 180) {
    startAngle = -90
    endAngle = 90
  } else {
    startAngle = 0
    endAngle = arcDegrees
  }

  const baseArc: GarrisonArc = {
    type: position.type,
    centerX: position.x,
    centerY: position.y,
    range,
    startAngle,
    endAngle,
    rotation: normalizeAngle(position.rotation),
    retaliationRange,
  }

  if (position.type === GarrisonType.ARTILLERY) {
    baseArc.minRange = ARTILLERY_MIN_RANGE
    baseArc.tier = tier
    baseArc.accuracyRadius = tier === 1 ? ARTILLERY_ACCURACY_RADIUS_T1 :
                             tier === 2 ? ARTILLERY_ACCURACY_RADIUS_T2 :
                             ARTILLERY_ACCURACY_RADIUS_T3
    baseArc.range = tier === 1 ? 175 : 600
    baseArc.retaliationRange = tier === 1 ? 175 : 600
    baseArc.immuneToNight = true
  } else if (position.type === GarrisonType.COASTAL) {
    baseArc.accuracyRadius = COASTAL_MAX_RANGE - COASTAL_ACCURATE_RANGE
    baseArc.immuneToNight = true
  }

  return baseArc
}

function calculateDistance(x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1
  const dy = y2 - y1
  return Math.sqrt(dx * dx + dy * dy)
}

function calculateAngle(centerX: number, centerY: number, pointX: number, pointY: number): number {
  const dx = pointX - centerX
  const dy = pointY - centerY
  let angleRadians = Math.atan2(dy, dx)
  let angleDegrees = radiansToDegrees(angleRadians)
  return normalizeAngle(angleDegrees)
}

function isAngleInRange(angle: number, startAngle: number, endAngle: number, rotation: number): boolean {
  const arcSize = endAngle - startAngle

  if (arcSize >= 360) {
    return true
  }

  const rotatedAngle = normalizeAngle(angle - rotation)

  const halfArc = arcSize / 2
  const centerAngle = normalizeAngle(startAngle + halfArc)

  let angleDiff = rotatedAngle - centerAngle

  if (angleDiff > 180) {
    angleDiff -= 360
  } else if (angleDiff < -180) {
    angleDiff += 360
  }

  return Math.abs(angleDiff) <= halfArc
}

export function isPointInArc(arc: GarrisonArc, pointX: number, pointY: number): boolean {
  const distance = calculateDistance(arc.centerX, arc.centerY, pointX, pointY)

  if (distance > arc.range) {
    return false
  }

  if (arc.minRange && distance < arc.minRange) {
    return false
  }

  if (arc.type === GarrisonType.RIFLE || arc.type === GarrisonType.COASTAL) {
    return true
  }

  const pointAngle = calculateAngle(arc.centerX, arc.centerY, pointX, pointY)

  return isAngleInRange(pointAngle, arc.startAngle, arc.endAngle, arc.rotation)
}

export function calculateArcIntersection(arc1: GarrisonArc, arc2: GarrisonArc): boolean {
  const centerDistance = calculateDistance(arc1.centerX, arc1.centerY, arc2.centerX, arc2.centerY)

  if (centerDistance > arc1.range + arc2.range) {
    return false
  }

  if (arc1.type === GarrisonType.RIFLE && arc2.type === GarrisonType.RIFLE) {
    return centerDistance < arc1.range + arc2.range
  }

  const numSamples = 32
  const angleStep = 360 / numSamples

  for (let i = 0; i < numSamples; i++) {
    const angle = i * angleStep
    const angleRad = degreesToRadians(angle)

    for (let radius = 0; radius <= Math.max(arc1.range, arc2.range); radius += 2) {
      const x = arc1.centerX + radius * Math.cos(angleRad)
      const y = arc1.centerY + radius * Math.sin(angleRad)

      if (isPointInArc(arc1, x, y) && isPointInArc(arc2, x, y)) {
        return true
      }
    }

    for (let radius = 0; radius <= Math.max(arc1.range, arc2.range); radius += 2) {
      const x = arc2.centerX + radius * Math.cos(angleRad)
      const y = arc2.centerY + radius * Math.sin(angleRad)

      if (isPointInArc(arc1, x, y) && isPointInArc(arc2, x, y)) {
        return true
      }
    }
  }

  return false
}

export function calculateCoverageAtPoint(arcs: GarrisonArc[], pointX: number, pointY: number): number {
  let coverage = 0

  for (const arc of arcs) {
    if (isPointInArc(arc, pointX, pointY)) {
      coverage++
    }
  }

  return coverage
}

export function calculateNightVisionRange(hour: number, hasSpotlight: boolean): number {
  let baseRange: number

  if (hour >= DUSK_HOUR || hour < MIDNIGHT_HOUR) {
    if (hour >= DUSK_HOUR) {
      const hoursSinceDusk = hour - DUSK_HOUR
      const totalHoursToMidnight = 24 - DUSK_HOUR
      const progress = hoursSinceDusk / totalHoursToMidnight
      baseRange = NIGHT_VISION_MAX - progress * (NIGHT_VISION_MAX - NIGHT_VISION_MIN)
    } else {
      baseRange = NIGHT_VISION_MIN
    }
  } else if (hour >= MIDNIGHT_HOUR && hour < DAWN_HOUR) {
    const hoursSinceMidnight = hour - MIDNIGHT_HOUR
    const totalHoursToDawn = DAWN_HOUR - MIDNIGHT_HOUR
    const progress = hoursSinceMidnight / totalHoursToDawn
    baseRange = NIGHT_VISION_MIN + progress * (NIGHT_VISION_MAX - NIGHT_VISION_MIN)
  } else {
    baseRange = NIGHT_VISION_MAX
  }

  if (hasSpotlight) {
    return baseRange * (1 + SPOTLIGHT_BONUS)
  }

  return baseRange
}

export interface CoverageAnalysis {
  deadZones: Array<{ x: number; y: number; radius: number }>
  overlapZones: Array<{ x: number; y: number; coverage: number }>
  totalCoveredArea: number
  vulnerableApproaches: Array<{ angle: number; distance: number }>
}

export function analyzeCoverage(
  arcs: GarrisonArc[],
  bounds: { minX: number; maxX: number; minY: number; maxY: number },
  gridResolution: number = 2
): CoverageAnalysis {
  const deadZones: Array<{ x: number; y: number; radius: number }> = []
  const overlapZones: Array<{ x: number; y: number; coverage: number }> = []
  let totalCoveredCells = 0
  let totalCells = 0

  for (let x = bounds.minX; x <= bounds.maxX; x += gridResolution) {
    for (let y = bounds.minY; y <= bounds.maxY; y += gridResolution) {
      totalCells++
      const coverage = calculateCoverageAtPoint(arcs, x, y)

      if (coverage === 0) {
        deadZones.push({ x, y, radius: gridResolution })
      } else {
        totalCoveredCells++
        if (coverage > 1) {
          overlapZones.push({ x, y, coverage })
        }
      }
    }
  }

  const vulnerableApproaches: Array<{ angle: number; distance: number }> = []
  const numAngles = 16
  for (let i = 0; i < numAngles; i++) {
    const angle = (i * 360) / numAngles
    let minCoverage = Infinity

    for (let distance = 0; distance < 50; distance += 5) {
      const angleRad = degreesToRadians(angle)
      const x = Math.cos(angleRad) * distance
      const y = Math.sin(angleRad) * distance
      const coverage = calculateCoverageAtPoint(arcs, x, y)

      if (coverage < minCoverage) {
        minCoverage = coverage
      }
    }

    if (minCoverage === 0) {
      vulnerableApproaches.push({ angle, distance: 0 })
    }
  }

  return {
    deadZones,
    overlapZones,
    totalCoveredArea: (totalCoveredCells / totalCells) * 100,
    vulnerableApproaches,
  }
}
