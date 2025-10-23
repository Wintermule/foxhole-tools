import {
  getRoleDisplayName,
  getExperienceDisplayName,
  calculateAssignmentEfficiency,
  validateRegimentTag,
  validateIngameName,
  generateOperationCode,
  groupBy
} from '../utils'
import type { RoleType, ExperienceLevel } from '@/types'

describe('utils', () => {
  describe('getRoleDisplayName', () => {
    test('should return correct display names for roles', () => {
      expect(getRoleDisplayName('tanking')).toBe('Tank Crew')
      expect(getRoleDisplayName('infantry')).toBe('Infantry')
      expect(getRoleDisplayName('infantry_medic')).toBe('Combat Medic')
      expect(getRoleDisplayName('artillery')).toBe('Artillery')
      expect(getRoleDisplayName('logistics')).toBe('Logistics')
    })
  })

  describe('getExperienceDisplayName', () => {
    test('should return correct display names for experience levels', () => {
      expect(getExperienceDisplayName('beginner')).toBe('Beginner')
      expect(getExperienceDisplayName('intermediate')).toBe('Intermediate')
      expect(getExperienceDisplayName('advanced')).toBe('Advanced')
      expect(getExperienceDisplayName('expert')).toBe('Expert')
    })
  })

  describe('calculateAssignmentEfficiency', () => {
    test('should return 0 for empty signups', () => {
      expect(calculateAssignmentEfficiency([])).toBe(0)
    })

    test('should calculate correct efficiency percentage', () => {
      const signups = [
        { primaryRole: 'tanking' as RoleType, assignedRole: 'tanking' as RoleType },
        { primaryRole: 'infantry' as RoleType, assignedRole: 'artillery' as RoleType },
        { primaryRole: 'logistics' as RoleType, assignedRole: 'logistics' as RoleType },
        { primaryRole: 'artillery' as RoleType, assignedRole: 'artillery' as RoleType },
      ]

      // 3 out of 4 got their preferred role = 75%
      expect(calculateAssignmentEfficiency(signups)).toBe(75)
    })

    test('should handle unassigned roles', () => {
      const signups = [
        { primaryRole: 'tanking' as RoleType, assignedRole: 'tanking' as RoleType },
        { primaryRole: 'infantry' as RoleType, assignedRole: undefined },
      ]

      // 1 out of 2 got their preferred role = 50%
      expect(calculateAssignmentEfficiency(signups)).toBe(50)
    })
  })

  describe('validateRegimentTag', () => {
    test('should validate correct regiment tags', () => {
      expect(validateRegimentTag('11e')).toBe(true)
      expect(validateRegimentTag('27th')).toBe(true)
      expect(validateRegimentTag('WARD')).toBe(true)
    })

    test('should reject invalid regiment tags', () => {
      expect(validateRegimentTag('a')).toBe(false) // too short
      expect(validateRegimentTag('verylongtag123')).toBe(false) // too long
      expect(validateRegimentTag('11-e')).toBe(false) // invalid character
      expect(validateRegimentTag('')).toBe(false) // empty
    })
  })

  describe('validateIngameName', () => {
    test('should validate correct ingame names', () => {
      expect(validateIngameName('PlayerName')).toBe(true)
      expect(validateIngameName('Player123')).toBe(true)
      expect(validateIngameName('Player Name')).toBe(true)
    })

    test('should reject invalid ingame names', () => {
      expect(validateIngameName('ab')).toBe(false) // too short
      expect(validateIngameName('verylongnamethatexceedslimit')).toBe(false) // too long
      expect(validateIngameName('Player-Name')).toBe(false) // invalid character
      expect(validateIngameName('')).toBe(false) // empty
    })
  })

  describe('generateOperationCode', () => {
    test('should generate valid operation codes', () => {
      const code = generateOperationCode()
      expect(code).toMatch(/^[A-Za-z]+-[A-Za-z]+-\d{3}$/)
    })

    test('should generate unique codes', () => {
      const codes = new Set()
      for (let i = 0; i < 100; i++) {
        codes.add(generateOperationCode())
      }
      // Should have high probability of unique codes
      expect(codes.size).toBeGreaterThan(90)
    })
  })

  describe('groupBy', () => {
    test('should group array items by key function', () => {
      const items = [
        { type: 'A', value: 1 },
        { type: 'B', value: 2 },
        { type: 'A', value: 3 },
        { type: 'C', value: 4 },
        { type: 'B', value: 5 },
      ]

      const grouped = groupBy(items, item => item.type)

      expect(grouped).toEqual({
        A: [{ type: 'A', value: 1 }, { type: 'A', value: 3 }],
        B: [{ type: 'B', value: 2 }, { type: 'B', value: 5 }],
        C: [{ type: 'C', value: 4 }],
      })
    })

    test('should handle empty array', () => {
      const grouped = groupBy([], () => 'key')
      expect(grouped).toEqual({})
    })
  })
})