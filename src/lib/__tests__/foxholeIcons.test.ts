import { getIconConfig, ICON_TYPE_MAP } from '../foxholeIcons'

describe('foxholeIcons', () => {
  describe('getIconConfig', () => {
    test('should return icon config for Town Hall (type 5)', () => {
      const config = getIconConfig(5, 'WARDENS')

      expect(config).toHaveProperty('name')
      expect(config).toHaveProperty('color')
      expect(config).toHaveProperty('size')
      expect(config.name).toBe('Town Hall')
      expect(config.color).toBe('#4F46E5') // Warden blue
    })

    test('should return icon config for Oil Well (type 40)', () => {
      const config = getIconConfig(40, 'NONE')

      expect(config.name).toBe('Oil Well')
      expect(config.color).toBe('#6B7280') // Neutral gray
    })

    test('should use faction colors correctly', () => {
      const wardenIcon = getIconConfig(5, 'WARDENS')
      const colonialIcon = getIconConfig(5, 'COLONIALS')
      const neutralIcon = getIconConfig(5, 'NONE')

      expect(wardenIcon.color).toBe('#4F46E5') // Blue
      expect(colonialIcon.color).toBe('#059669') // Green
      expect(neutralIcon.color).toBe('#6B7280') // Gray
    })

    test('should return fallback for unknown icon type', () => {
      const config = getIconConfig(9999, 'NONE')

      expect(config.name).toBe('Unknown Structure')
      expect(config.color).toBe('#6B7280')
    })

    test('should include size property', () => {
      const config = getIconConfig(40, 'NONE')

      expect(config.size).toBeDefined()
      expect(typeof config.size).toBe('number')
      expect(config.size).toBeGreaterThan(0)
    })
  })

  describe('ICON_TYPE_MAP', () => {
    test('should contain all common icon types', () => {
      const expectedTypes = [5, 6, 8, 22, 23, 24, 26, 27, 38, 39, 40]

      for (const iconType of expectedTypes) {
        expect(ICON_TYPE_MAP).toHaveProperty(iconType.toString())
      }
    })

    test('should have descriptive names for all types', () => {
      const allNames = Object.values(ICON_TYPE_MAP)

      for (const name of allNames) {
        expect(typeof name).toBe('string')
        expect(name.length).toBeGreaterThan(0)
      }
    })
  })
})
