import { calculateBreachableHealth, getPieceMultiplier, PIECE_MULTIPLIERS } from '../breachable-health'
import type { BunkerNetwork, BunkerPiece } from '../types'

function createMockPiece(overrides: Partial<BunkerPiece> = {}): BunkerPiece {
  return {
    id: Math.random().toString(),
    type: 'bunker',
    position: { x: 0, y: 0 },
    rotation: 0,
    tier: 1,
    modifications: [],
    networkId: 'test-network',
    isBase: false,
    connections: [],
    health: 5000,
    maxHealth: 5000,
    isBreached: false,
    structuralIntegrityMultiplier: 0.97,
    ...overrides
  }
}

function createMockNetwork(pieces: BunkerPiece[]): BunkerNetwork {
  const totalMaxHealth = pieces.reduce((sum, p) => sum + p.maxHealth, 0)
  return {
    id: 'test-network',
    pieces,
    baseId: null,
    totalMaxHealth,
    totalHealth: totalMaxHealth,
    structuralIntegrity: 0,
    breachableHealthPercent: 0,
    breachableHealthThreshold: 0,
    compactnessBonus: 0,
    interiorEdges: 0,
    totalEdges: 0,
    totalCost: {
      basicMaterials: 0,
      concreteMaterials: 0
    },
    pieceCount: pieces.length
  }
}

describe('getPieceMultiplier', () => {
  test('base bunker piece has 0.97 multiplier', () => {
    const piece = createMockPiece({ type: 'bunker' })
    expect(getPieceMultiplier(piece)).toBe(0.97)
  })

  test('bunker corner has 0.97 multiplier', () => {
    const piece = createMockPiece({ type: 'bunker_corner' })
    expect(getPieceMultiplier(piece)).toBe(0.97)
  })

  test('rifle garrison replaces base with 0.86 multiplier', () => {
    const piece = createMockPiece({
      garrison: { type: 'rifle', rotation: 0, tier: 1 }
    })
    expect(getPieceMultiplier(piece)).toBe(0.86)
  })

  test('bunker base adds 0.7 multiplier', () => {
    const piece = createMockPiece({ isBase: true })
    expect(getPieceMultiplier(piece)).toBeCloseTo(0.97 * 0.7, 5)
  })

  test('multiple modifications stack multiplicatively', () => {
    const piece = createMockPiece({
      garrison: { type: 'at', rotation: 0, tier: 1 },
      modifications: ['artillery_shelter'],
      isBase: true
    })
    expect(getPieceMultiplier(piece)).toBeCloseTo(0.82 * 0.82 * 0.7, 5)
  })
})

describe('calculateBreachableHealth', () => {
  test('example from wiki: Rifle - Bunker - AT garrison', () => {
    const piece1 = createMockPiece({
      id: '1',
      garrison: { type: 'rifle', rotation: 0, tier: 1 },
      connections: ['2']
    })
    const piece2 = createMockPiece({
      id: '2',
      connections: ['1', '3']
    })
    const piece3 = createMockPiece({
      id: '3',
      garrison: { type: 'at', rotation: 0, tier: 1 },
      connections: ['2']
    })

    const network = createMockNetwork([piece1, piece2, piece3])

    const result = calculateBreachableHealth(network)

    expect(result.siBase).toBeCloseTo(0.86 * 0.97 * 0.82, 5)

    expect(result.totalEdges).toBe(10)

    expect(result.interiorEdges).toBe(2)

    expect(result.goodInteriorEdges).toBe(2)

    expect(result.compactnessBonus).toBeCloseTo(0.15 * (2 / 10), 5)

    expect(result.structuralIntegrity).toBeCloseTo(0.714, 3)

    expect(result.breachableHealthPercent).toBeCloseTo(0.286, 3)
  })

  test('single piece has no compactness bonus', () => {
    const piece = createMockPiece()
    const network = createMockNetwork([piece])

    const result = calculateBreachableHealth(network)

    expect(result.siBase).toBe(0.97)
    expect(result.compactnessBonus).toBe(0)
    expect(result.structuralIntegrity).toBe(0.97)
  })

  test('adjacent garrisons reduce compactness bonus', () => {
    const piece1 = createMockPiece({
      id: '1',
      garrison: { type: 'mg', rotation: 0, tier: 1 },
      connections: ['2']
    })
    const piece2 = createMockPiece({
      id: '2',
      garrison: { type: 'at', rotation: 0, tier: 1 },
      connections: ['1']
    })

    const network = createMockNetwork([piece1, piece2])
    const result = calculateBreachableHealth(network)

    expect(result.goodInteriorEdges).toBe(0)
  })

  test('compactness bonus cannot exceed SI base', () => {
    const pieces = Array.from({ length: 2 }, (_, i) =>
      createMockPiece({
        id: `${i}`,
        connections: i === 0 ? ['1'] : ['0']
      })
    )

    const network = createMockNetwork(pieces)
    const result = calculateBreachableHealth(network)

    expect(result.compactnessBonus).toBeLessThanOrEqual(result.siBase)
  })

  test('breachable health threshold scales with total health', () => {
    const piece1 = createMockPiece({ id: '1', connections: ['2'], maxHealth: 10000 })
    const piece2 = createMockPiece({ id: '2', connections: ['1'], maxHealth: 10000 })

    const network = createMockNetwork([piece1, piece2])
    network.totalMaxHealth = 20000

    const result = calculateBreachableHealth(network)

    expect(result.breachableHealthThreshold).toBe(
      20000 * result.breachableHealthPercent
    )
  })
})
