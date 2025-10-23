import type { BunkerPiece, BunkerPattern, PieceRotation } from '@/types/bunker-complex'

export const GRID_CELL_SIZE = 0.2

export interface GridPosition {
  x: number
  y: number
}

export interface WorldPosition {
  lat: number
  lng: number
}

export function gridToWorld(
  gridPos: GridPosition,
  patternCenter: WorldPosition,
  patternRotation: number
): WorldPosition {
  const rad = (patternRotation * Math.PI) / 180

  const cosRot = Math.cos(rad)
  const sinRot = Math.sin(rad)

  const scaledX = gridPos.x * GRID_CELL_SIZE
  const scaledY = gridPos.y * GRID_CELL_SIZE

  const rotatedX = scaledX * cosRot - scaledY * sinRot
  const rotatedY = scaledX * sinRot + scaledY * cosRot

  return {
    lat: patternCenter.lat + rotatedY,
    lng: patternCenter.lng + rotatedX
  }
}

export function worldToGrid(
  worldPos: WorldPosition,
  patternCenter: WorldPosition,
  patternRotation: number
): GridPosition {
  const deltaLat = worldPos.lat - patternCenter.lat
  const deltaLng = worldPos.lng - patternCenter.lng

  const rad = (-patternRotation * Math.PI) / 180

  const cosRot = Math.cos(rad)
  const sinRot = Math.sin(rad)

  const rotatedX = deltaLng * cosRot - deltaLat * sinRot
  const rotatedY = deltaLng * sinRot + deltaLat * cosRot

  return {
    x: Math.round(rotatedX / GRID_CELL_SIZE),
    y: Math.round(rotatedY / GRID_CELL_SIZE)
  }
}

export function isGridPositionOccupied(
  gridPos: GridPosition,
  pattern: BunkerPattern
): boolean {
  return pattern.pieces.some(
    piece => piece.gridPosition.x === gridPos.x && piece.gridPosition.y === gridPos.y
  )
}

export function getAdjacentGridPositions(gridPos: GridPosition): GridPosition[] {
  return [
    { x: gridPos.x, y: gridPos.y - 1 },
    { x: gridPos.x + 1, y: gridPos.y },
    { x: gridPos.x, y: gridPos.y + 1 },
    { x: gridPos.x - 1, y: gridPos.y }
  ]
}

export function canPiecesConnect(
  piece1: BunkerPiece,
  piece2: BunkerPiece
): { can: boolean, direction1?: 'north' | 'east' | 'south' | 'west', direction2?: 'north' | 'east' | 'south' | 'west' } {
  const dx = piece2.gridPosition.x - piece1.gridPosition.x
  const dy = piece2.gridPosition.y - piece1.gridPosition.y

  if (Math.abs(dx) + Math.abs(dy) !== 1) {
    return { can: false }
  }

  let direction1: 'north' | 'east' | 'south' | 'west'
  let direction2: 'north' | 'east' | 'south' | 'west'

  if (dy === -1) {
    direction1 = 'north'
    direction2 = 'south'
  } else if (dx === 1) {
    direction1 = 'east'
    direction2 = 'west'
  } else if (dy === 1) {
    direction1 = 'south'
    direction2 = 'north'
  } else {
    direction1 = 'west'
    direction2 = 'east'
  }

  const hasConnection1 = piece1.connectionPoints[direction1]
  const hasConnection2 = piece2.connectionPoints[direction2]

  if (!hasConnection1 || !hasConnection2) {
    return { can: false }
  }

  return { can: true, direction1, direction2 }
}

export function connectPieces(
  piece1: BunkerPiece,
  piece2: BunkerPiece
): boolean {
  const result = canPiecesConnect(piece1, piece2)

  if (!result.can || !result.direction1 || !result.direction2) {
    return false
  }

  if (!piece1.connectedPieceIds.includes(piece2.id)) {
    piece1.connectedPieceIds.push(piece2.id)
  }

  if (!piece2.connectedPieceIds.includes(piece1.id)) {
    piece2.connectedPieceIds.push(piece1.id)
  }

  return true
}

export function disconnectPieces(
  piece1: BunkerPiece,
  piece2: BunkerPiece
): void {
  piece1.connectedPieceIds = piece1.connectedPieceIds.filter(id => id !== piece2.id)
  piece2.connectedPieceIds = piece2.connectedPieceIds.filter(id => id !== piece1.id)
}

export function getNextAvailableGridPosition(
  pattern: BunkerPattern,
  preferredDirection: 'north' | 'east' | 'south' | 'west' = 'east'
): GridPosition {
  if (pattern.pieces.length === 0) {
    return { x: 0, y: 0 }
  }

  const lastPiece = pattern.pieces[pattern.pieces.length - 1]
  const adjacentPositions = getAdjacentGridPositions(lastPiece.gridPosition)

  const directionOrder = {
    north: [0, 1, 3, 2],
    east: [1, 2, 0, 3],
    south: [2, 3, 1, 0],
    west: [3, 0, 2, 1]
  }

  const order = directionOrder[preferredDirection]

  for (const index of order) {
    const pos = adjacentPositions[index]
    if (!isGridPositionOccupied(pos, pattern)) {
      return pos
    }
  }

  let searchRadius = 2
  while (searchRadius < 20) {
    for (let x = -searchRadius; x <= searchRadius; x++) {
      for (let y = -searchRadius; y <= searchRadius; y++) {
        if (Math.abs(x) === searchRadius || Math.abs(y) === searchRadius) {
          const pos = { x, y }
          if (!isGridPositionOccupied(pos, pattern)) {
            return pos
          }
        }
      }
    }
    searchRadius++
  }

  return { x: searchRadius, y: 0 }
}

export function autoConnectAdjacentPieces(pattern: BunkerPattern): number {
  let connectionsCreated = 0

  for (let i = 0; i < pattern.pieces.length; i++) {
    for (let j = i + 1; j < pattern.pieces.length; j++) {
      const piece1 = pattern.pieces[i]
      const piece2 = pattern.pieces[j]

      if (!piece1.connectedPieceIds.includes(piece2.id)) {
        const result = canPiecesConnect(piece1, piece2)
        if (result.can) {
          connectPieces(piece1, piece2)
          connectionsCreated++
        }
      }
    }
  }

  return connectionsCreated
}

export function getPatternBounds(pattern: BunkerPattern): {
  minX: number
  maxX: number
  minY: number
  maxY: number
} {
  if (pattern.pieces.length === 0) {
    return { minX: 0, maxX: 0, minY: 0, maxY: 0 }
  }

  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity

  pattern.pieces.forEach(piece => {
    minX = Math.min(minX, piece.gridPosition.x)
    maxX = Math.max(maxX, piece.gridPosition.x)
    minY = Math.min(minY, piece.gridPosition.y)
    maxY = Math.max(maxY, piece.gridPosition.y)
  })

  return { minX, maxX, minY, maxY }
}

export function rotateConnectionPoints(
  baseConnectionPoints: BunkerPiece['connectionPoints'],
  rotation: PieceRotation
): BunkerPiece['connectionPoints'] {
  if (rotation === 0) return baseConnectionPoints

  const rotations = rotation / 90
  let current = { ...baseConnectionPoints }

  for (let i = 0; i < rotations; i++) {
    current = {
      north: current.west,
      east: current.north,
      south: current.east,
      west: current.south
    }
  }

  return current
}
