import type { BunkerPiece } from './types';

const SAVE_PREFIX = 'bunker-design-';
const SAVE_VERSION = '1.0';
const MAX_MANUAL_SAVES = 10;

interface SaveData {
  version: string;
  timestamp: number;
  pieces: BunkerPiece[];
}

interface SaveMetadata {
  name: string;
  timestamp: number;
  pieceCount: number;
}

export function saveBunkerDesign(name: string, pieces: BunkerPiece[]): void {
  const saveData: SaveData = {
    version: SAVE_VERSION,
    timestamp: Date.now(),
    pieces
  };

  const key = `${SAVE_PREFIX}${name}`;
  localStorage.setItem(key, JSON.stringify(saveData));

  enforceMaxSaves();
}

export function loadBunkerDesign(name: string): SaveData | null {
  const key = `${SAVE_PREFIX}${name}`;
  const saved = localStorage.getItem(key);

  if (!saved) {
    return null;
  }

  try {
    const parsed = JSON.parse(saved);

    if (!parsed.version || !Array.isArray(parsed.pieces)) {
      return null;
    }

    return parsed as SaveData;
  } catch (error) {
    return null;
  }
}

export function listSaves(): SaveMetadata[] {
  const saves: SaveMetadata[] = [];

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);

    if (key && key.startsWith(SAVE_PREFIX)) {
      const name = key.replace(SAVE_PREFIX, '');
      const saveData = loadBunkerDesign(name);

      if (saveData) {
        saves.push({
          name,
          timestamp: saveData.timestamp,
          pieceCount: saveData.pieces.length
        });
      }
    }
  }

  return saves.sort((a, b) => b.timestamp - a.timestamp);
}

export function deleteSave(name: string): void {
  const key = `${SAVE_PREFIX}${name}`;
  localStorage.removeItem(key);
}

export function autoSave(pieces: BunkerPiece[]): void {
  saveBunkerDesign('autosave', pieces);
}

function enforceMaxSaves(): void {
  const saves = listSaves();
  const manualSaves = saves.filter(s => s.name !== 'autosave');

  if (manualSaves.length > MAX_MANUAL_SAVES) {
    const oldestSaves = manualSaves.slice(MAX_MANUAL_SAVES);
    oldestSaves.forEach(save => deleteSave(save.name));
  }
}
