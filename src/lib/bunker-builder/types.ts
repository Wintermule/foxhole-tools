export type BunkerPieceType = 'bunker' | 'bunker_corner'

export type BunkerVariant = 'standard' | 'bunker_base' | 'observation' | 'medical'

export type GarrisonType = 'rifle' | 'mg' | 'at' | 'artillery' | 'observation'

export type BunkerModification = 'artillery_shelter' | 'fire_prevention' | 'tripod_mount'

export interface Garrison {
  type: GarrisonType
  rotation: number
  tier: 1 | 2 | 3
}

export interface BunkerPiece {
  id: string
  type: BunkerPieceType
  variant?: BunkerVariant
  position: { x: number; y: number }
  rotation: 0 | 90 | 180 | 270
  tier: 1 | 2 | 3

  garrison?: Garrison
  modifications: BunkerModification[]

  networkId: string
  isBase: boolean
  connections: string[]

  health: number
  maxHealth: number

  isBreached: boolean
  structuralIntegrityMultiplier: number
}

export interface MaterialCost {
  basicMaterials: number
  concreteMaterials: number
}

export interface BunkerNetwork {
  id: string
  pieces: BunkerPiece[]
  baseId: string | null

  totalMaxHealth: number
  totalHealth: number

  structuralIntegrity: number
  breachableHealthPercent: number
  breachableHealthThreshold: number

  compactnessBonus: number
  interiorEdges: number
  totalEdges: number

  totalCost: MaterialCost
  pieceCount: number
}

export interface BreachableHealthResult {
  structuralIntegrity: number
  breachableHealthPercent: number
  breachableHealthThreshold: number
  compactnessBonus: number
  siBase: number
  interiorEdges: number
  totalEdges: number
  goodInteriorEdges: number
}
