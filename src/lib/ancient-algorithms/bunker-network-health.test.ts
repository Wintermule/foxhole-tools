/**
 * Bunker Network Health Calculator - Test Suite
 *
 * Tests the structural integrity and health calculation algorithms
 * based on Foxhole Wiki mechanics.
 *
 * Source: https://foxhole.wiki.gg/wiki/Bunker_Network
 * Mathematical Model: SI = ∏(piece_multipliers) + compactness_bonus
 */

import {
  BunkerPiece,
  BunkerConnection,
  StructureType,
  calculateStructuralIntegrity,
  calculateNetworkHealth,
  calculateCompactnessBonus,
  getStructureMultiplier,
  getStructureBaseHP,
  getTierHealthLimit,
} from './bunker-network-health'

describe('Bunker Network Health Calculator', () => {
  describe('getStructureMultiplier', () => {
    it('returns correct multiplier for standard bunker', () => {
      expect(getStructureMultiplier(StructureType.BUNKER)).toBe(0.97)
    })

    it('returns correct multiplier for rifle garrison', () => {
      expect(getStructureMultiplier(StructureType.RIFLE_GARRISON)).toBe(0.86)
    })

    it('returns correct multiplier for MG garrison', () => {
      expect(getStructureMultiplier(StructureType.MG_GARRISON)).toBe(0.89)
    })

    it('returns correct multiplier for AT garrison', () => {
      expect(getStructureMultiplier(StructureType.AT_GARRISON)).toBe(0.82)
    })

    it('returns correct multiplier for bunker base', () => {
      expect(getStructureMultiplier(StructureType.BUNKER_BASE)).toBe(0.70)
    })

    it('returns correct multiplier for storm cannon', () => {
      expect(getStructureMultiplier(StructureType.STORM_CANNON)).toBe(0.65)
    })
  })

  describe('getStructureBaseHP', () => {
    it('returns correct HP for T1 bunker', () => {
      expect(getStructureBaseHP(StructureType.BUNKER, 1)).toBe(750)
    })

    it('returns correct HP for T2 bunker', () => {
      expect(getStructureBaseHP(StructureType.BUNKER, 2)).toBe(2000)
    })

    it('returns correct HP for T3 bunker', () => {
      expect(getStructureBaseHP(StructureType.BUNKER, 3)).toBe(3750)
    })

    it('returns correct HP for T1 rifle garrison', () => {
      expect(getStructureBaseHP(StructureType.RIFLE_GARRISON, 1)).toBe(750)
    })

    it('returns correct HP for T2 MG garrison', () => {
      expect(getStructureBaseHP(StructureType.MG_GARRISON, 2)).toBe(2250)
    })

    it('returns correct HP for T3 AT garrison', () => {
      expect(getStructureBaseHP(StructureType.AT_GARRISON, 3)).toBe(3450)
    })

    it('returns correct HP for T1 bunker base', () => {
      expect(getStructureBaseHP(StructureType.BUNKER_BASE, 1)).toBe(1500)
    })
  })

  describe('getTierHealthLimit', () => {
    it('returns 2.5x for tier 1', () => {
      expect(getTierHealthLimit(1)).toBe(2.5)
    })

    it('returns 7.5x for tier 2', () => {
      expect(getTierHealthLimit(2)).toBe(7.5)
    })

    it('returns 43x for tier 3', () => {
      expect(getTierHealthLimit(3)).toBe(43)
    })
  })

  describe('calculateCompactnessBonus', () => {
    it('returns 0 for single piece (no connections)', () => {
      const pieces: BunkerPiece[] = [
        { id: '1', type: StructureType.BUNKER, tier: 1, x: 0, y: 0 }
      ]
      const connections: BunkerConnection[] = []

      expect(calculateCompactnessBonus(pieces, connections)).toBe(0)
    })

    it('calculates bonus for linear 2-piece network', () => {
      const pieces: BunkerPiece[] = [
        { id: '1', type: StructureType.BUNKER, tier: 1, x: 0, y: 0 },
        { id: '2', type: StructureType.BUNKER, tier: 1, x: 8, y: 0 }
      ]
      const connections: BunkerConnection[] = [
        { from: '1', to: '2' }
      ]

      const bonus = calculateCompactnessBonus(pieces, connections)
      expect(bonus).toBeGreaterThanOrEqual(0)
      expect(bonus).toBeLessThanOrEqual(0.15)
    })

    it('calculates higher bonus for square 4-piece network', () => {
      const pieces: BunkerPiece[] = [
        { id: '1', type: StructureType.BUNKER, tier: 1, x: 0, y: 0 },
        { id: '2', type: StructureType.BUNKER, tier: 1, x: 8, y: 0 },
        { id: '3', type: StructureType.BUNKER, tier: 1, x: 8, y: 8 },
        { id: '4', type: StructureType.BUNKER, tier: 1, x: 0, y: 8 }
      ]
      const connections: BunkerConnection[] = [
        { from: '1', to: '2' },
        { from: '2', to: '3' },
        { from: '3', to: '4' },
        { from: '4', to: '1' }
      ]

      const bonus = calculateCompactnessBonus(pieces, connections)
      expect(bonus).toBeGreaterThan(0)
      expect(bonus).toBeLessThanOrEqual(0.15)
    })

    it('bonus never exceeds 0.15', () => {
      const pieces: BunkerPiece[] = Array.from({ length: 20 }, (_, i) => ({
        id: String(i),
        type: StructureType.BUNKER,
        tier: 1,
        x: (i % 5) * 8,
        y: Math.floor(i / 5) * 8
      }))

      const connections: BunkerConnection[] = []
      for (let i = 0; i < pieces.length - 1; i++) {
        connections.push({ from: String(i), to: String(i + 1) })
      }

      const bonus = calculateCompactnessBonus(pieces, connections)
      expect(bonus).toBeLessThanOrEqual(0.15)
    })
  })

  describe('calculateStructuralIntegrity', () => {
    it('returns 1.0 for single piece', () => {
      const pieces: BunkerPiece[] = [
        { id: '1', type: StructureType.BUNKER, tier: 1, x: 0, y: 0 }
      ]
      const connections: BunkerConnection[] = []

      expect(calculateStructuralIntegrity(pieces, connections)).toBe(1.0)
    })

    it('calculates SI for 2-piece network', () => {
      const pieces: BunkerPiece[] = [
        { id: '1', type: StructureType.BUNKER, tier: 1, x: 0, y: 0 },
        { id: '2', type: StructureType.BUNKER, tier: 1, x: 8, y: 0 }
      ]
      const connections: BunkerConnection[] = [
        { from: '1', to: '2' }
      ]

      const si = calculateStructuralIntegrity(pieces, connections)
      const expectedProduct = 0.97 * 0.97
      const compactnessBonus = calculateCompactnessBonus(pieces, connections)

      expect(si).toBeCloseTo(expectedProduct + compactnessBonus, 4)
    })

    it('SI decreases with more pieces (multipliers < 1)', () => {
      const twoPS: BunkerPiece[] = [
        { id: '1', type: StructureType.BUNKER, tier: 1, x: 0, y: 0 },
        { id: '2', type: StructureType.BUNKER, tier: 1, x: 8, y: 0 }
      ]
      const twoC: BunkerConnection[] = [{ from: '1', to: '2' }]

      const threePS: BunkerPiece[] = [
        ...twoPS,
        { id: '3', type: StructureType.BUNKER, tier: 1, x: 16, y: 0 }
      ]
      const threeC: BunkerConnection[] = [
        ...twoC,
        { from: '2', to: '3' }
      ]

      const si2 = calculateStructuralIntegrity(twoPS, twoC)
      const si3 = calculateStructuralIntegrity(threePS, threeC)

      expect(si3).toBeLessThan(si2)
    })

    it('SI is between 0 and 1', () => {
      const pieces: BunkerPiece[] = Array.from({ length: 10 }, (_, i) => ({
        id: String(i),
        type: StructureType.BUNKER,
        tier: 1,
        x: i * 8,
        y: 0
      }))

      const connections: BunkerConnection[] = []
      for (let i = 0; i < pieces.length - 1; i++) {
        connections.push({ from: String(i), to: String(i + 1) })
      }

      const si = calculateStructuralIntegrity(pieces, connections)
      expect(si).toBeGreaterThan(0)
      expect(si).toBeLessThanOrEqual(1)
    })

    it('bunker base greatly decreases SI (0.7 multiplier)', () => {
      const withoutBase: BunkerPiece[] = [
        { id: '1', type: StructureType.BUNKER, tier: 1, x: 0, y: 0 },
        { id: '2', type: StructureType.BUNKER, tier: 1, x: 8, y: 0 }
      ]
      const withoutBaseC: BunkerConnection[] = [{ from: '1', to: '2' }]

      const withBase: BunkerPiece[] = [
        ...withoutBase,
        { id: '3', type: StructureType.BUNKER_BASE, tier: 1, x: 16, y: 0 }
      ]
      const withBaseC: BunkerConnection[] = [
        ...withoutBaseC,
        { from: '2', to: '3' }
      ]

      const si1 = calculateStructuralIntegrity(withoutBase, withoutBaseC)
      const si2 = calculateStructuralIntegrity(withBase, withBaseC)

      expect(si2).toBeLessThan(si1)
      expect(si2 / si1).toBeLessThan(0.8)
    })
  })

  describe('calculateNetworkHealth', () => {
    it('returns base HP for single piece', () => {
      const pieces: BunkerPiece[] = [
        { id: '1', type: StructureType.BUNKER, tier: 1, x: 0, y: 0 }
      ]
      const connections: BunkerConnection[] = []

      const health = calculateNetworkHealth(pieces, connections)
      expect(health).toBe(750)
    })

    it('calculates network health for 2-piece network', () => {
      const pieces: BunkerPiece[] = [
        { id: '1', type: StructureType.BUNKER, tier: 1, x: 0, y: 0 },
        { id: '2', type: StructureType.BUNKER, tier: 1, x: 8, y: 0 }
      ]
      const connections: BunkerConnection[] = [
        { from: '1', to: '2' }
      ]

      const health = calculateNetworkHealth(pieces, connections)
      const si = calculateStructuralIntegrity(pieces, connections)
      const expectedHealth = (750 + 750) * si

      expect(health).toBeCloseTo(expectedHealth, 2)
    })

    it('T1 network never exceeds 2.5x single piece health', () => {
      const singlePieceHP = 750
      const maxT1Health = singlePieceHP * 2.5

      const pieces: BunkerPiece[] = Array.from({ length: 40 }, (_, i) => ({
        id: String(i),
        type: StructureType.BUNKER,
        tier: 1,
        x: (i % 8) * 8,
        y: Math.floor(i / 8) * 8
      }))

      const connections: BunkerConnection[] = []
      for (let i = 0; i < pieces.length - 1; i++) {
        connections.push({ from: String(i), to: String(i + 1) })
      }

      const health = calculateNetworkHealth(pieces, connections)
      expect(health).toBeLessThanOrEqual(maxT1Health)
    })

    it('T2 network never exceeds 7.5x single piece health', () => {
      const singlePieceHP = 2000
      const maxT2Health = singlePieceHP * 7.5

      const pieces: BunkerPiece[] = Array.from({ length: 40 }, (_, i) => ({
        id: String(i),
        type: StructureType.BUNKER,
        tier: 2,
        x: (i % 8) * 8,
        y: Math.floor(i / 8) * 8
      }))

      const connections: BunkerConnection[] = []
      for (let i = 0; i < pieces.length - 1; i++) {
        connections.push({ from: String(i), to: String(i + 1) })
      }

      const health = calculateNetworkHealth(pieces, connections)
      expect(health).toBeLessThanOrEqual(maxT2Health)
    })

    it('T3 network never exceeds 43x single piece health', () => {
      const singlePieceHP = 3750
      const maxT3Health = singlePieceHP * 43

      const pieces: BunkerPiece[] = Array.from({ length: 40 }, (_, i) => ({
        id: String(i),
        type: StructureType.BUNKER,
        tier: 3,
        x: (i % 8) * 8,
        y: Math.floor(i / 8) * 8
      }))

      const connections: BunkerConnection[] = []
      for (let i = 0; i < pieces.length - 1; i++) {
        connections.push({ from: String(i), to: String(i + 1) })
      }

      const health = calculateNetworkHealth(pieces, connections)
      expect(health).toBeLessThanOrEqual(maxT3Health)
    })

    it('mixed tier network uses highest tier for limit', () => {
      const pieces: BunkerPiece[] = [
        { id: '1', type: StructureType.BUNKER, tier: 1, x: 0, y: 0 },
        { id: '2', type: StructureType.BUNKER, tier: 2, x: 8, y: 0 },
        { id: '3', type: StructureType.BUNKER, tier: 3, x: 16, y: 0 }
      ]
      const connections: BunkerConnection[] = [
        { from: '1', to: '2' },
        { from: '2', to: '3' }
      ]

      const health = calculateNetworkHealth(pieces, connections)
      const maxT3HealthForHighestPiece = 3750 * 43

      expect(health).toBeLessThanOrEqual(maxT3HealthForHighestPiece)
    })

    it('different structure types use their correct HP', () => {
      const pieces: BunkerPiece[] = [
        { id: '1', type: StructureType.RIFLE_GARRISON, tier: 1, x: 0, y: 0 },
        { id: '2', type: StructureType.MG_GARRISON, tier: 1, x: 8, y: 0 },
        { id: '3', type: StructureType.AT_GARRISON, tier: 1, x: 16, y: 0 }
      ]
      const connections: BunkerConnection[] = [
        { from: '1', to: '2' },
        { from: '2', to: '3' }
      ]

      const health = calculateNetworkHealth(pieces, connections)
      const totalBaseHP = 750 + 900 + 650
      const si = calculateStructuralIntegrity(pieces, connections)
      const expectedHealth = totalBaseHP * si

      expect(health).toBeCloseTo(expectedHealth, 2)
    })
  })
})
