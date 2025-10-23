import { findAdjacentPieces, connectPieces, updateNetworkIds } from '../connections'
import type { BunkerPiece } from '../types'

function createMockPiece(overrides: Partial<BunkerPiece> = {}): BunkerPiece {
  return {
    id: Math.random().toString(),
    type: 'bunker',
    position: { x: 0, y: 0 },
    rotation: 0,
    tier: 1,
    modifications: [],
    networkId: 'network-1',
    isBase: false,
    connections: [],
    health: 5000,
    maxHealth: 5000,
    isBreached: false,
    structuralIntegrityMultiplier: 0.97,
    ...overrides
  }
}

describe('findAdjacentPieces', () => {
  test('finds piece directly to the right', () => {
    const piece = createMockPiece({ id: '1', position: { x: 0, y: 0 } })
    const adjacent = createMockPiece({ id: '2', position: { x: 1, y: 0 } })
    const pieces = [piece, adjacent]

    const result = findAdjacentPieces(piece, pieces)

    expect(result).toContain(adjacent)
    expect(result).toHaveLength(1)
  })

  test('finds piece directly above', () => {
    const piece = createMockPiece({ id: '1', position: { x: 0, y: 0 } })
    const adjacent = createMockPiece({ id: '2', position: { x: 0, y: -1 } })
    const pieces = [piece, adjacent]

    const result = findAdjacentPieces(piece, pieces)

    expect(result).toContain(adjacent)
  })

  test('finds multiple adjacent pieces', () => {
    const piece = createMockPiece({ id: '1', position: { x: 5, y: 5 } })
    const right = createMockPiece({ id: '2', position: { x: 6, y: 5 } })
    const above = createMockPiece({ id: '3', position: { x: 5, y: 4 } })
    const below = createMockPiece({ id: '4', position: { x: 5, y: 6 } })
    const left = createMockPiece({ id: '5', position: { x: 4, y: 5 } })
    const pieces = [piece, right, above, below, left]

    const result = findAdjacentPieces(piece, pieces)

    expect(result).toHaveLength(4)
    expect(result).toContain(right)
    expect(result).toContain(above)
    expect(result).toContain(below)
    expect(result).toContain(left)
  })

  test('does not include diagonal pieces', () => {
    const piece = createMockPiece({ id: '1', position: { x: 0, y: 0 } })
    const diagonal = createMockPiece({ id: '2', position: { x: 1, y: 1 } })
    const pieces = [piece, diagonal]

    const result = findAdjacentPieces(piece, pieces)

    expect(result).toHaveLength(0)
  })

  test('does not include piece itself', () => {
    const piece = createMockPiece({ id: '1', position: { x: 0, y: 0 } })
    const pieces = [piece]

    const result = findAdjacentPieces(piece, pieces)

    expect(result).toHaveLength(0)
  })
})

describe('connectPieces', () => {
  test('adds bidirectional connections', () => {
    const piece1 = createMockPiece({ id: '1', position: { x: 0, y: 0 } })
    const piece2 = createMockPiece({ id: '2', position: { x: 1, y: 0 } })
    const pieces = [piece1, piece2]

    const result = connectPieces(pieces)

    expect(result[0].connections).toContain('2')
    expect(result[1].connections).toContain('1')
  })

  test('does not duplicate existing connections', () => {
    const piece1 = createMockPiece({ id: '1', position: { x: 0, y: 0 }, connections: ['2'] })
    const piece2 = createMockPiece({ id: '2', position: { x: 1, y: 0 }, connections: ['1'] })
    const pieces = [piece1, piece2]

    const result = connectPieces(pieces)

    expect(result[0].connections).toEqual(['2'])
    expect(result[1].connections).toEqual(['1'])
  })

  test('connects multiple adjacent pieces', () => {
    const piece1 = createMockPiece({ id: '1', position: { x: 0, y: 0 } })
    const piece2 = createMockPiece({ id: '2', position: { x: 1, y: 0 } })
    const piece3 = createMockPiece({ id: '3', position: { x: 2, y: 0 } })
    const pieces = [piece1, piece2, piece3]

    const result = connectPieces(pieces)

    expect(result[0].connections).toEqual(['2'])
    expect(result[1].connections).toHaveLength(2)
    expect(result[1].connections).toContain('1')
    expect(result[1].connections).toContain('3')
    expect(result[2].connections).toEqual(['2'])
  })
})

describe('updateNetworkIds', () => {
  test('assigns same networkId to connected pieces', () => {
    const piece1 = createMockPiece({ id: '1', position: { x: 0, y: 0 }, connections: ['2'] })
    const piece2 = createMockPiece({ id: '2', position: { x: 1, y: 0 }, connections: ['1'] })
    const pieces = [piece1, piece2]

    const result = updateNetworkIds(pieces)

    expect(result[0].networkId).toBe(result[1].networkId)
  })

  test('assigns different networkIds to separate groups', () => {
    const piece1 = createMockPiece({ id: '1', position: { x: 0, y: 0 }, connections: ['2'] })
    const piece2 = createMockPiece({ id: '2', position: { x: 1, y: 0 }, connections: ['1'] })
    const piece3 = createMockPiece({ id: '3', position: { x: 10, y: 10 }, connections: ['4'] })
    const piece4 = createMockPiece({ id: '4', position: { x: 11, y: 10 }, connections: ['3'] })
    const pieces = [piece1, piece2, piece3, piece4]

    const result = updateNetworkIds(pieces)

    expect(result[0].networkId).toBe(result[1].networkId)
    expect(result[2].networkId).toBe(result[3].networkId)
    expect(result[0].networkId).not.toBe(result[2].networkId)
  })

  test('handles complex connected network', () => {
    const piece1 = createMockPiece({ id: '1', position: { x: 0, y: 0 }, connections: ['2'] })
    const piece2 = createMockPiece({ id: '2', position: { x: 1, y: 0 }, connections: ['1', '3'] })
    const piece3 = createMockPiece({ id: '3', position: { x: 2, y: 0 }, connections: ['2', '4'] })
    const piece4 = createMockPiece({ id: '4', position: { x: 2, y: 1 }, connections: ['3'] })
    const pieces = [piece1, piece2, piece3, piece4]

    const result = updateNetworkIds(pieces)

    const networkId = result[0].networkId
    expect(result.every(p => p.networkId === networkId)).toBe(true)
  })

  test('isolated piece gets unique networkId', () => {
    const piece = createMockPiece({ id: '1', position: { x: 0, y: 0 } })
    const pieces = [piece]

    const result = updateNetworkIds(pieces)

    expect(result[0].networkId).toBeTruthy()
  })
})
