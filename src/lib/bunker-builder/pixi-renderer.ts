import * as PIXI from 'pixi.js'
import type { BunkerPiece } from './types'
import { getGarrisonIconPath } from './garrison-icons'
import { getBunkerTexturePath, getBuildingSpritePathByName, getBunkerSpriteLayers, VARIANT_SPRITES } from './bunker-textures'

export const GRID_SIZE = 50

const PIECE_COLORS = {
  bunker: 0x4a5568,
  bunker_corner: 0x4a5568,
  selected: 0x3b82f6,
  hover: 0x6b7280,
  valid: 0x10b981,
  invalid: 0xef4444
}

export function worldToGrid(worldX: number, worldY: number): { x: number; y: number } {
  return {
    x: Math.floor(worldX / GRID_SIZE),
    y: Math.floor(worldY / GRID_SIZE)
  }
}

export function gridToWorld(gridX: number, gridY: number): { x: number; y: number } {
  return {
    x: gridX * GRID_SIZE,
    y: gridY * GRID_SIZE
  }
}

export function snapToGrid(worldX: number, worldY: number): { x: number; y: number } {
  const grid = worldToGrid(worldX, worldY)
  return gridToWorld(grid.x, grid.y)
}

export function drawBunkerSquare(
  graphics: PIXI.Graphics,
  x: number,
  y: number,
  rotation: number,
  color: number,
  alpha: number = 1
): void {
  graphics.clear()

  graphics.rect(0, 0, GRID_SIZE, GRID_SIZE)
  graphics.fill({ color, alpha })

  graphics.rect(0, 0, GRID_SIZE, GRID_SIZE)
  graphics.stroke({ width: 2, color: 0x000000, alpha: 0.5 })

  graphics.position.set(x, y)
  graphics.rotation = (rotation * Math.PI) / 180
}

export function drawBunkerCorner(
  graphics: PIXI.Graphics,
  x: number,
  y: number,
  rotation: number,
  color: number,
  alpha: number = 1
): void {
  graphics.clear()

  const halfSize = GRID_SIZE / 2
  const path = [
    0, 0,
    GRID_SIZE, 0,
    0, GRID_SIZE
  ]

  graphics.poly(path)
  graphics.fill({ color, alpha })

  graphics.poly(path)
  graphics.stroke({ width: 2, color: 0x000000, alpha: 0.5 })

  graphics.position.set(x, y)
  graphics.rotation = (rotation * Math.PI) / 180
}

export function drawPiece(
  graphics: PIXI.Graphics,
  piece: BunkerPiece,
  state: 'normal' | 'selected' | 'hover' = 'normal'
): void {
  const worldPos = gridToWorld(piece.position.x, piece.position.y)
  const color = state === 'selected' ? PIECE_COLORS.selected :
                state === 'hover' ? PIECE_COLORS.hover :
                PIECE_COLORS[piece.type]

  if (piece.type === 'bunker') {
    drawBunkerSquare(graphics, worldPos.x, worldPos.y, piece.rotation, color)
  } else {
    drawBunkerCorner(graphics, worldPos.x, worldPos.y, piece.rotation, color)
  }
}

export function drawBunkerSprite(
  piece: BunkerPiece,
  state: 'normal' | 'selected' | 'hover' = 'normal',
  allPieces: BunkerPiece[] = []
): PIXI.Container {
  const container = new PIXI.Container()
  const worldPos = gridToWorld(piece.position.x, piece.position.y)

  let texturePaths: string[]

  if (piece.buildingName) {
    texturePaths = [getBuildingSpritePathByName(piece.buildingName, '512')]
  } else if (piece.variant && piece.variant !== 'standard') {
    const variantSprite = VARIANT_SPRITES[piece.variant]?.[piece.tier]
    if (variantSprite) {
      texturePaths = [variantSprite]
    } else {
      texturePaths = getBunkerSpriteLayers(piece.type, piece.tier)
    }
  } else {
    texturePaths = getBunkerSpriteLayers(piece.type, piece.tier)
  }

  texturePaths.forEach((path) => {
    const texture = PIXI.Texture.from(path)
    if (!texture) return

    const isWallLayer = path.includes('Wall')

    if (isWallLayer) {
      for (let wallRotation = 0; wallRotation < 4; wallRotation++) {
        const adjacentX = piece.position.x + (wallRotation === 1 ? 1 : wallRotation === 3 ? -1 : 0)
        const adjacentY = piece.position.y + (wallRotation === 0 ? 1 : wallRotation === 2 ? -1 : 0)

        const hasAdjacentPiece = allPieces.some(p =>
          p.id !== piece.id && p.position.x === adjacentX && p.position.y === adjacentY
        )

        if (hasAdjacentPiece) continue

        const sprite = new PIXI.Sprite(texture)
        sprite.anchor.set(0.5)

        const angle = (piece.rotation + wallRotation * 90) * Math.PI / 180
        const distance = 30
        const offsetX = Math.sin(angle) * distance
        const offsetY = Math.cos(angle) * distance

        sprite.position.set(GRID_SIZE / 2 + offsetX, GRID_SIZE / 2 + offsetY)
        sprite.rotation = angle

        const targetSize = GRID_SIZE * 4

        try {
          if (texture.width && texture.height && texture.width > 0 && texture.height > 0) {
            const scale = targetSize / Math.max(texture.width, texture.height)
            sprite.scale.set(scale)
          } else {
            sprite.scale.set(targetSize / 512)
            texture.on('update', () => {
              if (texture.width && texture.height && texture.width > 0 && texture.height > 0) {
                const scale = targetSize / Math.max(texture.width, texture.height)
                sprite.scale.set(scale)
              }
            })
          }
        } catch (e) {
          sprite.scale.set(targetSize / 512)
        }

        if (state === 'selected') {
          sprite.tint = PIECE_COLORS.selected
        } else if (state === 'hover') {
          sprite.tint = PIECE_COLORS.hover
        }

        container.addChild(sprite)
      }
    } else {
      for (let roofRotation = 0; roofRotation < 2; roofRotation++) {
        const sprite = new PIXI.Sprite(texture)
        sprite.anchor.set(0.5)
        sprite.position.set(GRID_SIZE / 2, GRID_SIZE / 2)
        sprite.rotation = (piece.rotation + roofRotation * 90) * Math.PI / 180

        const targetSize = GRID_SIZE * 4

        try {
          if (texture.width && texture.height && texture.width > 0 && texture.height > 0) {
            const scale = targetSize / Math.max(texture.width, texture.height)
            sprite.scale.set(scale)
          } else {
            sprite.scale.set(targetSize / 512)
            texture.on('update', () => {
              if (texture.width && texture.height && texture.width > 0 && texture.height > 0) {
                const scale = targetSize / Math.max(texture.width, texture.height)
                sprite.scale.set(scale)
              }
            })
          }
        } catch (e) {
          sprite.scale.set(targetSize / 512)
        }

        if (state === 'selected') {
          sprite.tint = PIECE_COLORS.selected
        } else if (state === 'hover') {
          sprite.tint = PIECE_COLORS.hover
        }

        container.addChild(sprite)
      }
    }
  })

  container.position.set(worldPos.x, worldPos.y)

  return container
}

export function drawGhostPiece(
  graphics: PIXI.Graphics,
  type: 'bunker' | 'bunker_corner',
  x: number,
  y: number,
  rotation: number,
  isValid: boolean
): void {
  const snapped = snapToGrid(x, y)
  const color = isValid ? PIECE_COLORS.valid : PIECE_COLORS.invalid

  if (type === 'bunker') {
    drawBunkerSquare(graphics, snapped.x, snapped.y, rotation, color, 0.5)
  } else {
    drawBunkerCorner(graphics, snapped.x, snapped.y, rotation, color, 0.5)
  }
}

export function drawGhostSprite(
  type: 'bunker' | 'bunker_corner',
  x: number,
  y: number,
  rotation: number,
  tier: 1 | 2 | 3,
  isValid: boolean,
  buildingName?: string
): PIXI.Container {
  const container = new PIXI.Container()
  const snapped = snapToGrid(x, y)

  let texturePaths: string[]
  if (buildingName) {
    texturePaths = [getBuildingSpritePathByName(buildingName, '512')]
  } else {
    texturePaths = getBunkerSpriteLayers(type, tier)
  }

  texturePaths.forEach((path) => {
    const texture = PIXI.Texture.from(path)
    const isWallLayer = path.includes('Wall')

    if (isWallLayer) {
      for (let wallRotation = 0; wallRotation < 4; wallRotation++) {
        const sprite = new PIXI.Sprite(texture)
        sprite.anchor.set(0.5)

        const angle = (rotation + wallRotation * 90) * Math.PI / 180
        const distance = 30
        const offsetX = Math.sin(angle) * distance
        const offsetY = Math.cos(angle) * distance

        sprite.position.set(GRID_SIZE / 2 + offsetX, GRID_SIZE / 2 + offsetY)
        sprite.rotation = angle

        const targetSize = GRID_SIZE * 4

        if (texture.width && texture.height && texture.width > 0 && texture.height > 0) {
          const scale = targetSize / Math.max(texture.width, texture.height)
          sprite.scale.set(scale)
        } else {
          sprite.scale.set(targetSize / 512)
          texture.on('update', () => {
            if (texture.width && texture.height && texture.width > 0 && texture.height > 0) {
              const scale = targetSize / Math.max(texture.width, texture.height)
              sprite.scale.set(scale)
            }
          })
        }

        sprite.alpha = 0.5
        sprite.tint = isValid ? PIECE_COLORS.valid : PIECE_COLORS.invalid

        container.addChild(sprite)
      }
    } else {
      for (let roofRotation = 0; roofRotation < 2; roofRotation++) {
        const sprite = new PIXI.Sprite(texture)
        sprite.anchor.set(0.5)
        sprite.position.set(GRID_SIZE / 2, GRID_SIZE / 2)
        sprite.rotation = (rotation + roofRotation * 90) * Math.PI / 180

        const targetSize = GRID_SIZE * 4

        if (texture.width && texture.height && texture.width > 0 && texture.height > 0) {
          const scale = targetSize / Math.max(texture.width, texture.height)
          sprite.scale.set(scale)
        } else {
          sprite.scale.set(targetSize / 512)
          texture.on('update', () => {
            if (texture.width && texture.height && texture.width > 0 && texture.height > 0) {
              const scale = targetSize / Math.max(texture.width, texture.height)
              sprite.scale.set(scale)
            }
          })
        }

        sprite.alpha = 0.5
        sprite.tint = isValid ? PIECE_COLORS.valid : PIECE_COLORS.invalid

        container.addChild(sprite)
      }
    }
  })

  container.position.set(snapped.x, snapped.y)

  return container
}

export function isPositionOccupied(
  pieces: BunkerPiece[],
  gridX: number,
  gridY: number
): boolean {
  return pieces.some(p => p.position.x === gridX && p.position.y === gridY)
}

export function getPieceAtPosition(
  pieces: BunkerPiece[],
  worldX: number,
  worldY: number
): BunkerPiece | null {
  const grid = worldToGrid(worldX, worldY)
  return pieces.find(p => p.position.x === grid.x && p.position.y === grid.y) || null
}

export function drawGarrison(
  piece: BunkerPiece
): PIXI.Sprite | null {
  if (!piece.garrison) return null

  const iconPath = getGarrisonIconPath(piece.garrison.type, piece.garrison.tier)
  const texture = PIXI.Texture.from(iconPath)
  const sprite = new PIXI.Sprite(texture)

  const worldPos = gridToWorld(piece.position.x, piece.position.y)

  sprite.anchor.set(0.5)
  sprite.position.set(worldPos.x + GRID_SIZE / 2, worldPos.y + GRID_SIZE / 2)

  const garrisonRotation = (piece.garrison.rotation * Math.PI) / 180
  sprite.rotation = garrisonRotation

  sprite.width = GRID_SIZE * 0.8
  sprite.height = GRID_SIZE * 0.8

  return sprite
}

export function drawConnections(
  graphics: PIXI.Graphics,
  pieces: BunkerPiece[]
): void {
  graphics.clear()

  const drawn = new Set<string>()

  for (const piece of pieces) {
    const pieceWorldPos = gridToWorld(piece.position.x, piece.position.y)
    const pieceCenterX = pieceWorldPos.x + GRID_SIZE / 2
    const pieceCenterY = pieceWorldPos.y + GRID_SIZE / 2

    for (const connectedId of piece.connections) {
      const connectionKey = [piece.id, connectedId].sort().join('-')
      if (drawn.has(connectionKey)) continue
      drawn.add(connectionKey)

      const connectedPiece = pieces.find(p => p.id === connectedId)
      if (!connectedPiece) continue

      const connectedWorldPos = gridToWorld(connectedPiece.position.x, connectedPiece.position.y)
      const connectedCenterX = connectedWorldPos.x + GRID_SIZE / 2
      const connectedCenterY = connectedWorldPos.y + GRID_SIZE / 2

      graphics
        .moveTo(pieceCenterX, pieceCenterY)
        .lineTo(connectedCenterX, connectedCenterY)
        .stroke({ width: 3, color: 0x10b981, alpha: 0.6 })
    }
  }
}
