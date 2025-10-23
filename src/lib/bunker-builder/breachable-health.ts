import type { BunkerNetwork, BunkerPiece, BreachableHealthResult, BunkerPieceType, GarrisonType, BunkerModification } from './types'

export const PIECE_MULTIPLIERS: Record<string, number> = {
  bunker: 0.97,
  bunker_corner: 0.97,

  rifle: 0.86,
  mg: 0.86,
  at: 0.82,
  artillery: 0.82,
  observation: 0.86,

  artillery_shelter: 0.82,
  fire_prevention: 0.97,
  tripod_mount: 1.0,

  bunker_base: 0.7
}

export function getPieceMultiplier(piece: BunkerPiece): number {
  let multiplier = 1.0

  if (piece.garrison) {
    multiplier = PIECE_MULTIPLIERS[piece.garrison.type]
  } else {
    multiplier = PIECE_MULTIPLIERS[piece.type]
  }

  for (const mod of piece.modifications) {
    multiplier *= PIECE_MULTIPLIERS[mod]
  }

  if (piece.isBase) {
    multiplier *= PIECE_MULTIPLIERS.bunker_base
  }

  return multiplier
}

function countTotalEdges(network: BunkerNetwork): number {
  const totalPossibleEdges = network.pieces.reduce((sum, piece) => {
    const edgesPerPiece = piece.type === 'bunker' ? 4 : 3
    return sum + edgesPerPiece
  }, 0)

  const interiorEdges = countInteriorEdges(network)

  return totalPossibleEdges - interiorEdges
}

function countInteriorEdges(network: BunkerNetwork): number {
  let count = 0
  for (const piece of network.pieces) {
    count += piece.connections.length
  }
  return count / 2
}

function countNonGarrisonInteriorEdges(network: BunkerNetwork): number {
  let count = 0

  for (const piece of network.pieces) {
    for (const connId of piece.connections) {
      const connectedPiece = network.pieces.find(p => p.id === connId)

      if (piece.garrison && connectedPiece?.garrison) {
        continue
      }

      count++
    }
  }

  return count / 2
}

export function calculateBreachableHealth(network: BunkerNetwork): BreachableHealthResult {
  let siBase = 1.0

  for (const piece of network.pieces) {
    siBase *= getPieceMultiplier(piece)
  }

  const totalEdges = countTotalEdges(network)
  const interiorEdges = countInteriorEdges(network)
  const goodInteriorEdges = countNonGarrisonInteriorEdges(network)

  let compactnessBonus = totalEdges > 0 ? 0.15 * (goodInteriorEdges / totalEdges) : 0
  compactnessBonus = Math.min(compactnessBonus, siBase)

  const structuralIntegrity = siBase + compactnessBonus

  const breachableHealthPercent = 1 - structuralIntegrity
  const breachableHealthThreshold = network.totalMaxHealth * breachableHealthPercent

  return {
    structuralIntegrity,
    breachableHealthPercent,
    breachableHealthThreshold,
    compactnessBonus,
    siBase,
    interiorEdges,
    totalEdges,
    goodInteriorEdges
  }
}
