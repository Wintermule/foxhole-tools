'use client'

/**
 * Tactical Map Component - Real Foxhole WarAPI Integration
 * Advanced tactical visualization with React Leaflet
 * Inspired by foxhole-map-annotate but built for operation coordination
 */

import React, { useState, useEffect, useRef, useMemo } from 'react'
import dynamic from 'next/dynamic'
import { foxholeWarAPI, type FoxholeMap, type MapItem, type RegionInfo } from '@/services/foxholeWarAPI'
import { regionLocalToWorldCoords } from '@/lib/foxholeCoordinates'
import { getIconConfig } from '@/lib/foxholeIcons'
import { getAllRegionHexagons } from '@/lib/foxholeHexagons'
import { useGeomanDrawing } from '@/lib/tactical/useGeomanDrawing'
import type { DrawingGeometry } from '@/lib/tactical/coordinateSystem'
import DrawingToolbar, { type DrawingMode, type DrawingTool } from './tactical/DrawingToolbar'
import DrawingLayer, { type TacticalDrawing } from './tactical/DrawingLayer'
import MapEventHandler from './tactical/MapEventHandler'
import SpacebarPanHandler from './tactical/SpacebarPanHandler'
import MapResizeHandler from './tactical/MapResizeHandler'
import { useDrawingPersistence } from '@/hooks/useDrawingPersistence'
import { useFullscreen } from '@/hooks/useFullscreen'
import { useCinemaMode } from '@/hooks/useCinemaMode'
import CinemaControls from './tactical/CinemaControls'
import GarrisonArcLayer from './tactical/GarrisonArcLayer'
import GarrisonToolbar from './tactical/GarrisonToolbar'
import BunkerToolbar from './tactical/BunkerToolbar'
import type { BunkerBaseType, GarrisonType, PillboxType, UpgradeType } from '@/types/bunker-complex'
import type { BunkerComplex, BunkerComplexState } from '@/types/bunker-complex'
import { createEmptyComplex, createEmptyPattern, createEmptyPiece, BUNKER_CONSTANTS, calculateTechSharingPath } from '@/types/bunker-complex'
import { getNextAvailableGridPosition, autoConnectAdjacentPieces, rotateConnectionPoints, gridToWorld, worldToGrid, isGridPositionOccupied } from '@/lib/bunker-grid'
import BunkerComplexLayer from './tactical/BunkerComplexLayer'
import BunkerGridLayer from './tactical/BunkerGridLayer'
import BunkerPreviewLayer from './tactical/BunkerPreviewLayer'
import GarrisonPreviewLayer from './tactical/GarrisonPreviewLayer'
import type { GarrisonPosition } from '@/lib/ancient-algorithms/garrison-firing-arcs'
import { useGarrisonPlacement, type TacticalGarrison } from '@/hooks/useGarrisonPlacement'

// Dynamic import to handle Leaflet SSR issues
const MapContainer = dynamic(() => import('react-leaflet').then(mod => mod.MapContainer), { ssr: false })
const TileLayer = dynamic(() => import('react-leaflet').then(mod => mod.TileLayer), { ssr: false })
const Marker = dynamic(() => import('react-leaflet').then(mod => mod.Marker), { ssr: false })
const Popup = dynamic(() => import('react-leaflet').then(mod => mod.Popup), { ssr: false })
const Circle = dynamic(() => import('react-leaflet').then(mod => mod.Circle), { ssr: false })
const CircleMarker = dynamic(() => import('react-leaflet').then(mod => mod.CircleMarker), { ssr: false })
const Polygon = dynamic(() => import('react-leaflet').then(mod => mod.Polygon), { ssr: false })
const Polyline = dynamic(() => import('react-leaflet').then(mod => mod.Polyline), { ssr: false })

// Import Leaflet CSS in a client-side effect
if (typeof window !== 'undefined') {
  import('leaflet/dist/leaflet.css')
  import('@geoman-io/leaflet-geoman-free/dist/leaflet-geoman.css')
}

interface TacticalMapProps {
  selectedRegion?: string
  className?: string
  height?: string | 'full'
  minHeight?: string
  maxHeight?: string
  onRegionChange?: (regionId: string) => void
  showSquadPositions?: boolean
  squadPositions?: SquadPosition[]
  objectives?: TacticalObjective[]
  onMapClick?: (lat: number, lng: number) => void
  userRole?: 'commander' | 'squad_leader' | 'infantry'
  enableDrawing?: boolean
  operationId?: string
  userId?: string
}

interface SquadPosition {
  squadId: number
  squadName: string
  lat: number
  lng: number
  color: string
  memberCount: number
  status: 'active' | 'moving' | 'engaged'
}

interface TacticalObjective {
  id: string
  type: 'primary' | 'secondary' | 'defend'
  name: string
  lat: number
  lng: number
  status: 'pending' | 'in_progress' | 'completed' | 'failed'
  assignedSquads?: number[]
}

interface MapState {
  regions: RegionInfo[]
  allRegionData: Record<string, FoxholeMap>
  loading: boolean
  error: string | null
}

export const TacticalMap: React.FC<TacticalMapProps> = ({
  selectedRegion = 'DeadLandsHex',
  className = '',
  height = '600px',
  minHeight,
  maxHeight,
  onRegionChange,
  showSquadPositions = true,
  squadPositions = [],
  objectives = [],
  onMapClick,
  userRole = 'infantry',
  enableDrawing = false,
  operationId = 'demo-operation',
  userId = 'demo-user'
}) => {
  const computedHeight = height === 'full' ? '100vh' : height
  const containerStyle: React.CSSProperties = {
    height: computedHeight,
    ...(minHeight && { minHeight }),
    ...(maxHeight && { maxHeight })
  }
  const [mapState, setMapState] = useState<MapState>({
    regions: [],
    allRegionData: {},
    loading: true,
    error: null
  })

  const [mapReady, setMapReady] = useState(false)
  const [leafletCRS, setLeafletCRS] = useState<any>(null)
  const [DivIconClass, setDivIconClass] = useState<any>(null)
  const mapRef = useRef<any>(null)
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const { isFullscreen, toggle: toggleFullscreen, error: fullscreenError, isSupported: fullscreenSupported } = useFullscreen(mapContainerRef)
  const { isCinemaMode, shouldHideUI, toggleCinema, exitCinema } = useCinemaMode()

  const [drawingMode, setDrawingMode] = useState<DrawingMode>('view')
  const [activeTool, setActiveTool] = useState<DrawingTool>(null)
  const [drawingColor, setDrawingColor] = useState('#EF4444')
  const [lineWeight, setLineWeight] = useState(3)

  const [showGarrisonArcs, setShowGarrisonArcs] = useState(false)
  const [showMinRange, setShowMinRange] = useState(true)
  const [showAccuracyRadius, setShowAccuracyRadius] = useState(true)

  const [garrisons, setGarrisons] = useState<TacticalGarrison[]>([])

  const [bunkerComplexState, setBunkerComplexState] = useState<BunkerComplexState>({
    complexes: [],
    activeComplexId: null,
    activePatternId: null,
    editMode: 'piece'
  })
  const activePattern = useMemo(() => {
    if (!bunkerComplexState.activeComplexId || !bunkerComplexState.activePatternId) return null
    const activeComplex = bunkerComplexState.complexes.find(c => c.id === bunkerComplexState.activeComplexId)
    if (!activeComplex) return null
    return activeComplex.patterns.find(p => p.id === bunkerComplexState.activePatternId) || null
  }, [bunkerComplexState.complexes, bunkerComplexState.activeComplexId, bunkerComplexState.activePatternId])

  const [bunkerSelectedBaseType, setBunkerSelectedBaseType] = useState<BunkerBaseType | null>(null)
  const [bunkerSelectedGarrison, setBunkerSelectedGarrison] = useState<GarrisonType | null>(null)
  const [bunkerSelectedUpgradeType, setBunkerSelectedUpgradeType] = useState<UpgradeType | null>(null)
  const [bunkerMTDecayRadius, setBunkerMTDecayRadius] = useState(100)
  const [bunkerSelectedPillboxType, setBunkerSelectedPillboxType] = useState<PillboxType | null>(null)
  const [bunkerSelectedFaction, setBunkerSelectedFaction] = useState<'enemy' | 'friendly'>('enemy')
  const [bunkerSelectedTier, setBunkerSelectedTier] = useState<1 | 2 | 3>(1)
  const [bunkerSelectedRotation, setBunkerSelectedRotation] = useState<0 | 90 | 180 | 270>(0)
  const [bunkerSelectedPatternRotation, setBunkerSelectedPatternRotation] = useState(0)
  const [bunkerCursorPosition, setBunkerCursorPosition] = useState<{ lat: number, lng: number } | null>(null)
  const [trenchDrawingActive, setTrenchDrawingActive] = useState(false)
  const [trenchIsRoadCrossing, setTrenchIsRoadCrossing] = useState(false)
  const [trenchStartPiece, setTrenchStartPiece] = useState<{ complexId: string, patternId: string, pieceId: string } | null>(null)
  const {
    selectedType: garrisonSelectedType,
    rotation: garrisonRotation,
    tier: garrisonTier,
    isPlacing: isPlacingGarrison,
    cursorPosition: garrisonCursorPosition,
    changeType: changeGarrisonType,
    changeRotation: changeGarrisonRotation,
    changeTier: changeGarrisonTier,
    togglePlacing: toggleGarrisonPlacement,
    updateCursorPosition: updateGarrisonCursorPosition,
    placeGarrison,
    stopPlacing: stopGarrisonPlacing
  } = useGarrisonPlacement({
    onGarrisonCreate: (garrison) => {
      console.log('onGarrisonCreate called with:', garrison)
      const newGarrison: TacticalGarrison = {
        ...garrison,
        id: `garrison-${Date.now()}-${Math.random()}`,
        createdBy: userId,
        createdByRole: userRole
      }
      console.log('Creating garrison:', newGarrison)
      setGarrisons(prev => {
        const updated = [...prev, newGarrison]
        console.log('Updated garrisons array:', updated)
        return updated
      })
      setShowGarrisonArcs(true)
      console.log('showGarrisonArcs set to true')
    }
  })

  const canDraw = userRole === 'commander' || userRole === 'squad_leader'

  // Complex management functions
  const handleComplexCreate = () => {
    const newComplex = createEmptyComplex(
      bunkerSelectedFaction,
      userId,
      `${bunkerSelectedFaction === 'enemy' ? 'Enemy' : 'Friendly'} Complex ${bunkerComplexState.complexes.length + 1}`
    )
    setBunkerComplexState(prev => ({
      ...prev,
      complexes: [...prev.complexes, newComplex],
      activeComplexId: newComplex.id,
      activePatternId: null
    }))
  }

  const handleComplexDelete = (complexId: string) => {
    setBunkerComplexState(prev => ({
      ...prev,
      complexes: prev.complexes.filter(c => c.id !== complexId),
      activeComplexId: prev.activeComplexId === complexId ? null : prev.activeComplexId,
      activePatternId: prev.activeComplexId === complexId ? null : prev.activePatternId
    }))
  }

  const handleComplexRename = (complexId: string, newName: string) => {
    setBunkerComplexState(prev => ({
      ...prev,
      complexes: prev.complexes.map(c =>
        c.id === complexId ? { ...c, name: newName } : c
      )
    }))
  }

  const handleComplexSelect = (complexId: string | null) => {
    setBunkerComplexState(prev => ({
      ...prev,
      activeComplexId: complexId,
      activePatternId: null
    }))
  }

  const handlePieceClickForTrench = (complexId: string, patternId: string, pieceId: string) => {
    if (!trenchDrawingActive) return

    if (!trenchStartPiece) {
      setTrenchStartPiece({ complexId, patternId, pieceId })
      return
    }

    if (trenchStartPiece.patternId === patternId) {
      alert('Trenches must connect pieces from different patterns')
      setTrenchStartPiece(null)
      return
    }

    const complex = bunkerComplexState.complexes.find(c => c.id === complexId)
    if (!complex) return

    const startPattern = complex.patterns.find(p => p.id === trenchStartPiece.patternId)
    const endPattern = complex.patterns.find(p => p.id === patternId)
    const startPiece = startPattern?.pieces.find(p => p.id === trenchStartPiece.pieceId)
    const endPiece = endPattern?.pieces.find(p => p.id === pieceId)

    if (!startPiece || !endPiece || !startPattern || !endPattern) {
      setTrenchStartPiece(null)
      return
    }

    const startPos = gridToWorld(startPiece.gridPosition, startPattern.centerPosition, startPattern.rotation)
    const endPos = gridToWorld(endPiece.gridPosition, endPattern.centerPosition, endPattern.rotation)

    const distance = Math.sqrt(
      Math.pow((endPos.lat - startPos.lat) * 111000, 2) +
      Math.pow((endPos.lng - startPos.lng) * 111000, 2)
    )

    const maxLength = trenchIsRoadCrossing ? 20 : 7

    if (distance > maxLength) {
      alert(`Trench too long (${distance.toFixed(1)}m). Max: ${maxLength}m`)
      setTrenchStartPiece(null)
      return
    }

    const newTrench = {
      id: `trench-${Date.now()}-${Math.random()}`,
      startPieceId: trenchStartPiece.pieceId,
      endPieceId: pieceId,
      startConnectionPoint: 'north' as const,
      endConnectionPoint: 'south' as const,
      length: distance,
      isRoadCrossing: trenchIsRoadCrossing,
      pathCoordinates: [startPos, endPos]
    }

    setBunkerComplexState(prev => ({
      ...prev,
      complexes: prev.complexes.map(c =>
        c.id === complexId ? { ...c, trenches: [...c.trenches, newTrench] } : c
      )
    }))

    setTrenchStartPiece(null)
  }

  // Bunker placement functions
  const placeBunkerPiece = (lat: number, lng: number) => {
    if (!bunkerSelectedBaseType && !bunkerSelectedPillboxType) return

    let activeComplex = bunkerComplexState.complexes.find(c => c.id === bunkerComplexState.activeComplexId)

    if (!activeComplex) {
      activeComplex = createEmptyComplex(bunkerSelectedFaction, userId, `${bunkerSelectedFaction === 'enemy' ? 'Enemy' : 'Friendly'} Complex ${bunkerComplexState.complexes.length + 1}`)
      setBunkerComplexState(prev => ({
        ...prev,
        complexes: [...prev.complexes, activeComplex!],
        activeComplexId: activeComplex!.id
      }))
    }

    const activePattern = activeComplex.patterns.find(p => p.id === bunkerComplexState.activePatternId) ||
      createEmptyPattern({ lat, lng }, `Pattern ${activeComplex.patterns.length + 1}`, bunkerSelectedPatternRotation)

    if (!activeComplex.patterns.find(p => p.id === activePattern.id)) {
      activeComplex.patterns.push(activePattern)
    }

    if (bunkerSelectedBaseType) {
      const gridPosition = worldToGrid({ lat, lng }, activePattern.centerPosition, activePattern.rotation)

      if (isGridPositionOccupied(gridPosition, activePattern)) {
        console.warn('Grid position already occupied:', gridPosition)
        return
      }

      const newPiece = createEmptyPiece(bunkerSelectedBaseType, gridPosition, bunkerSelectedTier)
      newPiece.rotation = bunkerSelectedRotation
      newPiece.garrison = bunkerSelectedGarrison || undefined

      const baseConnectionPoints = bunkerSelectedBaseType === 'corner'
        ? { north: false, east: true, south: true, west: true }
        : { north: true, east: true, south: true, west: true }

      newPiece.connectionPoints = rotateConnectionPoints(baseConnectionPoints, bunkerSelectedRotation)

      activePattern.pieces.push(newPiece)

      const connectionsCreated = autoConnectAdjacentPieces(activePattern)

      if (newPiece.isBunkerBase) {
        activePattern.bunkerBaseIds.push(newPiece.id)
        activeComplex.bunkerBaseFunctions[newPiece.id] = {
          aiRadius: BUNKER_CONSTANTS.BUNKER_BASE.AI_RADIUS,
          decayRadius: BUNKER_CONSTANTS.BUNKER_BASE.DECAY_RADIUS,
          techSharing: {
            enabled: true,
            connectedPieceIds: [],
            pieceCount: 0
          }
        }
      }

      if (connectionsCreated > 0 || newPiece.isBunkerBase) {
        activePattern.bunkerBaseIds.forEach(bbId => {
          const bbFunc = activeComplex.bunkerBaseFunctions[bbId]
          if (bbFunc && bbFunc.techSharing.enabled) {
            const techPath = calculateTechSharingPath(bbId, activeComplex)
            bbFunc.techSharing.connectedPieceIds = techPath
            bbFunc.techSharing.pieceCount = techPath.length
          }
        })
      }
    }

    setBunkerComplexState(prev => ({
      ...prev,
      complexes: prev.complexes.map(c =>
        c.id === activeComplex!.id ? activeComplex! : c
      ),
      activePatternId: activePattern.id
    }))

    console.log('Placed bunker piece in complex:', activeComplex.name)
  }

  const deleteBunkerComplex = (complexId: string) => {
    setBunkerComplexState(prev => ({
      ...prev,
      complexes: prev.complexes.filter(c => c.id !== complexId),
      activeComplexId: prev.activeComplexId === complexId ? null : prev.activeComplexId
    }))
    console.log('Deleted complex:', complexId)
  }

  const { drawings, createDrawing, deleteDrawing, loading: drawingsLoading } = useDrawingPersistence({
    operationId,
    regionId: selectedRegion,
    userId,
    enabled: enableDrawing
  })

  // Initialize Leaflet client-side
  useEffect(() => {
    if (typeof window !== 'undefined') {
      import('leaflet').then((L) => {
        // Fix Leaflet marker icons using CDN
        delete (L.Icon.Default.prototype as any)._getIconUrl
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
          iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
        })
        setLeafletCRS(L.CRS.Simple)
        setDivIconClass(() => L.DivIcon)
        setMapReady(true)
      })
    }
  }, [])

  // Fetch all regions data
  useEffect(() => {
    const loadMapData = async () => {
      try {
        setMapState(prev => ({ ...prev, loading: true, error: null }))

        const regions = await foxholeWarAPI.getMaps()

        const allRegionDataPromises = regions.map(region =>
          foxholeWarAPI.getMapData(region.regionId)
            .then(data => [region.regionId, data] as [string, FoxholeMap])
            .catch(error => {
              console.warn(`Failed to load ${region.regionId}:`, error)
              return null
            })
        )

        const allRegionEntries = (await Promise.all(allRegionDataPromises)).filter(Boolean) as [string, FoxholeMap][]
        const allRegionData = Object.fromEntries(allRegionEntries)

        setMapState({
          regions,
          allRegionData,
          loading: false,
          error: null
        })
      } catch (error) {
        console.error('Failed to load map data:', error)
        setMapState(prev => ({
          ...prev,
          loading: false,
          error: error instanceof Error ? error.message : 'Failed to load map data'
        }))
      }
    }

    if (mapReady) {
      loadMapData()
    }
  }, [mapReady])

  // Refresh all regions data periodically for real-time updates
  useEffect(() => {
    if (!mapReady) return

    const refreshInterval = setInterval(async () => {
      try {
        const regions = mapState.regions.length > 0 ? mapState.regions : await foxholeWarAPI.getMaps()

        const allRegionDataPromises = regions.map(region =>
          foxholeWarAPI.getMapData(region.regionId)
            .then(data => [region.regionId, data] as [string, FoxholeMap])
            .catch(error => {
              console.warn(`Failed to refresh ${region.regionId}:`, error)
              return null
            })
        )

        const allRegionEntries = (await Promise.all(allRegionDataPromises)).filter(Boolean) as [string, FoxholeMap][]
        const allRegionData = Object.fromEntries(allRegionEntries)

        setMapState(prev => ({ ...prev, allRegionData }))
      } catch (error) {
        console.error('Failed to refresh map data:', error)
      }
    }, 120000) // Refresh every 2 minutes

    return () => clearInterval(refreshInterval)
  }, [mapReady, mapState.regions])

  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        if (isPlacingGarrison) {
          stopGarrisonPlacing()
        } else if (isCinemaMode) {
          exitCinema()
        }
      }
    }

    window.addEventListener('keydown', handleEscapeKey)
    return () => window.removeEventListener('keydown', handleEscapeKey)
  }, [isCinemaMode, exitCinema, isPlacingGarrison, stopGarrisonPlacing])

  // Process Foxhole structures for display from ALL regions
  const foxholeStructures = useMemo(() => {
    if (!mapState.allRegionData || Object.keys(mapState.allRegionData).length === 0) return []

    const structures = Object.entries(mapState.allRegionData).flatMap(([regionId, mapData]) =>
      mapData.mapItems
        .filter(item => foxholeWarAPI.isStrategicStructure(item.iconType))
        .map(item => {
          const [lat, lng] = regionLocalToWorldCoords(regionId, item.x, item.y)
          const iconConfig = getIconConfig(item.iconType, item.teamId as 'WARDENS' | 'COLONIALS' | 'NONE')
          return {
            ...item,
            regionId,
            lat,
            lng,
            iconConfig,
            color: iconConfig.color,
            name: iconConfig.name,
            faction: foxholeWarAPI.getFactionName(item.teamId)
          }
        })
    )

    console.log(`Foxhole Structures: ${structures.length} total across ${Object.keys(mapState.allRegionData).length} regions`)
    console.log('Sample structures:', structures.slice(0, 3))
    if (structures.length > 0) {
      console.log('First structure:', {
        region: structures[0].regionId,
        name: structures[0].name,
        lat: structures[0].lat,
        lng: structures[0].lng,
        inBounds: structures[0].lat >= -256 && structures[0].lat <= 0 && structures[0].lng >= 0 && structures[0].lng <= 256
      })
    }
    return structures
  }, [mapState.allRegionData])

  // Tactical objective markers
  const objectiveMarkers = useMemo(() => {
    return objectives.map(objective => {
      const colors = {
        primary: '#EF4444',
        secondary: '#F59E0B',
        defend: '#3B82F6'
      }

      const statusColors = {
        pending: '#6B7280',
        in_progress: '#F59E0B',
        completed: '#10B981',
        failed: '#EF4444'
      }

      return {
        ...objective,
        color: colors[objective.type],
        statusColor: statusColors[objective.status]
      }
    })
  }, [objectives])

  // Handle region selection
  const handleRegionChange = (regionId: string) => {
    if (onRegionChange) {
      onRegionChange(regionId)
    }
  }

  const handleDrawingCreate = async (geometry: DrawingGeometry) => {
    console.log('Drawing created:', geometry)

    const tempId = `temp-${Date.now()}`

    await createDrawing({
      geometry,
      properties: geometry.properties || {
        color: drawingColor,
        weight: lineWeight,
        arrows: geometry.type === 'LineString'
      },
      tempId
    })
  }

  const handleDrawingClick = (drawingId: string) => {
    console.log('Drawing clicked:', drawingId)
  }

  const handleMapClick = (event: any) => {
    if (event.latlng) {
      if (drawingMode === 'garrison' && isPlacingGarrison && garrisonSelectedType) {
        placeGarrison(event.latlng.lng, event.latlng.lat, selectedRegion)
      } else if (drawingMode === 'bunker' && (bunkerSelectedBaseType || bunkerSelectedPillboxType) && canDraw) {
        placeBunkerPiece(event.latlng.lat, event.latlng.lng)
      } else if (onMapClick) {
        onMapClick(event.latlng.lat, event.latlng.lng)
      }
    }
  }

  const handleMapMouseMove = (event: any) => {
    if (drawingMode === 'garrison' && isPlacingGarrison && event.latlng) {
      updateGarrisonCursorPosition(event.latlng.lat, event.latlng.lng)
    } else if (drawingMode === 'bunker' && (bunkerSelectedBaseType || bunkerSelectedPillboxType) && event.latlng) {
      setBunkerCursorPosition({ lat: event.latlng.lat, lng: event.latlng.lng })
    }
  }

  useGeomanDrawing({
    map: mapRef.current,
    enabled: enableDrawing && drawingMode === 'draw' && canDraw,
    tool: activeTool,
    pathOptions: {
      color: drawingColor,
      weight: lineWeight
    },
    currentRegion: selectedRegion,
    onDrawCreate: handleDrawingCreate
  })

  if (!mapReady) {
    return (
      <div className={`${className} flex items-center justify-center bg-gray-800 rounded-lg`} style={containerStyle}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
          <p className="text-gray-300 text-sm">Initializing tactical map...</p>
        </div>
      </div>
    )
  }

  if (mapState.loading) {
    return (
      <div className={`${className} flex items-center justify-center bg-gray-800 rounded-lg`} style={containerStyle}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
          <p className="text-gray-300 text-sm">Loading Foxhole war data...</p>
        </div>
      </div>
    )
  }

  if (mapState.error) {
    return (
      <div className={`${className} flex items-center justify-center bg-gray-800 rounded-lg border border-red-500/30`} style={containerStyle}>
        <div className="text-center p-6">
          <div className="text-red-400 text-lg mb-2">⚠️</div>
          <p className="text-red-300 text-sm mb-2">Map Connection Failed</p>
          <p className="text-gray-400 text-xs">{mapState.error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-3 bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-xs transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div
      ref={mapContainerRef}
      className={`${className} ${isFullscreen ? 'fixed inset-0 z-[9999] flex flex-col bg-gray-950' : 'relative'} space-y-3 transition-all duration-[324ms] ease-out`}
      style={!isFullscreen ? undefined : undefined}
    >
      {enableDrawing && (
        <div
          className={`transition-opacity duration-[324ms] ${shouldHideUI ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
        >
          <DrawingToolbar
            mode={drawingMode}
            onModeChange={setDrawingMode}
            activeTool={activeTool}
            onToolChange={setActiveTool}
            userRole={userRole}
            drawingColor={drawingColor}
            onColorChange={setDrawingColor}
            lineWeight={lineWeight}
            onLineWeightChange={setLineWeight}
          />
        </div>
      )}

      {enableDrawing && drawingMode === 'garrison' && canDraw && (
        <div
          className={`transition-opacity duration-[324ms] ${shouldHideUI ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
        >
          <GarrisonToolbar
            selectedType={garrisonSelectedType}
            onTypeChange={changeGarrisonType}
            rotation={garrisonRotation}
            onRotationChange={changeGarrisonRotation}
            tier={garrisonTier}
            onTierChange={changeGarrisonTier}
            isPlacing={isPlacingGarrison}
            onPlacementToggle={toggleGarrisonPlacement}
          />
        </div>
      )}

      {enableDrawing && drawingMode === 'bunker' && canDraw && (
        <div
          className={`transition-opacity duration-[324ms] ${shouldHideUI ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
        >
          <BunkerToolbar
            selectedBaseType={bunkerSelectedBaseType}
            onBaseTypeChange={setBunkerSelectedBaseType}
            selectedGarrison={bunkerSelectedGarrison}
            onGarrisonChange={setBunkerSelectedGarrison}
            selectedPillboxType={bunkerSelectedPillboxType}
            onPillboxTypeChange={setBunkerSelectedPillboxType}
            selectedUpgradeType={bunkerSelectedUpgradeType}
            onUpgradeTypeChange={setBunkerSelectedUpgradeType}
            selectedFaction={bunkerSelectedFaction}
            onFactionChange={setBunkerSelectedFaction}
            selectedTier={bunkerSelectedTier}
            onTierChange={setBunkerSelectedTier}
            selectedRotation={bunkerSelectedRotation}
            onRotationChange={setBunkerSelectedRotation}
            selectedPatternRotation={bunkerSelectedPatternRotation}
            onPatternRotationChange={setBunkerSelectedPatternRotation}
            mtDecayRadius={bunkerMTDecayRadius}
            onMTDecayRadiusChange={setBunkerMTDecayRadius}
            complexes={bunkerComplexState.complexes}
            activeComplexId={bunkerComplexState.activeComplexId}
            onComplexSelect={handleComplexSelect}
            onComplexCreate={handleComplexCreate}
            onComplexDelete={handleComplexDelete}
            onComplexRename={handleComplexRename}
            trenchDrawingActive={trenchDrawingActive}
            onTrenchDrawingToggle={setTrenchDrawingActive}
            trenchIsRoadCrossing={trenchIsRoadCrossing}
            onTrenchIsRoadCrossingChange={setTrenchIsRoadCrossing}
            userRole={userRole}
          />
        </div>
      )}

      <div className={isFullscreen ? "relative flex-1 flex flex-col min-h-0" : "relative"}>
      {/* Region Selector */}
      <div
        className={`absolute top-4 left-4 z-[1000] transition-opacity duration-[324ms] ${shouldHideUI ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
      >
        <select
          value={selectedRegion}
          onChange={(e) => handleRegionChange(e.target.value)}
          className="bg-gray-900/90 backdrop-blur-sm border border-gray-600 rounded px-3 py-2 text-sm text-white"
        >
          {mapState.regions.map(region => (
            <option key={region.regionId} value={region.regionId}>
              {region.regionName}
            </option>
          ))}
        </select>
      </div>

      {/* Map Status Indicator & Control Buttons */}
      <div
        className={`absolute top-4 right-4 z-[1000] flex items-start gap-2 transition-opacity duration-[324ms] ${shouldHideUI ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
      >
        <div className="bg-gray-900/90 backdrop-blur-sm border border-gray-600 rounded px-3 py-2 text-xs text-white">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            <span>Live War Data</span>
          </div>
          {mapState.currentMapData && (
            <div className="text-gray-400 mt-1">
              Updated: {new Date(mapState.currentMapData.lastUpdated).toLocaleTimeString()}
            </div>
          )}
        </div>

        <button
          onClick={() => setShowGarrisonArcs(!showGarrisonArcs)}
          className={`bg-gray-900/90 backdrop-blur-sm border rounded px-3 py-2 text-white hover:bg-gray-800 transition-colors ${showGarrisonArcs ? 'border-purple-500' : 'border-gray-600'}`}
          title={showGarrisonArcs ? "Hide garrison firing arcs" : "Show garrison firing arcs"}
        >
          🎯
        </button>

        <button
          onClick={toggleCinema}
          className="bg-gray-900/90 backdrop-blur-sm border border-gray-600 rounded px-3 py-2 text-white hover:bg-gray-800 transition-colors"
          title={isCinemaMode ? "Exit cinema mode" : "Enter cinema mode"}
        >
          🎬
        </button>

        {fullscreenSupported && (
          <button
            onClick={toggleFullscreen}
            className="bg-gray-900/90 backdrop-blur-sm border border-gray-600 rounded px-3 py-2 text-white hover:bg-gray-800 transition-colors"
            title={isFullscreen ? "Exit fullscreen (ESC)" : "Enter fullscreen (F11 or click)"}
          >
            {isFullscreen ? '⛶' : '⛶'}
          </button>
        )}

        {fullscreenError && (
          <div className="bg-red-900/90 backdrop-blur-sm border border-red-600 rounded px-3 py-2 text-xs text-red-200 max-w-xs">
            {fullscreenError}
          </div>
        )}
      </div>

      {/* Leaflet Map */}
      <div style={isFullscreen ? { flex: '1 1 0%', minHeight: 0 } : containerStyle} className="rounded-lg overflow-hidden">
        <MapContainer
          ref={mapRef}
          center={[-128, 128]}
          zoom={3}
          minZoom={1}
          maxZoom={8}
          preferCanvas={true}
          zoomAnimation={true}
          fadeAnimation={true}
          markerZoomAnimation={true}
          inertia={true}
          inertiaDeceleration={3400}
          inertiaMaxSpeed={1400}
          wheelDebounceTime={50}
          wheelPxPerZoomLevel={55}
          zoomSnap={0.25}
          zoomDelta={0.5}
          maxBounds={[[-256, 0], [0, 256]]}
          crs={leafletCRS}
          style={{ height: '100%', width: '100%' }}
          className="tactical-map"
        >
          {/* Map Resize Handler - Handles fullscreen & container size changes */}
          <MapResizeHandler />

          {/* Map Event Handler - Controls dragging behavior */}
          <MapEventHandler
            drawMode={drawingMode === 'draw' && activeTool !== null}
            onClick={handleMapClick}
            onMouseMove={handleMapMouseMove}
          />

          {/* Spacebar Pan Handler - Enables space+drag panning in draw mode */}
          {enableDrawing && (
            <SpacebarPanHandler
              drawMode={drawingMode === 'draw'}
              enabled={canDraw}
            />
          )}

          {/* Foxhole World Map Tiles */}
          <TileLayer
            url="https://raw.githubusercontent.com/Kastow/Foxhole-Map-Tiles/master/Tiles/{z}/{z}_{x}_{y}.png"
            attribution='&copy; <a href="https://clapfoot.com/">Clapfoot Inc.</a> | Tiles by <a href="https://github.com/Kastow/Foxhole-Map-Tiles">Kastow, NoUDerp, Sentsu</a>'
            minZoom={1}
            maxZoom={8}
            maxNativeZoom={5}
            noWrap={true}
            className="leaflet-tile-no-grid"
          />

          {/* Region Hexagon Borders */}
          {(() => {
            const hexagons = getAllRegionHexagons()
            return Object.entries(hexagons).map(([regionId, vertices]) => (
              <Polygon
                key={`hex-${regionId}`}
                positions={vertices}
                pathOptions={{
                  color: '#6B7280',
                  weight: 1,
                  fillOpacity: 0,
                  dashArray: '5, 5'
                }}
              />
            ))
          })()}

          {/* Foxhole Strategic Structures - Canvas-optimized CircleMarkers */}
          {CircleMarker && foxholeStructures.map((structure, index) => (
            <CircleMarker
              key={`structure-${index}`}
              center={[structure.lat, structure.lng]}
              radius={8}
              pathOptions={{
                fillColor: structure.iconConfig.color,
                fillOpacity: 0.85,
                color: '#FFFFFF',
                weight: 2,
                className: 'structure-marker'
              }}
            >
              <Popup>
                <div className="min-w-[200px]">
                  <div className="font-bold text-lg text-gray-900 mb-2">
                    {structure.name}
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                      structure.teamId === 'WARDENS'
                        ? 'bg-blue-500 text-white'
                        : structure.teamId === 'COLONIALS'
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-400 text-white'
                    }`}>
                      {structure.faction}
                    </div>
                  </div>
                  <div className="text-sm text-gray-600 border-t pt-2">
                    <div>Region: <span className="font-medium">{structure.regionId}</span></div>
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          ))}

          {/* Squad Positions */}
          {showSquadPositions && squadPositions.map((squad) => (
            <Circle
              key={`squad-${squad.squadId}`}
              center={[squad.lat, squad.lng]}
              radius={3}
              pathOptions={{
                color: squad.color,
                fillColor: squad.color,
                fillOpacity: 0.4,
                weight: 3,
                dashArray: squad.status === 'moving' ? '10, 10' : undefined
              }}
            >
              <Popup>
                <div className="text-center">
                  <div className="font-bold text-gray-900">{squad.squadName}</div>
                  <div className="text-sm text-gray-600">{squad.memberCount} members</div>
                  <div className="text-xs text-gray-500 capitalize">Status: {squad.status}</div>
                </div>
              </Popup>
            </Circle>
          ))}

          {/* Tactical Objectives */}
          {objectiveMarkers.map((objective) => (
            <Circle
              key={`objective-${objective.id}`}
              center={[objective.lat, objective.lng]}
              radius={4}
              pathOptions={{
                color: objective.color,
                fillColor: objective.statusColor,
                fillOpacity: 0.5,
                weight: 4
              }}
            >
              <Popup>
                <div className="text-center">
                  <div className="font-bold text-gray-900">{objective.name}</div>
                  <div className="text-sm text-gray-600 capitalize">{objective.type} Objective</div>
                  <div className="text-xs text-gray-500 capitalize">Status: {objective.status.replace('_', ' ')}</div>
                  {objective.assignedSquads && (
                    <div className="text-xs text-gray-500 mt-1">
                      Assigned squads: {objective.assignedSquads.join(', ')}
                    </div>
                  )}
                </div>
              </Popup>
            </Circle>
          ))}

          {enableDrawing && (
            <DrawingLayer
              drawings={drawings}
              currentRegion={selectedRegion}
              onDrawingClick={handleDrawingClick}
            />
          )}

          <GarrisonArcLayer
            garrisons={garrisons.map(g => ({
              type: g.type,
              x: g.x,
              y: g.y,
              rotation: g.rotation,
              ...(g.tier && { tier: g.tier })
            }))}
            visible={showGarrisonArcs}
            showMinRange={showMinRange}
            showAccuracyRadius={showAccuracyRadius}
          />

          <GarrisonPreviewLayer
            garrisonType={garrisonSelectedType}
            rotation={garrisonRotation}
            tier={garrisonTier}
            cursorPosition={garrisonCursorPosition}
            visible={drawingMode === 'garrison' && isPlacingGarrison}
          />

          <BunkerComplexLayer
            complexes={bunkerComplexState.complexes}
            onComplexClick={(complexId) => console.log('Complex clicked:', complexId)}
            onPieceClick={handlePieceClickForTrench}
            onComplexDelete={deleteBunkerComplex}
            visible={true}
            showBBRadius={true}
            showMTRadius={true}
            showTrenches={true}
          />

          <BunkerGridLayer
            visible={drawingMode === 'bunker' && (bunkerSelectedBaseType !== null || bunkerSelectedPillboxType !== null)}
            centerPosition={bunkerCursorPosition}
            gridRadius={15}
            activePattern={activePattern}
          />

          <BunkerPreviewLayer
            baseType={bunkerSelectedBaseType}
            garrison={bunkerSelectedGarrison}
            pillboxType={bunkerSelectedPillboxType}
            faction={bunkerSelectedFaction}
            tier={bunkerSelectedTier}
            rotation={bunkerSelectedRotation}
            cursorPosition={bunkerCursorPosition}
            visible={drawingMode === 'bunker' && (bunkerSelectedBaseType !== null || bunkerSelectedPillboxType !== null)}
            activePattern={activePattern}
            snapToGrid={true}
          />
        </MapContainer>
      </div>
      </div>

      {/* Map Legend */}
      <div className="absolute bottom-4 left-4 z-[1000]">
        <div className="bg-gray-900/90 backdrop-blur-sm border border-gray-600 rounded p-3 text-xs text-white">
          <div className="font-medium mb-2">Map Legend</div>
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span>Warden Structures</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>Colonial Structures</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span>Primary Objectives</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <span>Secondary Objectives</span>
            </div>
          </div>
        </div>
      </div>

      {isCinemaMode && <CinemaControls onExit={exitCinema} />}
    </div>
  )
}

export default TacticalMap