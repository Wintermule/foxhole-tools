/**
 * Bunker Network Health Calculator - Ancient Algorithm Implementation
 *
 * Calculates structural integrity and network health for Foxhole bunker networks
 * based on official game mechanics.
 *
 * Mathematical Model:
 * - Structural Integrity (SI) = ∏(piece_multipliers) + compactness_bonus
 * - Network Health = Σ(piece_health) * SI
 * - Tier Limits: T1: 2.5x, T2: 7.5x, T3: 43x max multiplier
 *
 * Source: https://foxhole.wiki.gg/wiki/Bunker_Network
 * Implementation: Zero dependencies, pure TypeScript from first principles
 */

export enum StructureType {
  BUNKER = 'BUNKER',
  BUNKER_CORNER = 'BUNKER_CORNER',
  BUNKER_RAMP = 'BUNKER_RAMP',
  RIFLE_GARRISON = 'RIFLE_GARRISON',
  MG_GARRISON = 'MG_GARRISON',
  AT_GARRISON = 'AT_GARRISON',
  BUNKER_BASE = 'BUNKER_BASE',
  STORM_CANNON = 'STORM_CANNON',
  INTEL_CENTER = 'INTEL_CENTER',
  WEATHER_STATION = 'WEATHER_STATION',
  ARTILLERY_GARRISON = 'ARTILLERY_GARRISON',
  OBSERVATION_BUNKER = 'OBSERVATION_BUNKER',
  ARTILLERY_SHELTER = 'ARTILLERY_SHELTER',
}

export interface BunkerPiece {
  id: string
  type: StructureType
  tier: 1 | 2 | 3
  x: number
  y: number
}

export interface BunkerConnection {
  from: string
  to: string
}

const STRUCTURE_MULTIPLIERS: Record<StructureType, number> = {
  [StructureType.BUNKER]: 0.97,
  [StructureType.BUNKER_CORNER]: 0.97,
  [StructureType.BUNKER_RAMP]: 0.97,
  [StructureType.RIFLE_GARRISON]: 0.86,
  [StructureType.MG_GARRISON]: 0.89,
  [StructureType.AT_GARRISON]: 0.82,
  [StructureType.BUNKER_BASE]: 0.70,
  [StructureType.STORM_CANNON]: 0.65,
  [StructureType.INTEL_CENTER]: 0.65,
  [StructureType.WEATHER_STATION]: 0.65,
  [StructureType.ARTILLERY_GARRISON]: 0.74,
  [StructureType.OBSERVATION_BUNKER]: 0.90,
  [StructureType.ARTILLERY_SHELTER]: 0.82,
}

interface StructureHP {
  tier1: number
  tier2: number
  tier3: number
}

const STRUCTURE_HP: Record<StructureType, StructureHP> = {
  [StructureType.BUNKER]: { tier1: 750, tier2: 2000, tier3: 3750 },
  [StructureType.BUNKER_CORNER]: { tier1: 750, tier2: 2000, tier3: 3750 },
  [StructureType.BUNKER_RAMP]: { tier1: 750, tier2: 2000, tier3: 3750 },
  [StructureType.RIFLE_GARRISON]: { tier1: 750, tier2: 2000, tier3: 3750 },
  [StructureType.MG_GARRISON]: { tier1: 900, tier2: 2250, tier3: 4050 },
  [StructureType.AT_GARRISON]: { tier1: 650, tier2: 1600, tier3: 3450 },
  [StructureType.BUNKER_BASE]: { tier1: 1500, tier2: 2500, tier3: 3500 },
  [StructureType.STORM_CANNON]: { tier1: 4000, tier2: 6000, tier3: 8000 },
  [StructureType.INTEL_CENTER]: { tier1: 2000, tier2: 3500, tier3: 5000 },
  [StructureType.WEATHER_STATION]: { tier1: 2000, tier2: 3500, tier3: 5000 },
  [StructureType.ARTILLERY_GARRISON]: { tier1: 900, tier2: 2000, tier3: 3500 },
  [StructureType.OBSERVATION_BUNKER]: { tier1: 1000, tier2: 2200, tier3: 3800 },
  [StructureType.ARTILLERY_SHELTER]: { tier1: 800, tier2: 1800, tier3: 3200 },
}

const TIER_HEALTH_LIMITS: Record<1 | 2 | 3, number> = {
  1: 2.5,
  2: 7.5,
  3: 43.0,
}

const MAX_COMPACTNESS_BONUS = 0.15

export function getStructureMultiplier(type: StructureType): number {
  return STRUCTURE_MULTIPLIERS[type]
}

export function getStructureBaseHP(type: StructureType, tier: 1 | 2 | 3): number {
  const hpData = STRUCTURE_HP[type]
  switch (tier) {
    case 1:
      return hpData.tier1
    case 2:
      return hpData.tier2
    case 3:
      return hpData.tier3
  }
}

export function getTierHealthLimit(tier: 1 | 2 | 3): number {
  return TIER_HEALTH_LIMITS[tier]
}

export function calculateCompactnessBonus(
  pieces: BunkerPiece[],
  connections: BunkerConnection[]
): number {
  if (pieces.length <= 1) {
    return 0
  }

  const totalEdges = connections.length * 2

  if (totalEdges === 0) {
    return 0
  }

  const pieceIds = new Set(pieces.map(p => p.id))
  const connectionSet = new Set(connections.map(c => `${c.from}-${c.to}`))

  let interiorEdges = 0
  connections.forEach(conn => {
    const isFromInterior = pieceIds.has(conn.from)
    const isToInterior = pieceIds.has(conn.to)

    if (isFromInterior && isToInterior) {
      interiorEdges += 2
    }
  })

  const bonus = MAX_COMPACTNESS_BONUS * (interiorEdges / totalEdges)

  return Math.min(bonus, MAX_COMPACTNESS_BONUS)
}

export function calculateStructuralIntegrity(
  pieces: BunkerPiece[],
  connections: BunkerConnection[]
): number {
  if (pieces.length === 0) {
    return 1.0
  }

  if (pieces.length === 1) {
    return 1.0
  }

  let multiplierProduct = 1.0
  pieces.forEach(piece => {
    multiplierProduct *= getStructureMultiplier(piece.type)
  })

  const compactnessBonus = calculateCompactnessBonus(pieces, connections)

  const siWithoutBonus = multiplierProduct
  const cappedBonus = Math.min(compactnessBonus, siWithoutBonus)

  const si = siWithoutBonus + cappedBonus

  return Math.max(0, si)
}

export function calculateNetworkHealth(
  pieces: BunkerPiece[],
  connections: BunkerConnection[]
): number {
  if (pieces.length === 0) {
    return 0
  }

  if (pieces.length === 1) {
    return getStructureBaseHP(pieces[0].type, pieces[0].tier)
  }

  let totalBaseHP = 0
  let maxTier: 1 | 2 | 3 = 1

  pieces.forEach(piece => {
    totalBaseHP += getStructureBaseHP(piece.type, piece.tier)
    if (piece.tier > maxTier) {
      maxTier = piece.tier
    }
  })

  const si = calculateStructuralIntegrity(pieces, connections)

  let networkHealth = totalBaseHP * si

  const highestPieceHP = Math.max(
    ...pieces.map(p => getStructureBaseHP(p.type, p.tier))
  )
  const tierLimit = getTierHealthLimit(maxTier)
  const maxAllowedHealth = highestPieceHP * tierLimit

  networkHealth = Math.min(networkHealth, maxAllowedHealth)

  return networkHealth
}

export interface NetworkHealthResult {
  totalHealth: number
  structuralIntegrity: number
  compactnessBonus: number
  totalBaseHP: number
  tierLimit: number
  maxTier: 1 | 2 | 3
  isAtTierLimit: boolean
  pieces: Array<{
    id: string
    type: StructureType
    tier: 1 | 2 | 3
    baseHP: number
    multiplier: number
  }>
}

export function calculateNetworkHealthDetailed(
  pieces: BunkerPiece[],
  connections: BunkerConnection[]
): NetworkHealthResult {
  const totalHealth = calculateNetworkHealth(pieces, connections)
  const si = calculateStructuralIntegrity(pieces, connections)
  const compactnessBonus = calculateCompactnessBonus(pieces, connections)

  let totalBaseHP = 0
  let maxTier: 1 | 2 | 3 = 1

  pieces.forEach(piece => {
    totalBaseHP += getStructureBaseHP(piece.type, piece.tier)
    if (piece.tier > maxTier) {
      maxTier = piece.tier
    }
  })

  const tierLimit = getTierHealthLimit(maxTier)
  const highestPieceHP = pieces.length > 0
    ? Math.max(...pieces.map(p => getStructureBaseHP(p.type, p.tier)))
    : 0
  const maxAllowedHealth = highestPieceHP * tierLimit

  return {
    totalHealth,
    structuralIntegrity: si,
    compactnessBonus,
    totalBaseHP,
    tierLimit,
    maxTier,
    isAtTierLimit: Math.abs(totalHealth - maxAllowedHealth) < 0.01,
    pieces: pieces.map(p => ({
      id: p.id,
      type: p.type,
      tier: p.tier,
      baseHP: getStructureBaseHP(p.type, p.tier),
      multiplier: getStructureMultiplier(p.type),
    })),
  }
}
