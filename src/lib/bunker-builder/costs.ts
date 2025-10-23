import type { BunkerPiece, MaterialCost } from './types'

export function getPieceCost(piece: BunkerPiece): MaterialCost {
  const cost: MaterialCost = {
    basicMaterials: 0,
    concreteMaterials: 0
  }

  if (piece.isBase) {
    if (piece.tier === 1) {
      cost.basicMaterials = 300
    } else if (piece.tier === 2) {
      cost.basicMaterials = 100
    } else if (piece.tier === 3) {
      cost.concreteMaterials = 25
    }
    return cost
  }

  if (piece.garrison) {
    const { type, tier } = piece.garrison

    if (type === 'rifle') {
      if (tier === 1) {
        cost.basicMaterials = 50
      } else if (tier === 2) {
        cost.basicMaterials = 75
      } else if (tier === 3) {
        cost.concreteMaterials = 15
      }
    } else if (type === 'mg') {
      if (tier === 1) {
        cost.basicMaterials = 75
      } else if (tier === 2) {
        cost.basicMaterials = 100
      } else if (tier === 3) {
        cost.concreteMaterials = 15
      }
    } else if (type === 'at') {
      if (tier === 1) {
        cost.basicMaterials = 125
      } else if (tier === 2) {
        cost.basicMaterials = 200
      } else if (tier === 3) {
        cost.concreteMaterials = 20
      }
    } else if (type === 'artillery') {
      if (tier === 1) {
        cost.basicMaterials = 120
      } else if (tier === 2) {
        cost.basicMaterials = 200
      } else if (tier === 3) {
        cost.concreteMaterials = 20
      }
    } else if (type === 'observation') {
      if (tier === 1) {
        cost.basicMaterials = 75
      } else if (tier === 2) {
        cost.basicMaterials = 125
      } else if (tier === 3) {
        cost.concreteMaterials = 10
      }
    }
    return cost
  }

  if (piece.tier === 2) {
    cost.basicMaterials = 100
  } else if (piece.tier === 3) {
    cost.concreteMaterials = 15
  }

  return cost
}

export function calculateTotalCost(pieces: BunkerPiece[]): MaterialCost {
  return pieces.reduce(
    (total, piece) => {
      const pieceCost = getPieceCost(piece)
      return {
        basicMaterials: total.basicMaterials + pieceCost.basicMaterials,
        concreteMaterials: total.concreteMaterials + pieceCost.concreteMaterials
      }
    },
    { basicMaterials: 0, concreteMaterials: 0 }
  )
}
