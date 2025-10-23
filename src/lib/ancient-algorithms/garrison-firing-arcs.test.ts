/**
 * Garrison Firing Arc Calculator - Test Suite
 *
 * Tests geometric calculations for garrison firing arcs and coverage analysis.
 *
 * Source: https://foxhole.wiki.gg/wiki/Garrison
 * Mathematical Model: Pure geometry from first principles
 */

import {
  GarrisonType,
  GarrisonArc,
  calculateFiringArc,
  isPointInArc,
  calculateArcIntersection,
  calculateCoverageAtPoint,
  calculateNightVisionRange,
  getGarrisonRange,
  getGarrisonArcDegrees,
  getRetaliationRange,
} from './garrison-firing-arcs'

describe('Garrison Firing Arc Calculator', () => {
  describe('getGarrisonRange', () => {
    it('returns 26m for rifle garrison', () => {
      expect(getGarrisonRange(GarrisonType.RIFLE)).toBe(26)
    })

    it('returns 31.5m for MG garrison', () => {
      expect(getGarrisonRange(GarrisonType.MG)).toBe(31.5)
    })

    it('returns 28m for AT garrison', () => {
      expect(getGarrisonRange(GarrisonType.AT)).toBe(28)
    })
  })

  describe('getGarrisonArcDegrees', () => {
    it('returns 360° for rifle garrison', () => {
      expect(getGarrisonArcDegrees(GarrisonType.RIFLE)).toBe(360)
    })

    it('returns 90° for MG garrison', () => {
      expect(getGarrisonArcDegrees(GarrisonType.MG)).toBe(90)
    })

    it('returns 180° for AT garrison', () => {
      expect(getGarrisonArcDegrees(GarrisonType.AT)).toBe(180)
    })

    it('returns 120° for artillery garrison', () => {
      expect(getGarrisonArcDegrees(GarrisonType.ARTILLERY)).toBe(120)
    })

    it('returns 360° for coastal gun', () => {
      expect(getGarrisonArcDegrees(GarrisonType.COASTAL)).toBe(360)
    })
  })

  describe('getRetaliationRange', () => {
    it('returns 43m for rifle garrison', () => {
      expect(getRetaliationRange(GarrisonType.RIFLE)).toBe(43)
    })

    it('returns 43m for MG garrison', () => {
      expect(getRetaliationRange(GarrisonType.MG)).toBe(43)
    })

    it('returns 58m for AT garrison', () => {
      expect(getRetaliationRange(GarrisonType.AT)).toBe(58)
    })

    it('returns 600m for artillery garrison', () => {
      expect(getRetaliationRange(GarrisonType.ARTILLERY)).toBe(600)
    })

    it('returns 200m for coastal gun', () => {
      expect(getRetaliationRange(GarrisonType.COASTAL)).toBe(200)
    })
  })

  describe('calculateFiringArc', () => {
    it('creates full circle for rifle garrison', () => {
      const arc = calculateFiringArc({
        type: GarrisonType.RIFLE,
        x: 0,
        y: 0,
        rotation: 0,
      })

      expect(arc.type).toBe(GarrisonType.RIFLE)
      expect(arc.centerX).toBe(0)
      expect(arc.centerY).toBe(0)
      expect(arc.range).toBe(26)
      expect(arc.startAngle).toBe(-180)
      expect(arc.endAngle).toBe(180)
    })

    it('creates 90° arc for MG garrison with rotation', () => {
      const arc = calculateFiringArc({
        type: GarrisonType.MG,
        x: 10,
        y: 20,
        rotation: 45,
      })

      expect(arc.type).toBe(GarrisonType.MG)
      expect(arc.centerX).toBe(10)
      expect(arc.centerY).toBe(20)
      expect(arc.range).toBe(31.5)
      expect(arc.startAngle).toBe(0)
      expect(arc.endAngle).toBe(90)
      expect(arc.rotation).toBe(45)
    })

    it('creates 180° arc for AT garrison', () => {
      const arc = calculateFiringArc({
        type: GarrisonType.AT,
        x: 0,
        y: 0,
        rotation: 0,
      })

      expect(arc.type).toBe(GarrisonType.AT)
      expect(arc.range).toBe(28)
      expect(arc.startAngle).toBe(-90)
      expect(arc.endAngle).toBe(90)
    })
  })

  describe('isPointInArc', () => {
    describe('rifle garrison (360°)', () => {
      const arc = calculateFiringArc({
        type: GarrisonType.RIFLE,
        x: 0,
        y: 0,
        rotation: 0,
      })

      it('detects point inside range', () => {
        expect(isPointInArc(arc, 10, 0)).toBe(true)
        expect(isPointInArc(arc, 0, 10)).toBe(true)
        expect(isPointInArc(arc, -10, 0)).toBe(true)
        expect(isPointInArc(arc, 0, -10)).toBe(true)
      })

      it('detects point outside range', () => {
        expect(isPointInArc(arc, 30, 0)).toBe(false)
        expect(isPointInArc(arc, 0, 30)).toBe(false)
      })

      it('detects point on boundary', () => {
        expect(isPointInArc(arc, 26, 0)).toBe(true)
      })
    })

    describe('MG garrison (90°)', () => {
      const arc = calculateFiringArc({
        type: GarrisonType.MG,
        x: 0,
        y: 0,
        rotation: 0,
      })

      it('detects point in 90° forward arc', () => {
        expect(isPointInArc(arc, 20, 0)).toBe(true)
        expect(isPointInArc(arc, 20, 20)).toBe(true)
        expect(isPointInArc(arc, 0, 20)).toBe(true)
      })

      it('detects point outside 90° arc', () => {
        expect(isPointInArc(arc, -20, 0)).toBe(false)
        expect(isPointInArc(arc, 0, -20)).toBe(false)
        expect(isPointInArc(arc, -20, 20)).toBe(false)
      })

      it('respects rotation', () => {
        const rotatedArc = calculateFiringArc({
          type: GarrisonType.MG,
          x: 0,
          y: 0,
          rotation: 180,
        })

        expect(isPointInArc(rotatedArc, -20, 0)).toBe(true)
        expect(isPointInArc(rotatedArc, 20, 0)).toBe(false)
      })
    })

    describe('AT garrison (180°)', () => {
      const arc = calculateFiringArc({
        type: GarrisonType.AT,
        x: 0,
        y: 0,
        rotation: 0,
      })

      it('detects point in 180° forward arc', () => {
        expect(isPointInArc(arc, 20, 0)).toBe(true)
        expect(isPointInArc(arc, 20, 10)).toBe(true)
        expect(isPointInArc(arc, 20, -10)).toBe(true)
      })

      it('detects point outside 180° arc', () => {
        expect(isPointInArc(arc, -20, 0)).toBe(false)
        expect(isPointInArc(arc, -20, 10)).toBe(false)
      })
    })
  })

  describe('calculateArcIntersection', () => {
    it('detects no intersection when arcs are far apart', () => {
      const arc1 = calculateFiringArc({
        type: GarrisonType.RIFLE,
        x: 0,
        y: 0,
        rotation: 0,
      })

      const arc2 = calculateFiringArc({
        type: GarrisonType.RIFLE,
        x: 100,
        y: 100,
        rotation: 0,
      })

      expect(calculateArcIntersection(arc1, arc2)).toBe(false)
    })

    it('detects intersection when arcs overlap', () => {
      const arc1 = calculateFiringArc({
        type: GarrisonType.RIFLE,
        x: 0,
        y: 0,
        rotation: 0,
      })

      const arc2 = calculateFiringArc({
        type: GarrisonType.RIFLE,
        x: 20,
        y: 0,
        rotation: 0,
      })

      expect(calculateArcIntersection(arc1, arc2)).toBe(true)
    })

    it('detects intersection between directional arcs', () => {
      const arc1 = calculateFiringArc({
        type: GarrisonType.MG,
        x: 0,
        y: 0,
        rotation: 0,
      })

      const arc2 = calculateFiringArc({
        type: GarrisonType.MG,
        x: 20,
        y: 0,
        rotation: 180,
      })

      expect(calculateArcIntersection(arc1, arc2)).toBe(true)
    })
  })

  describe('calculateCoverageAtPoint', () => {
    it('returns 0 for point not covered by any garrison', () => {
      const arcs = [
        calculateFiringArc({
          type: GarrisonType.RIFLE,
          x: 0,
          y: 0,
          rotation: 0,
        }),
      ]

      expect(calculateCoverageAtPoint(arcs, 100, 100)).toBe(0)
    })

    it('returns 1 for point covered by single garrison', () => {
      const arcs = [
        calculateFiringArc({
          type: GarrisonType.RIFLE,
          x: 0,
          y: 0,
          rotation: 0,
        }),
      ]

      expect(calculateCoverageAtPoint(arcs, 10, 0)).toBe(1)
    })

    it('returns 2 for point covered by two garrisons', () => {
      const arcs = [
        calculateFiringArc({
          type: GarrisonType.RIFLE,
          x: 0,
          y: 0,
          rotation: 0,
        }),
        calculateFiringArc({
          type: GarrisonType.RIFLE,
          x: 20,
          y: 0,
          rotation: 0,
        }),
      ]

      expect(calculateCoverageAtPoint(arcs, 10, 0)).toBe(2)
    })

    it('counts overlapping coverage correctly', () => {
      const arcs = [
        calculateFiringArc({
          type: GarrisonType.RIFLE,
          x: 0,
          y: 0,
          rotation: 0,
        }),
        calculateFiringArc({
          type: GarrisonType.MG,
          x: 5,
          y: 0,
          rotation: 0,
        }),
        calculateFiringArc({
          type: GarrisonType.AT,
          x: 10,
          y: 0,
          rotation: 0,
        }),
      ]

      const coverage = calculateCoverageAtPoint(arcs, 10, 0)
      expect(coverage).toBeGreaterThanOrEqual(1)
      expect(coverage).toBeLessThanOrEqual(3)
    })
  })

  describe('calculateNightVisionRange', () => {
    it('returns 35m at dusk (18:00)', () => {
      expect(calculateNightVisionRange(18, false)).toBe(35)
    })

    it('returns 15m at midnight (0:00)', () => {
      expect(calculateNightVisionRange(0, false)).toBe(15)
    })

    it('returns 35m at dawn (6:00)', () => {
      expect(calculateNightVisionRange(6, false)).toBe(35)
    })

    it('returns 35m during day (12:00)', () => {
      expect(calculateNightVisionRange(12, false)).toBe(35)
    })

    it('interpolates correctly at 21:00 (quarter to midnight)', () => {
      const range = calculateNightVisionRange(21, false)
      expect(range).toBeGreaterThan(15)
      expect(range).toBeLessThan(35)
      expect(range).toBeCloseTo(25, 0)
    })

    it('interpolates correctly at 3:00 (halfway back to dawn)', () => {
      const range = calculateNightVisionRange(3, false)
      expect(range).toBeGreaterThan(15)
      expect(range).toBeLessThan(35)
      expect(range).toBeCloseTo(25, 0)
    })

    it('adds 33% bonus with spotlight', () => {
      const baseRange = calculateNightVisionRange(0, false)
      const spotlightRange = calculateNightVisionRange(0, true)

      expect(spotlightRange).toBeCloseTo(baseRange * 1.33, 1)
    })
  })

  describe('Artillery Garrison', () => {
    it('creates 120° arc for artillery garrison', () => {
      const arc = calculateFiringArc({
        type: GarrisonType.ARTILLERY,
        x: 0,
        y: 0,
        rotation: 0,
      })

      expect(arc.type).toBe(GarrisonType.ARTILLERY)
      expect(arc.startAngle).toBe(0)
      expect(arc.endAngle).toBe(120)
      expect(arc.minRange).toBe(25)
      expect(arc.immuneToNight).toBe(true)
    })

    it('sets correct range for T1 artillery', () => {
      const arc = calculateFiringArc({
        type: GarrisonType.ARTILLERY,
        x: 0,
        y: 0,
        rotation: 0,
      }, 1)

      expect(arc.range).toBe(175)
      expect(arc.retaliationRange).toBe(175)
      expect(arc.accuracyRadius).toBe(40)
    })

    it('sets correct range for T2 artillery', () => {
      const arc = calculateFiringArc({
        type: GarrisonType.ARTILLERY,
        x: 0,
        y: 0,
        rotation: 0,
      }, 2)

      expect(arc.range).toBe(600)
      expect(arc.retaliationRange).toBe(600)
      expect(arc.accuracyRadius).toBe(35)
    })

    it('sets correct range for T3 artillery', () => {
      const arc = calculateFiringArc({
        type: GarrisonType.ARTILLERY,
        x: 0,
        y: 0,
        rotation: 0,
      }, 3)

      expect(arc.range).toBe(600)
      expect(arc.retaliationRange).toBe(600)
      expect(arc.accuracyRadius).toBe(25)
    })

    it('excludes points inside minimum range', () => {
      const arc = calculateFiringArc({
        type: GarrisonType.ARTILLERY,
        x: 0,
        y: 0,
        rotation: 0,
      })

      expect(isPointInArc(arc, 10, 0)).toBe(false)
      expect(isPointInArc(arc, 20, 0)).toBe(false)
      expect(isPointInArc(arc, 30, 0)).toBe(true)
    })

    it('respects 120° firing arc with rotation', () => {
      const arc = calculateFiringArc({
        type: GarrisonType.ARTILLERY,
        x: 0,
        y: 0,
        rotation: 0,
      })

      expect(isPointInArc(arc, 100, 0)).toBe(true)
      expect(isPointInArc(arc, 100, 50)).toBe(true)
      expect(isPointInArc(arc, 0, 100)).toBe(true)
      expect(isPointInArc(arc, -100, 0)).toBe(false)
    })
  })

  describe('Coastal Gun', () => {
    it('creates 360° arc for coastal gun', () => {
      const arc = calculateFiringArc({
        type: GarrisonType.COASTAL,
        x: 0,
        y: 0,
        rotation: 0,
      })

      expect(arc.type).toBe(GarrisonType.COASTAL)
      expect(arc.range).toBe(150)
      expect(arc.startAngle).toBe(-180)
      expect(arc.endAngle).toBe(180)
      expect(arc.immuneToNight).toBe(true)
      expect(arc.accuracyRadius).toBe(50)
    })

    it('detects point inside range', () => {
      const arc = calculateFiringArc({
        type: GarrisonType.COASTAL,
        x: 0,
        y: 0,
        rotation: 0,
      })

      expect(isPointInArc(arc, 100, 0)).toBe(true)
      expect(isPointInArc(arc, 0, 100)).toBe(true)
      expect(isPointInArc(arc, -100, 0)).toBe(true)
      expect(isPointInArc(arc, 0, -100)).toBe(true)
    })

    it('detects point outside range', () => {
      const arc = calculateFiringArc({
        type: GarrisonType.COASTAL,
        x: 0,
        y: 0,
        rotation: 0,
      })

      expect(isPointInArc(arc, 200, 0)).toBe(false)
      expect(isPointInArc(arc, 0, 200)).toBe(false)
    })
  })
})
