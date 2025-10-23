'use client'

import { useEffect, useRef, useState } from 'react'
import * as PIXI from 'pixi.js'
import type { BunkerPiece, BunkerPieceType } from '@/lib/bunker-builder/types'
import {
  drawPiece,
  drawGhostPiece,
  drawBunkerSprite,
  drawGhostSprite,
  worldToGrid,
  isPositionOccupied,
  getPieceAtPosition,
  drawConnections,
  drawGarrison
} from '@/lib/bunker-builder/pixi-renderer'
import { preloadBunkerTextures } from '@/lib/bunker-builder/bunker-textures'

interface BunkerCanvasProps {
  width: number
  height: number
  pieces: BunkerPiece[]
  selectedPieceId: string | null
  selectedType: BunkerPieceType | null
  rotation: number
  isPlacing: boolean
  onPlacePiece?: (gridX: number, gridY: number) => void
  onSelectPiece?: (pieceId: string | null) => void
  onPixiReady?: (app: PIXI.Application) => void
}

export function BunkerCanvas({
  width,
  height,
  pieces,
  selectedPieceId,
  selectedType,
  rotation,
  isPlacing,
  onPlacePiece,
  onSelectPiece,
  onPixiReady
}: BunkerCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const pixiAppRef = useRef<PIXI.Application | null>(null)
  const piecesContainerRef = useRef<PIXI.Container | null>(null)
  const connectionsContainerRef = useRef<PIXI.Container | null>(null)
  const garrisonsContainerRef = useRef<PIXI.Container | null>(null)
  const ghostContainerRef = useRef<PIXI.Container | null>(null)
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null)
  const [texturesLoaded, setTexturesLoaded] = useState(false)

  const propsRef = useRef({ pieces, isPlacing, selectedType, rotation, onPlacePiece, onSelectPiece })

  useEffect(() => {
    propsRef.current = { pieces, isPlacing, selectedType, rotation, onPlacePiece, onSelectPiece }
  }, [pieces, isPlacing, selectedType, rotation, onPlacePiece, onSelectPiece])

  useEffect(() => {
    if (!containerRef.current) return

    const app = new PIXI.Application()

    const initPixi = async () => {
      await app.init({
        width,
        height,
        backgroundColor: 0x1a1a1a,
        antialias: true,
        resolution: window.devicePixelRatio || 1,
        autoDensity: true
      })

      containerRef.current?.appendChild(app.canvas)
      pixiAppRef.current = app

      await preloadBunkerTextures()
      setTexturesLoaded(true)

      drawGrid(app)

      const connectionsContainer = new PIXI.Container()
      connectionsContainer.label = 'connections'
      app.stage.addChild(connectionsContainer)
      connectionsContainerRef.current = connectionsContainer

      const piecesContainer = new PIXI.Container()
      piecesContainer.label = 'pieces'
      piecesContainer.eventMode = 'static'
      app.stage.addChild(piecesContainer)
      piecesContainerRef.current = piecesContainer

      const garrisonsContainer = new PIXI.Container()
      garrisonsContainer.label = 'garrisons'
      app.stage.addChild(garrisonsContainer)
      garrisonsContainerRef.current = garrisonsContainer

      const ghostContainer = new PIXI.Container()
      ghostContainer.label = 'ghost'
      app.stage.addChild(ghostContainer)
      ghostContainerRef.current = ghostContainer

      app.canvas.addEventListener('mousemove', (e) => {
        const rect = app.canvas.getBoundingClientRect()
        setMousePos({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top
        })
      })

      app.canvas.addEventListener('mouseleave', () => {
        setMousePos(null)
      })

      const handleCanvasClick = (e: MouseEvent) => {
        const rect = app.canvas.getBoundingClientRect()
        const x = e.clientX - rect.left
        const y = e.clientY - rect.top

        const { isPlacing, onPlacePiece, pieces, onSelectPiece } = propsRef.current

        if (isPlacing && onPlacePiece) {
          const grid = worldToGrid(x, y)
          onPlacePiece(grid.x, grid.y)
        } else if (onSelectPiece) {
          const piece = getPieceAtPosition(pieces, x, y)
          onSelectPiece(piece?.id || null)
        }
      }

      app.canvas.addEventListener('click', handleCanvasClick)

      if (onPixiReady) {
        onPixiReady(app)
      }
    }

    initPixi()

    return () => {
      app.destroy(true, { children: true })
    }
  }, [width, height])

  useEffect(() => {
    if (!piecesContainerRef.current || !connectionsContainerRef.current || !garrisonsContainerRef.current) return

    connectionsContainerRef.current.removeChildren()
    const connectionsGraphics = new PIXI.Graphics()
    drawConnections(connectionsGraphics, pieces)
    connectionsContainerRef.current.addChild(connectionsGraphics)

    piecesContainerRef.current.removeChildren()
    garrisonsContainerRef.current.removeChildren()

    pieces.forEach(piece => {
      const state = piece.id === selectedPieceId ? 'selected' : 'normal'
      const sprite = drawBunkerSprite(piece, state, pieces)
      piecesContainerRef.current!.addChild(sprite)

      const garrisonSprite = drawGarrison(piece)
      if (garrisonSprite) {
        garrisonsContainerRef.current!.addChild(garrisonSprite)
      }
    })
  }, [pieces, selectedPieceId])

  useEffect(() => {
    if (!ghostContainerRef.current || !isPlacing || !selectedType || !mousePos) {
      if (ghostContainerRef.current) {
        ghostContainerRef.current.removeChildren()
      }
      return
    }

    ghostContainerRef.current.removeChildren()

    const grid = worldToGrid(mousePos.x, mousePos.y)
    const isValid = !isPositionOccupied(pieces, grid.x, grid.y)

    const sprite = drawGhostSprite(selectedType, mousePos.x, mousePos.y, rotation, 1, isValid)
    ghostContainerRef.current.addChild(sprite)
  }, [isPlacing, selectedType, mousePos, rotation, pieces])

  return <div ref={containerRef} className="relative" />
}

function drawGrid(app: PIXI.Application) {
  const gridContainer = new PIXI.Container()
  gridContainer.label = 'grid'
  app.stage.addChild(gridContainer)

  const GRID_SIZE = 50
  const GRID_COLOR = 0x2a2a2a
  const GRID_ALPHA = 0.3

  const graphics = new PIXI.Graphics()

  const cols = Math.ceil(app.screen.width / GRID_SIZE) + 1
  const rows = Math.ceil(app.screen.height / GRID_SIZE) + 1

  for (let i = 0; i < cols; i++) {
    const x = i * GRID_SIZE
    graphics
      .moveTo(x, 0)
      .lineTo(x, app.screen.height)
      .stroke({ width: 1, color: GRID_COLOR, alpha: GRID_ALPHA })
  }

  for (let i = 0; i < rows; i++) {
    const y = i * GRID_SIZE
    graphics
      .moveTo(0, y)
      .lineTo(app.screen.width, y)
      .stroke({ width: 1, color: GRID_COLOR, alpha: GRID_ALPHA })
  }

  gridContainer.addChild(graphics)
}

export default BunkerCanvas
