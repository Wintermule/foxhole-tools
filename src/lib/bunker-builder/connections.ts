import type { BunkerPiece } from './types'

export function findAdjacentPieces(piece: BunkerPiece, allPieces: BunkerPiece[]): BunkerPiece[] {
  const adjacent: BunkerPiece[] = []

  for (const other of allPieces) {
    if (other.id === piece.id) continue

    const dx = Math.abs(other.position.x - piece.position.x)
    const dy = Math.abs(other.position.y - piece.position.y)

    if ((dx === 1 && dy === 0) || (dx === 0 && dy === 1)) {
      adjacent.push(other)
    }
  }

  return adjacent
}

export function connectPieces(pieces: BunkerPiece[]): BunkerPiece[] {
  return pieces.map(piece => {
    const adjacent = findAdjacentPieces(piece, pieces)

    const newConnections = [...piece.connections]

    for (const adj of adjacent) {
      if (!newConnections.includes(adj.id)) {
        newConnections.push(adj.id)
      }
    }

    return {
      ...piece,
      connections: newConnections
    }
  })
}

export function updateNetworkIds(pieces: BunkerPiece[]): BunkerPiece[] {
  const visited = new Set<string>()
  const networks: Map<string, string> = new Map()

  function assignNetworkId(pieceId: string, networkId: string) {
    if (visited.has(pieceId)) return

    visited.add(pieceId)
    networks.set(pieceId, networkId)

    const piece = pieces.find(p => p.id === pieceId)
    if (!piece) return

    for (const connectedId of piece.connections) {
      assignNetworkId(connectedId, networkId)
    }
  }

  for (const piece of pieces) {
    if (!visited.has(piece.id)) {
      const networkId = `network-${piece.id}`
      assignNetworkId(piece.id, networkId)
    }
  }

  return pieces.map(piece => ({
    ...piece,
    networkId: networks.get(piece.id) || `network-${piece.id}`
  }))
}
