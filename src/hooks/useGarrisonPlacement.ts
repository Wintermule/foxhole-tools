import { useState, useCallback } from 'react'
import { GarrisonType } from '@/lib/ancient-algorithms/garrison-firing-arcs'

export interface TacticalGarrison {
  id: string
  type: GarrisonType
  x: number
  y: number
  rotation: number
  tier?: 1 | 2 | 3
  anchorRegionId: string
  createdBy: string
  createdByRole: string
}

interface UseGarrisonPlacementProps {
  onGarrisonCreate?: (garrison: Omit<TacticalGarrison, 'id' | 'createdBy' | 'createdByRole'>) => void
  onGarrisonUpdate?: (garrisonId: string, updates: Partial<TacticalGarrison>) => void
  onGarrisonDelete?: (garrisonId: string) => void
}

export const useGarrisonPlacement = ({
  onGarrisonCreate,
  onGarrisonUpdate,
  onGarrisonDelete
}: UseGarrisonPlacementProps = {}) => {
  const [selectedType, setSelectedType] = useState<GarrisonType | null>(null)
  const [rotation, setRotation] = useState(0)
  const [tier, setTier] = useState<1 | 2 | 3>(1)
  const [isPlacing, setIsPlacing] = useState(false)
  const [selectedGarrisonId, setSelectedGarrisonId] = useState<string | null>(null)
  const [cursorPosition, setCursorPosition] = useState<{ lat: number; lng: number } | null>(null)

  const startPlacing = useCallback(() => {
    console.log('startPlacing called, selectedType:', selectedType)
    if (selectedType) {
      setIsPlacing(true)
      console.log('isPlacing set to true')
    } else {
      console.log('Cannot start placing: no selectedType')
    }
  }, [selectedType])

  const stopPlacing = useCallback(() => {
    console.log('stopPlacing called')
    setIsPlacing(false)
    setCursorPosition(null)
  }, [])

  const togglePlacing = useCallback(() => {
    console.log('togglePlacing called, isPlacing:', isPlacing)
    if (isPlacing) {
      stopPlacing()
    } else {
      startPlacing()
    }
  }, [isPlacing, startPlacing, stopPlacing])

  const updateCursorPosition = useCallback((lat: number, lng: number) => {
    if (isPlacing) {
      setCursorPosition({ lat, lng })
    }
  }, [isPlacing])

  const placeGarrison = useCallback((x: number, y: number, regionId: string) => {
    console.log('placeGarrison called:', { x, y, regionId, selectedType, rotation, tier })

    if (!selectedType) {
      console.log('No selectedType, returning early')
      return
    }

    const garrison: Omit<TacticalGarrison, 'id' | 'createdBy' | 'createdByRole'> = {
      type: selectedType,
      x,
      y,
      rotation,
      anchorRegionId: regionId
    }

    if (selectedType === GarrisonType.ARTILLERY) {
      garrison.tier = tier
    }

    console.log('About to call onGarrisonCreate with:', garrison)

    if (onGarrisonCreate) {
      onGarrisonCreate(garrison)
    } else {
      console.log('onGarrisonCreate is not defined!')
    }

    console.log('Calling stopPlacing')
    stopPlacing()
  }, [selectedType, rotation, tier, onGarrisonCreate, stopPlacing])

  const selectGarrison = useCallback((garrisonId: string | null) => {
    setSelectedGarrisonId(garrisonId)
    if (garrisonId === null) {
      stopPlacing()
    }
  }, [stopPlacing])

  const updateGarrison = useCallback((garrisonId: string, updates: Partial<TacticalGarrison>) => {
    if (onGarrisonUpdate) {
      onGarrisonUpdate(garrisonId, updates)
    }
  }, [onGarrisonUpdate])

  const deleteGarrison = useCallback((garrisonId: string) => {
    if (onGarrisonDelete) {
      onGarrisonDelete(garrisonId)
    }
    setSelectedGarrisonId(null)
  }, [onGarrisonDelete])

  const changeType = useCallback((type: GarrisonType | null) => {
    console.log('changeType called with:', type)
    setSelectedType(type)
    if (type === null) {
      stopPlacing()
    }
  }, [stopPlacing])

  const changeRotation = useCallback((newRotation: number) => {
    const normalized = newRotation % 360
    setRotation(normalized < 0 ? normalized + 360 : normalized)

    if (selectedGarrisonId && onGarrisonUpdate) {
      onGarrisonUpdate(selectedGarrisonId, { rotation: normalized < 0 ? normalized + 360 : normalized })
    }
  }, [selectedGarrisonId, onGarrisonUpdate])

  const changeTier = useCallback((newTier: 1 | 2 | 3) => {
    setTier(newTier)

    if (selectedGarrisonId && onGarrisonUpdate) {
      onGarrisonUpdate(selectedGarrisonId, { tier: newTier })
    }
  }, [selectedGarrisonId, onGarrisonUpdate])

  const resetSelection = useCallback(() => {
    setSelectedType(null)
    setRotation(0)
    setTier(1)
    setIsPlacing(false)
    setSelectedGarrisonId(null)
    setCursorPosition(null)
  }, [])

  return {
    selectedType,
    rotation,
    tier,
    isPlacing,
    selectedGarrisonId,
    cursorPosition,
    changeType,
    changeRotation,
    changeTier,
    startPlacing,
    stopPlacing,
    togglePlacing,
    updateCursorPosition,
    placeGarrison,
    selectGarrison,
    updateGarrison,
    deleteGarrison,
    resetSelection
  }
}

export default useGarrisonPlacement
