import { useState, useCallback, useMemo } from 'react'
import type { BunkerPiece, BunkerPieceType, BunkerVariant, BunkerNetwork } from '@/lib/bunker-builder/types'
import { connectPieces, updateNetworkIds } from '@/lib/bunker-builder/connections'
import { calculateBreachableHealth } from '@/lib/bunker-builder/breachable-health'
import { calculateTotalCost } from '@/lib/bunker-builder/costs'
import { saveBunkerDesign, loadBunkerDesign, listSaves, deleteSave } from '@/lib/bunker-builder/save-load'

interface UseBunkerBuilderProps {
  onPiecesChange?: (pieces: BunkerPiece[]) => void
}

export function useBunkerBuilder({ onPiecesChange }: UseBunkerBuilderProps = {}) {
  const [pieces, setPieces] = useState<BunkerPiece[]>([])
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null)
  const [selectedType, setSelectedType] = useState<BunkerPieceType | null>(null)
  const [rotation, setRotation] = useState<0 | 90 | 180 | 270>(0)
  const [isPlacing, setIsPlacing] = useState(false)

  const placePiece = useCallback((gridX: number, gridY: number) => {
    if (!selectedType) return

    const newPiece: BunkerPiece = {
      id: `piece-${Date.now()}-${Math.random()}`,
      type: selectedType,
      variant: 'standard',
      position: { x: gridX, y: gridY },
      rotation,
      tier: 1,
      modifications: [],
      networkId: 'network-1',
      isBase: false,
      connections: [],
      health: 5000,
      maxHealth: 5000,
      isBreached: false,
      structuralIntegrityMultiplier: 0.97
    }

    let updated = [...pieces, newPiece]
    updated = connectPieces(updated)
    updated = updateNetworkIds(updated)
    setPieces(updated)
    onPiecesChange?.(updated)
  }, [selectedType, rotation, pieces, onPiecesChange])

  const deletePiece = useCallback((pieceId: string) => {
    let updated = pieces.filter(p => p.id !== pieceId)
    updated = connectPieces(updated)
    updated = updateNetworkIds(updated)
    setPieces(updated)
    onPiecesChange?.(updated)

    if (selectedPieceId === pieceId) {
      setSelectedPieceId(null)
    }
  }, [pieces, selectedPieceId, onPiecesChange])

  const selectPiece = useCallback((pieceId: string | null) => {
    setSelectedPieceId(pieceId)
  }, [])

  const rotateSelection = useCallback((delta: number) => {
    const newRotation = ((rotation + delta) % 360 + 360) % 360 as 0 | 90 | 180 | 270
    setRotation(newRotation)

    if (selectedPieceId) {
      let updated = pieces.map(p =>
        p.id === selectedPieceId
          ? { ...p, rotation: newRotation }
          : p
      )
      updated = connectPieces(updated)
      updated = updateNetworkIds(updated)
      setPieces(updated)
      onPiecesChange?.(updated)
    }
  }, [rotation, selectedPieceId, pieces, onPiecesChange])

  const startPlacing = useCallback((type: BunkerPieceType) => {
    setSelectedType(type)
    setIsPlacing(true)
    setSelectedPieceId(null)
  }, [])

  const stopPlacing = useCallback(() => {
    setIsPlacing(false)
  }, [])

  const clearAll = useCallback(() => {
    setPieces([])
    setSelectedPieceId(null)
    onPiecesChange?.([])
  }, [onPiecesChange])

  const addGarrison = useCallback((pieceId: string, type: 'rifle' | 'mg' | 'at' | 'artillery' | 'observation', tier: 1 | 2 | 3 = 1) => {
    let updated = pieces.map(p =>
      p.id === pieceId && !p.garrison
        ? { ...p, garrison: { type, rotation: 0, tier } }
        : p
    )
    updated = connectPieces(updated)
    updated = updateNetworkIds(updated)
    setPieces(updated)
    onPiecesChange?.(updated)
  }, [pieces, onPiecesChange])

  const setTier = useCallback((pieceId: string, tier: 1 | 2 | 3) => {
    let updated = pieces.map(p =>
      p.id === pieceId ? { ...p, tier } : p
    )
    updated = connectPieces(updated)
    updated = updateNetworkIds(updated)
    setPieces(updated)
    onPiecesChange?.(updated)
  }, [pieces, onPiecesChange])

  const setVariant = useCallback((pieceId: string, variant: BunkerVariant) => {
    let updated = pieces.map(p =>
      p.id === pieceId
        ? { ...p, variant, isBase: variant === 'bunker_base' }
        : p
    )
    updated = connectPieces(updated)
    updated = updateNetworkIds(updated)
    setPieces(updated)
    onPiecesChange?.(updated)
  }, [pieces, onPiecesChange])

  const setGarrisonTier = useCallback((pieceId: string, tier: 1 | 2 | 3) => {
    let updated = pieces.map(p =>
      p.id === pieceId && p.garrison
        ? { ...p, garrison: { ...p.garrison, tier } }
        : p
    )
    updated = connectPieces(updated)
    updated = updateNetworkIds(updated)
    setPieces(updated)
    onPiecesChange?.(updated)
  }, [pieces, onPiecesChange])

  const toggleModification = useCallback((pieceId: string, modification: 'artillery_shelter' | 'fire_prevention' | 'tripod_mount') => {
    let updated = pieces.map(p => {
      if (p.id !== pieceId) return p

      const hasMod = p.modifications.includes(modification)
      return {
        ...p,
        modifications: hasMod
          ? p.modifications.filter(m => m !== modification)
          : [...p.modifications, modification]
      }
    })
    updated = connectPieces(updated)
    updated = updateNetworkIds(updated)
    setPieces(updated)
    onPiecesChange?.(updated)
  }, [pieces, onPiecesChange])

  const saveDesign = useCallback((name: string) => {
    saveBunkerDesign(name, pieces)
  }, [pieces])

  const loadDesign = useCallback((name: string) => {
    const loaded = loadBunkerDesign(name)
    if (loaded) {
      let updated = loaded.pieces
      updated = connectPieces(updated)
      updated = updateNetworkIds(updated)
      setPieces(updated)
      onPiecesChange?.(updated)
      return true
    }
    return false
  }, [onPiecesChange])

  const exportToJSON = useCallback(() => {
    const data = {
      version: '1.0',
      timestamp: Date.now(),
      pieces
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `bunker-design-${Date.now()}.json`
    link.click()
    URL.revokeObjectURL(url)
  }, [pieces])

  const importFromJSON = useCallback((jsonString: string) => {
    try {
      const data = JSON.parse(jsonString)
      if (data.pieces && Array.isArray(data.pieces)) {
        let updated = data.pieces
        updated = connectPieces(updated)
        updated = updateNetworkIds(updated)
        setPieces(updated)
        onPiecesChange?.(updated)
        return true
      }
      return false
    } catch (error) {
      return false
    }
  }, [onPiecesChange])

  const networks = useMemo(() => {
    const networkMap = new Map<string, BunkerPiece[]>()

    for (const piece of pieces) {
      const existing = networkMap.get(piece.networkId) || []
      networkMap.set(piece.networkId, [...existing, piece])
    }

    return Array.from(networkMap.entries()).map(([networkId, networkPieces]) => {
      const totalMaxHealth = networkPieces.reduce((sum, p) => sum + p.maxHealth, 0)
      const totalHealth = networkPieces.reduce((sum, p) => sum + p.health, 0)

      const network: BunkerNetwork = {
        id: networkId,
        pieces: networkPieces,
        baseId: networkPieces.find(p => p.isBase)?.id || null,
        totalMaxHealth,
        totalHealth,
        structuralIntegrity: 0,
        breachableHealthPercent: 0,
        breachableHealthThreshold: 0,
        compactnessBonus: 0,
        interiorEdges: 0,
        totalEdges: 0,
        totalCost: {
          basicMaterials: 0,
          concreteMaterials: 0
        },
        pieceCount: networkPieces.length
      }

      const stats = calculateBreachableHealth(network)
      network.structuralIntegrity = stats.structuralIntegrity
      network.breachableHealthPercent = stats.breachableHealthPercent
      network.breachableHealthThreshold = stats.breachableHealthThreshold
      network.compactnessBonus = stats.compactnessBonus
      network.interiorEdges = stats.interiorEdges
      network.totalEdges = stats.totalEdges

      network.totalCost = calculateTotalCost(networkPieces)

      return network
    })
  }, [pieces])

  return {
    pieces,
    networks,
    selectedPieceId,
    selectedType,
    rotation,
    isPlacing,
    placePiece,
    deletePiece,
    selectPiece,
    rotateSelection,
    startPlacing,
    stopPlacing,
    clearAll,
    addGarrison,
    setTier,
    setVariant,
    setGarrisonTier,
    toggleModification,
    saveDesign,
    loadDesign,
    exportToJSON,
    importFromJSON,
    listSaves,
    deleteSave
  }
}

export default useBunkerBuilder
