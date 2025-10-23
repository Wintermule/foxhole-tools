import type { BunkerPiece } from '../types';

const createMockPiece = (overrides?: Partial<BunkerPiece>): BunkerPiece => ({
  id: 'test-piece-1',
  type: 'bunker',
  variant: 'standard',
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
});

describe('Save/Load System', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('saveBunkerDesign', () => {
    test('should save bunker design to localStorage', () => {
      const mockPieces: BunkerPiece[] = [
        createMockPiece({ id: 'piece-1', position: { x: 0, y: 0 } }),
        createMockPiece({ id: 'piece-2', position: { x: 1, y: 0 } })
      ];

      const { saveBunkerDesign } = require('../save-load');
      saveBunkerDesign('test-save', mockPieces);

      const saved = localStorage.getItem('bunker-design-test-save');
      expect(saved).toBeTruthy();

      const parsed = JSON.parse(saved!);
      expect(parsed.pieces).toHaveLength(2);
      expect(parsed.timestamp).toBeDefined();
      expect(parsed.version).toBe('1.0');
    });

    test('should handle empty piece arrays', () => {
      const { saveBunkerDesign } = require('../save-load');
      saveBunkerDesign('empty-save', []);

      const saved = localStorage.getItem('bunker-design-empty-save');
      expect(saved).toBeTruthy();

      const parsed = JSON.parse(saved!);
      expect(parsed.pieces).toHaveLength(0);
    });

    test('should preserve all piece properties', () => {
      const mockPiece = createMockPiece({
        id: 'test-1',
        tier: 3,
        garrison: { type: 'mg', rotation: 90, tier: 2 },
        modifications: ['artillery_shelter', 'fire_prevention']
      });

      const { saveBunkerDesign } = require('../save-load');
      saveBunkerDesign('full-save', [mockPiece]);

      const saved = localStorage.getItem('bunker-design-full-save');
      const parsed = JSON.parse(saved!);
      const loadedPiece = parsed.pieces[0];

      expect(loadedPiece.tier).toBe(3);
      expect(loadedPiece.garrison).toEqual({ type: 'mg', rotation: 90, tier: 2 });
      expect(loadedPiece.modifications).toEqual(['artillery_shelter', 'fire_prevention']);
    });
  });

  describe('loadBunkerDesign', () => {
    test('should load bunker design from localStorage', () => {
      const mockPieces: BunkerPiece[] = [
        createMockPiece({ id: 'piece-1' }),
        createMockPiece({ id: 'piece-2' })
      ];

      const saveData = {
        version: '1.0',
        timestamp: Date.now(),
        pieces: mockPieces
      };

      localStorage.setItem('bunker-design-load-test', JSON.stringify(saveData));

      const { loadBunkerDesign } = require('../save-load');
      const loaded = loadBunkerDesign('load-test');

      expect(loaded).toBeTruthy();
      expect(loaded!.pieces).toHaveLength(2);
      expect(loaded!.pieces[0].id).toBe('piece-1');
      expect(loaded!.timestamp).toBe(saveData.timestamp);
    });

    test('should return null for non-existent saves', () => {
      const { loadBunkerDesign } = require('../save-load');
      const loaded = loadBunkerDesign('non-existent');

      expect(loaded).toBeNull();
    });

    test('should return null for corrupted save data', () => {
      localStorage.setItem('bunker-design-corrupted', 'invalid json{]}');

      const { loadBunkerDesign } = require('../save-load');
      const loaded = loadBunkerDesign('corrupted');

      expect(loaded).toBeNull();
    });

    test('should validate loaded data structure', () => {
      const invalidData = {
        version: '1.0',
        pieces: 'not an array'
      };

      localStorage.setItem('bunker-design-invalid', JSON.stringify(invalidData));

      const { loadBunkerDesign } = require('../save-load');
      const loaded = loadBunkerDesign('invalid');

      expect(loaded).toBeNull();
    });
  });

  describe('listSaves', () => {
    test('should list all saved designs', () => {
      const { saveBunkerDesign, listSaves } = require('../save-load');

      saveBunkerDesign('save-1', [createMockPiece()]);
      saveBunkerDesign('save-2', [createMockPiece()]);
      saveBunkerDesign('save-3', [createMockPiece()]);

      const saves = listSaves();

      expect(saves).toHaveLength(3);
      expect(saves.map((s: any) => s.name)).toContain('save-1');
      expect(saves.map((s: any) => s.name)).toContain('save-2');
      expect(saves.map((s: any) => s.name)).toContain('save-3');
    });

    test('should return save metadata without loading full data', () => {
      const { saveBunkerDesign, listSaves } = require('../save-load');

      const pieces = Array.from({ length: 100 }, (_, i) =>
        createMockPiece({ id: `piece-${i}` })
      );

      saveBunkerDesign('large-save', pieces);

      const saves = listSaves();
      const largeSave = saves.find((s: any) => s.name === 'large-save');

      expect(largeSave.pieceCount).toBe(100);
      expect(largeSave.timestamp).toBeDefined();
    });

    test('should return empty array when no saves exist', () => {
      const { listSaves } = require('../save-load');
      const saves = listSaves();

      expect(saves).toEqual([]);
    });
  });

  describe('deleteSave', () => {
    test('should delete a saved design', () => {
      const { saveBunkerDesign, deleteSave, loadBunkerDesign } = require('../save-load');

      saveBunkerDesign('delete-test', [createMockPiece()]);

      expect(loadBunkerDesign('delete-test')).toBeTruthy();

      deleteSave('delete-test');

      expect(loadBunkerDesign('delete-test')).toBeNull();
    });

    test('should handle deletion of non-existent saves gracefully', () => {
      const { deleteSave } = require('../save-load');

      expect(() => deleteSave('non-existent')).not.toThrow();
    });
  });

  describe('Auto-save functionality', () => {
    test('should save to auto-save slot', () => {
      const { autoSave, loadBunkerDesign } = require('../save-load');

      const mockPieces = [createMockPiece()];
      autoSave(mockPieces);

      const loaded = loadBunkerDesign('autosave');

      expect(loaded).toBeTruthy();
      expect(loaded!.pieces).toHaveLength(1);
    });

    test('should overwrite previous auto-save', () => {
      const { autoSave, loadBunkerDesign } = require('../save-load');

      autoSave([createMockPiece({ id: 'old' })]);
      autoSave([createMockPiece({ id: 'new' })]);

      const loaded = loadBunkerDesign('autosave');

      expect(loaded!.pieces).toHaveLength(1);
      expect(loaded!.pieces[0].id).toBe('new');
    });
  });

  describe('Save slots', () => {
    test('should enforce maximum of 10 manual saves', () => {
      const { saveBunkerDesign, listSaves } = require('../save-load');

      for (let i = 0; i < 12; i++) {
        saveBunkerDesign(`save-${i}`, [createMockPiece()]);
      }

      const saves = listSaves();

      expect(saves.length).toBeLessThanOrEqual(11);
    });

    test('should keep autosave separate from manual save count', () => {
      const { saveBunkerDesign, autoSave, listSaves } = require('../save-load');

      for (let i = 0; i < 10; i++) {
        saveBunkerDesign(`manual-${i}`, [createMockPiece()]);
      }

      autoSave([createMockPiece()]);

      const saves = listSaves();

      expect(saves.filter((s: any) => s.name !== 'autosave').length).toBe(10);
    });
  });
});
