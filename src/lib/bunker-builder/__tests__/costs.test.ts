import { getPieceCost, calculateTotalCost } from '../costs'
import type { BunkerPiece } from '../types'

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

describe('getPieceCost', () => {
  describe('Bunker costs', () => {
    test('T1 bunker costs 0 materials', () => {
      const piece = createMockPiece({ tier: 1 })
      const cost = getPieceCost(piece)
      expect(cost.basicMaterials).toBe(0)
      expect(cost.concreteMaterials).toBe(0)
    })

    test('T2 bunker costs 100 basic materials', () => {
      const piece = createMockPiece({ tier: 2 })
      const cost = getPieceCost(piece)
      expect(cost.basicMaterials).toBe(100)
      expect(cost.concreteMaterials).toBe(0)
    })

    test('T3 bunker costs 15 concrete materials', () => {
      const piece = createMockPiece({ tier: 3 })
      const cost = getPieceCost(piece)
      expect(cost.basicMaterials).toBe(0)
      expect(cost.concreteMaterials).toBe(15)
    })
  })

  describe('Garrison costs', () => {
    test('T1 Rifle garrison costs 50 basic materials', () => {
      const piece = createMockPiece({
        tier: 1,
        garrison: { type: 'rifle', rotation: 0, tier: 1 }
      })
      const cost = getPieceCost(piece)
      expect(cost.basicMaterials).toBe(50)
      expect(cost.concreteMaterials).toBe(0)
    })

    test('T2 Rifle garrison costs 75 basic materials', () => {
      const piece = createMockPiece({
        tier: 2,
        garrison: { type: 'rifle', rotation: 0, tier: 2 }
      })
      const cost = getPieceCost(piece)
      expect(cost.basicMaterials).toBe(75)
      expect(cost.concreteMaterials).toBe(0)
    })

    test('T3 Rifle garrison costs 15 concrete materials', () => {
      const piece = createMockPiece({
        tier: 3,
        garrison: { type: 'rifle', rotation: 0, tier: 3 }
      })
      const cost = getPieceCost(piece)
      expect(cost.basicMaterials).toBe(0)
      expect(cost.concreteMaterials).toBe(15)
    })

    test('T1 MG garrison costs 75 basic materials', () => {
      const piece = createMockPiece({
        tier: 1,
        garrison: { type: 'mg', rotation: 0, tier: 1 }
      })
      const cost = getPieceCost(piece)
      expect(cost.basicMaterials).toBe(75)
    })

    test('T2 MG garrison costs 100 basic materials', () => {
      const piece = createMockPiece({
        tier: 2,
        garrison: { type: 'mg', rotation: 0, tier: 2 }
      })
      const cost = getPieceCost(piece)
      expect(cost.basicMaterials).toBe(100)
    })

    test('T3 MG garrison costs 15 concrete materials', () => {
      const piece = createMockPiece({
        tier: 3,
        garrison: { type: 'mg', rotation: 0, tier: 3 }
      })
      const cost = getPieceCost(piece)
      expect(cost.concreteMaterials).toBe(15)
    })

    test('T1 AT garrison costs 125 basic materials', () => {
      const piece = createMockPiece({
        tier: 1,
        garrison: { type: 'at', rotation: 0, tier: 1 }
      })
      const cost = getPieceCost(piece)
      expect(cost.basicMaterials).toBe(125)
    })

    test('T2 AT garrison costs 200 basic materials', () => {
      const piece = createMockPiece({
        tier: 2,
        garrison: { type: 'at', rotation: 0, tier: 2 }
      })
      const cost = getPieceCost(piece)
      expect(cost.basicMaterials).toBe(200)
    })

    test('T3 AT garrison costs 20 concrete materials', () => {
      const piece = createMockPiece({
        tier: 3,
        garrison: { type: 'at', rotation: 0, tier: 3 }
      })
      const cost = getPieceCost(piece)
      expect(cost.concreteMaterials).toBe(20)
    })

    test('T1 Artillery garrison costs 120 basic materials', () => {
      const piece = createMockPiece({
        tier: 1,
        garrison: { type: 'artillery', rotation: 0, tier: 1 }
      })
      const cost = getPieceCost(piece)
      expect(cost.basicMaterials).toBe(120)
    })

    test('T2 Artillery garrison costs 200 basic materials', () => {
      const piece = createMockPiece({
        tier: 2,
        garrison: { type: 'artillery', rotation: 0, tier: 2 }
      })
      const cost = getPieceCost(piece)
      expect(cost.basicMaterials).toBe(200)
    })

    test('T3 Artillery garrison costs 20 concrete materials', () => {
      const piece = createMockPiece({
        tier: 3,
        garrison: { type: 'artillery', rotation: 0, tier: 3 }
      })
      const cost = getPieceCost(piece)
      expect(cost.concreteMaterials).toBe(20)
    })

    test('T1 Observation garrison costs 75 basic materials', () => {
      const piece = createMockPiece({
        tier: 1,
        garrison: { type: 'observation', rotation: 0, tier: 1 }
      })
      const cost = getPieceCost(piece)
      expect(cost.basicMaterials).toBe(75)
    })

    test('T2 Observation garrison costs 125 basic materials', () => {
      const piece = createMockPiece({
        tier: 2,
        garrison: { type: 'observation', rotation: 0, tier: 2 }
      })
      const cost = getPieceCost(piece)
      expect(cost.basicMaterials).toBe(125)
    })

    test('T3 Observation garrison costs 10 concrete materials', () => {
      const piece = createMockPiece({
        tier: 3,
        garrison: { type: 'observation', rotation: 0, tier: 3 }
      })
      const cost = getPieceCost(piece)
      expect(cost.concreteMaterials).toBe(10)
    })
  })

  describe('Bunker Base costs', () => {
    test('T1 Bunker Base costs 300 basic materials', () => {
      const piece = createMockPiece({ tier: 1, isBase: true })
      const cost = getPieceCost(piece)
      expect(cost.basicMaterials).toBe(300)
    })

    test('T2 Bunker Base costs 100 basic materials (upgrade)', () => {
      const piece = createMockPiece({ tier: 2, isBase: true })
      const cost = getPieceCost(piece)
      expect(cost.basicMaterials).toBe(100)
    })

    test('T3 Bunker Base costs 25 concrete materials (upgrade)', () => {
      const piece = createMockPiece({ tier: 3, isBase: true })
      const cost = getPieceCost(piece)
      expect(cost.concreteMaterials).toBe(25)
    })
  })
})

describe('calculateTotalCost', () => {
  test('empty array costs 0', () => {
    const cost = calculateTotalCost([])
    expect(cost.basicMaterials).toBe(0)
    expect(cost.concreteMaterials).toBe(0)
  })

  test('single T2 bunker costs 100 BM', () => {
    const pieces = [createMockPiece({ tier: 2 })]
    const cost = calculateTotalCost(pieces)
    expect(cost.basicMaterials).toBe(100)
    expect(cost.concreteMaterials).toBe(0)
  })

  test('3xT2 bunkers + 1xT1 Rifle = 350 BM', () => {
    const pieces = [
      createMockPiece({ tier: 2 }),
      createMockPiece({ tier: 2 }),
      createMockPiece({ tier: 2 }),
      createMockPiece({ tier: 1, garrison: { type: 'rifle', rotation: 0, tier: 1 } })
    ]
    const cost = calculateTotalCost(pieces)
    expect(cost.basicMaterials).toBe(350)
  })

  test('mixed materials: 2xT2 bunker + 1xT3 bunker = 200 BM + 15 Concrete', () => {
    const pieces = [
      createMockPiece({ tier: 2 }),
      createMockPiece({ tier: 2 }),
      createMockPiece({ tier: 3 })
    ]
    const cost = calculateTotalCost(pieces)
    expect(cost.basicMaterials).toBe(200)
    expect(cost.concreteMaterials).toBe(15)
  })
})
