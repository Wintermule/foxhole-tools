export type BunkerBaseType = 'square' | 'corner'
export type GarrisonType = 'rifle' | 'mg' | 'at' | 'artillery' | 'observation'
export type UpgradeType = 'bunker_core' | 'maintenance_tunnel'

export type PieceRotation = 0 | 90 | 180 | 270

export interface BunkerPiece {
  id: string
  type: BunkerBaseType | UpgradeType
  rotation: PieceRotation
  gridPosition: { x: number, y: number }
  garrison?: GarrisonType
  tier: 1 | 2 | 3
  health: number
  maxHealth: number
  connectionPoints: {
    north: boolean
    east: boolean
    south: boolean
    west: boolean
  }
  connectedPieceIds: string[]
  isBunkerBase: boolean
  isMaintenanceTunnel: boolean
}

export interface BunkerPattern {
  id: string
  name: string
  rotation: number
  centerPosition: { lat: number, lng: number }
  pieces: BunkerPiece[]
  bunkerBaseIds: string[]
  maintenanceTunnelIds: string[]
}

export interface Trench {
  id: string
  startPieceId: string
  endPieceId: string
  startConnectionPoint: 'north' | 'east' | 'south' | 'west'
  endConnectionPoint: 'north' | 'east' | 'south' | 'west'
  length: number
  isRoadCrossing: boolean
  pathCoordinates: Array<{ lat: number, lng: number }>
}

export interface BunkerComplex {
  id: string
  name: string
  faction: 'enemy' | 'friendly'
  patterns: BunkerPattern[]
  trenches: Trench[]
  createdBy: string
  createdAt: number
  bunkerBaseFunctions: {
    [bunkerBaseId: string]: {
      aiRadius: number
      decayRadius: number
      techSharing: {
        enabled: boolean
        connectedPieceIds: string[]
        pieceCount: number
      }
    }
  }
  maintenanceTunnelFunctions: {
    [tunnelId: string]: {
      decayRadius: number
    }
  }
}

export interface BunkerComplexState {
  complexes: BunkerComplex[]
  activeComplexId: string | null
  activePatternId: string | null
  editMode: 'complex' | 'pattern' | 'piece' | 'trench'
}

export const BUNKER_CONSTANTS = {
  BUNKER_BASE: {
    AI_RADIUS: 80,
    DECAY_RADIUS: 80,
    MAX_TECH_PIECES: 40
  },
  MAINTENANCE_TUNNEL: {
    DEFAULT_DECAY_RADIUS: 100,
    MIN_DECAY_RADIUS: 50,
    MAX_DECAY_RADIUS: 150
  },
  TRENCH: {
    MAX_LENGTH_NORMAL: 7,
    MAX_LENGTH_ROAD_CROSSING: 20
  },
  PIECE_HP: {
    T1_BUNKER: 5000,
    T2_BUNKER: 10000,
    T3_BUNKER: 20000,
    T1_GARRISON: 7500,
    T2_GARRISON: 15000,
    T3_GARRISON: 30000
  },
  CONNECTION_POINTS: {
    SQUARE: 4,
    CORNER: 3
  }
} as const

export function createEmptyPiece(
  type: BunkerBaseType | UpgradeType,
  gridPosition: { x: number, y: number },
  tier: 1 | 2 | 3 = 1
): BunkerPiece {
  const isBunkerBase = type === 'square' || type === 'corner'
  const isMaintenanceTunnel = type === 'maintenance_tunnel'
  const isBunkerCore = type === 'bunker_core'

  const maxHealth = isBunkerBase
    ? BUNKER_CONSTANTS.PIECE_HP[`T${tier}_BUNKER` as keyof typeof BUNKER_CONSTANTS.PIECE_HP]
    : isBunkerCore
    ? BUNKER_CONSTANTS.PIECE_HP.T1_BUNKER
    : 10000

  const hasNorthConnection = type !== 'corner'
  const connectionPoints = type === 'corner'
    ? { north: false, east: true, south: true, west: true }
    : { north: true, east: true, south: true, west: true }

  return {
    id: `piece-${Date.now()}-${Math.random()}`,
    type,
    rotation: 0,
    gridPosition,
    tier,
    health: maxHealth,
    maxHealth,
    connectionPoints,
    connectedPieceIds: [],
    isBunkerBase,
    isMaintenanceTunnel
  }
}

export function createEmptyPattern(
  centerPosition: { lat: number, lng: number },
  name: string = 'New Pattern',
  rotation: number = 0
): BunkerPattern {
  return {
    id: `pattern-${Date.now()}-${Math.random()}`,
    name,
    rotation,
    centerPosition,
    pieces: [],
    bunkerBaseIds: [],
    maintenanceTunnelIds: []
  }
}

export function createEmptyComplex(
  faction: 'enemy' | 'friendly',
  createdBy: string,
  name: string = 'New Complex'
): BunkerComplex {
  return {
    id: `complex-${Date.now()}-${Math.random()}`,
    name,
    faction,
    patterns: [],
    trenches: [],
    createdBy,
    createdAt: Date.now(),
    bunkerBaseFunctions: {},
    maintenanceTunnelFunctions: {}
  }
}

export function calculateTechSharingPath(
  bunkerBaseId: string,
  complex: BunkerComplex
): string[] {
  const visitedPieces = new Set<string>()
  const queue: string[] = [bunkerBaseId]
  const connectedPieces: string[] = []

  while (queue.length > 0 && connectedPieces.length < BUNKER_CONSTANTS.BUNKER_BASE.MAX_TECH_PIECES) {
    const currentPieceId = queue.shift()!

    if (visitedPieces.has(currentPieceId)) continue
    visitedPieces.add(currentPieceId)

    connectedPieces.push(currentPieceId)

    const piece = complex.patterns
      .flatMap(p => p.pieces)
      .find(p => p.id === currentPieceId)

    if (piece) {
      piece.connectedPieceIds
        .filter(id => !visitedPieces.has(id))
        .forEach(id => queue.push(id))
    }
  }

  return connectedPieces
}

export function validateTrenchLength(
  trench: Trench,
  complex: BunkerComplex
): { valid: boolean, error?: string } {
  const maxLength = trench.isRoadCrossing
    ? BUNKER_CONSTANTS.TRENCH.MAX_LENGTH_ROAD_CROSSING
    : BUNKER_CONSTANTS.TRENCH.MAX_LENGTH_NORMAL

  if (trench.length > maxLength) {
    return {
      valid: false,
      error: `Trench length ${trench.length}m exceeds maximum ${maxLength}m ${trench.isRoadCrossing ? '(road crossing)' : '(normal)'}`
    }
  }

  return { valid: true }
}
