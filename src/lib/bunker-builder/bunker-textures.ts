import { Assets } from 'pixi.js'
import type { BunkerPieceType } from './types'

export const BUNKER_SPRITE_LAYERS: Record<BunkerPieceType, Record<1 | 2 | 3, string[]>> = {
  bunker: {
    1: [
      '/assets/buildings/512/FortT1Roof01.png',
      '/assets/buildings/512/FortT1Wall01.png'
    ],
    2: [
      '/assets/buildings/512/FortT2Roof01.png',
      '/assets/buildings/512/FortT2BaseWall01.png'
    ],
    3: [
      '/assets/buildings/512/FortT3Roof01.png',
      '/assets/buildings/512/FortT3Wall01.png'
    ]
  },
  bunker_corner: {
    1: ['/assets/buildings/512/FortT1Corner01.png'],
    2: ['/assets/buildings/512/FortT2Corner01.png'],
    3: ['/assets/buildings/512/FortT3Corner01.png']
  }
}

export type BunkerVariant = 'standard' | 'bunker_base' | 'observation' | 'medical'

export const VARIANT_SPRITES: Record<BunkerVariant, Record<1 | 2 | 3, string> | null> = {
  standard: null,
  bunker_base: {
    1: '/assets/buildings/512/FortT1Base01.png',
    2: '/assets/buildings/512/FortT2Base01.png',
    3: '/assets/buildings/512/FortT3Base01.png',
  },
  observation: {
    1: '/assets/buildings/512/ObservationBunkerT1.png',
    2: '/assets/buildings/512/ObservationBunkerT2.png',
    3: '/assets/buildings/512/ObservationBunkerT3.png',
  },
  medical: {
    1: '/assets/buildings/512/MedicalRoomModification.png',
    2: '/assets/buildings/512/MedicalRoomModification.png',
    3: '/assets/buildings/512/MedicalRoomModification.png',
  }
}

export const VARIANT_LABELS: Record<BunkerVariant, string> = {
  standard: 'Standard Bunker',
  bunker_base: 'Bunker Base',
  observation: 'Observation Bunker',
  medical: 'Medical Room'
}

export const BUNKER_TEXTURES: Record<BunkerPieceType, Record<1 | 2 | 3, string>> = {
  bunker: {
    1: '/assets/buildings/512/FortT1Base01.png',
    2: '/assets/buildings/512/FortT2Base01.png',
    3: '/assets/buildings/512/FortT3Base01.png',
  },
  bunker_corner: {
    1: '/assets/buildings/512/FortT1BaseCorner01.png',
    2: '/assets/buildings/512/FortT2BaseCorner01.png',
    3: '/assets/buildings/512/FortT3BaseCorner01.png',
  }
}

export async function preloadBunkerTextures(): Promise<void> {
  const layerPaths = [
    ...BUNKER_SPRITE_LAYERS.bunker[1],
    ...BUNKER_SPRITE_LAYERS.bunker[2],
    ...BUNKER_SPRITE_LAYERS.bunker[3],
    ...BUNKER_SPRITE_LAYERS.bunker_corner[1],
    ...BUNKER_SPRITE_LAYERS.bunker_corner[2],
    ...BUNKER_SPRITE_LAYERS.bunker_corner[3]
  ]

  const variantPaths: string[] = []
  for (const variant of Object.keys(VARIANT_SPRITES) as BunkerVariant[]) {
    const sprites = VARIANT_SPRITES[variant]
    if (sprites) {
      variantPaths.push(sprites[1], sprites[2], sprites[3])
    }
  }

  await Assets.load([...layerPaths, ...variantPaths])
}

export function getBunkerTexturePath(type: BunkerPieceType, tier: 1 | 2 | 3): string {
  return BUNKER_TEXTURES[type][tier]
}

export function getBunkerSpriteLayers(type: BunkerPieceType, tier: 1 | 2 | 3): string[] {
  return BUNKER_SPRITE_LAYERS[type][tier]
}

export function getBuildingSpritePathByName(
  buildingName: string,
  resolution: '256' | '512' | '1024' | '2048' = '512'
): string {
  return `/assets/buildings/${resolution}/${buildingName}.png`
}
