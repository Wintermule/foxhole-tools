/**
 * Foxhole Icon System - Test Suite
 *
 * Tests icon configuration, URL generation, and mappings
 */

import { getIconConfig, ICON_TYPE_MAP } from './foxholeIcons'

describe('Foxhole Icon System', () => {
  describe('ICON_TYPE_MAP', () => {
    it('has mapping for Oil Field (62)', () => {
      expect(ICON_TYPE_MAP[62]).toBe('Oil Field')
    })

    it('has mapping for Safe House (72)', () => {
      expect(ICON_TYPE_MAP[72]).toBe('Safe House')
    })

    it('has mapping for Safehouse variant (81)', () => {
      expect(ICON_TYPE_MAP[81]).toBe('Safehouse')
    })

    it('has mapping for Mortar House (84)', () => {
      expect(ICON_TYPE_MAP[84]).toBe('Mortar House')
    })
  })

  describe('getIconConfig', () => {
    describe('Oil Field (62)', () => {
      it('returns correct icon configuration', () => {
        const config = getIconConfig(62, 'NONE')
        expect(config.name).toBe('Oil Field')
        expect(config.size).toBe(24)
        expect(config.imageUrl).toBeDefined()
      })

      it('generates correct image URL', () => {
        const config = getIconConfig(62, 'NONE')
        expect(config.imageUrl).toContain('Resources/MapIconOil.png')
      })
    })

    describe('Safe House (72)', () => {
      it('returns correct icon configuration', () => {
        const config = getIconConfig(72, 'NONE')
        expect(config.name).toBe('Safe House')
        expect(config.size).toBe(24)
        expect(config.imageUrl).toBeDefined()
      })

      it('generates correct image URL without faction suffix', () => {
        const config = getIconConfig(72, 'WARDENS')
        expect(config.imageUrl).toContain('Bases/MapIconSafehouse.png')
        expect(config.imageUrl).not.toContain('Warden')
      })
    })

    describe('Safehouse variant (81)', () => {
      it('returns correct icon configuration', () => {
        const config = getIconConfig(81, 'NONE')
        expect(config.name).toBe('Safehouse')
        expect(config.imageUrl).toBeDefined()
      })

      it('generates correct image URL', () => {
        const config = getIconConfig(81, 'COLONIALS')
        expect(config.imageUrl).toContain('Bases/MapIconSafehouse.png')
      })
    })

    describe('Mortar House (84)', () => {
      it('returns correct icon configuration', () => {
        const config = getIconConfig(84, 'WARDENS')
        expect(config.name).toBe('Mortar House')
        expect(config.size).toBe(24)
        expect(config.imageUrl).toBeDefined()
      })

      it('generates correct image URL with faction suffix', () => {
        const config = getIconConfig(84, 'WARDENS')
        expect(config.imageUrl).toContain('Bases/MapIconMortarhouse')
        expect(config.imageUrl).toContain('Warden.png')
      })

      it('generates correct image URL for Colonials', () => {
        const config = getIconConfig(84, 'COLONIALS')
        expect(config.imageUrl).toContain('Colonial.png')
      })
    })

    describe('Existing icons still work', () => {
      it('Town Hall (5) still works', () => {
        const config = getIconConfig(5, 'WARDENS')
        expect(config.name).toBe('Town Hall')
        expect(config.imageUrl).toContain('MapIconTownHall')
      })

      it('Storm Cannon (34) still works', () => {
        const config = getIconConfig(34, 'COLONIALS')
        expect(config.name).toBe('Storm Cannon')
        expect(config.imageUrl).toContain('MapIconStormcannon')
      })
    })

    describe('Unknown icon types', () => {
      it('returns fallback for unknown types', () => {
        const config = getIconConfig(999, 'NONE')
        expect(config.name).toContain('Unknown Structure')
        expect(config.imageUrl).toBeUndefined()
      })

      it('logs warning for unknown types', () => {
        const consoleSpy = jest.spyOn(console, 'warn').mockImplementation()
        getIconConfig(999, 'NONE')
        expect(consoleSpy).toHaveBeenCalledWith(
          expect.stringContaining('Missing icon type mapping for iconType 999')
        )
        consoleSpy.mockRestore()
      })
    })
  })
})
