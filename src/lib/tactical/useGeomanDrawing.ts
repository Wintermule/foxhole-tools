import { useEffect, useRef } from 'react'
import type { Map as LeafletMap, Layer, PM, PathOptions } from 'leaflet'
import { coordinateSystem, type DrawingGeometry } from './coordinateSystem'

export type GeomanTool = 'Polygon' | 'Line' | 'Marker' | 'Circle' | 'Text'

interface UseGeomanDrawingProps {
  map: LeafletMap | null
  enabled: boolean
  tool: 'polyline' | 'polygon' | 'marker' | 'circle' | 'text' | null
  pathOptions: PathOptions
  currentRegion: string
  onDrawCreate?: (geometry: DrawingGeometry) => void
  onDrawUpdate?: (layerId: string, geometry: DrawingGeometry) => void
  onDrawRemove?: (layerId: string) => void
}

const TOOL_MAP: Record<string, GeomanTool> = {
  polyline: 'Line',
  polygon: 'Polygon',
  marker: 'Marker',
  circle: 'Circle',
  text: 'Text'
}

export const useGeomanDrawing = ({
  map,
  enabled,
  tool,
  pathOptions,
  currentRegion,
  onDrawCreate,
  onDrawUpdate,
  onDrawRemove
}: UseGeomanDrawingProps) => {
  const geomanInitialized = useRef(false)
  const decoratorsRef = useRef<Map<string, any>>(new Map())

  useEffect(() => {
    if (typeof window === 'undefined' || !map) return

    const initGeoman = async () => {
      if (geomanInitialized.current) return

      try {
        await import('@geoman-io/leaflet-geoman-free')
        await import('@geoman-io/leaflet-geoman-free/dist/leaflet-geoman.css')

        if (map.pm) {
          map.pm.addControls({
            position: 'topright',
            drawMarker: false,
            drawCircleMarker: false,
            drawPolyline: false,
            drawRectangle: false,
            drawPolygon: false,
            drawCircle: false,
            drawText: false,
            editMode: false,
            dragMode: false,
            cutPolygon: false,
            removalMode: false,
            rotateMode: false
          })

          geomanInitialized.current = true
        }
      } catch (error) {
        console.error('Failed to initialize Geoman:', error)
      }
    }

    initGeoman()
  }, [map])

  useEffect(() => {
    if (!map?.pm || !geomanInitialized.current) return

    map.pm.setPathOptions(pathOptions)
  }, [map, pathOptions])

  useEffect(() => {
    if (!map?.pm || !geomanInitialized.current) return

    if (enabled && tool) {
      const geomanTool = TOOL_MAP[tool]
      if (geomanTool) {
        map.pm.enableDraw(geomanTool, {
          snappable: true,
          snapDistance: 20,
          allowSelfIntersection: false,
          finishOn: 'dblclick',
          ...pathOptions
        })
      }
    } else {
      map.pm.disableDraw()
    }

    return () => {
      if (map?.pm) {
        map.pm.disableDraw()
      }
    }
  }, [map, enabled, tool, pathOptions])

  useEffect(() => {
    if (!map || !geomanInitialized.current) return

    const handleCreate = async (e: any) => {
      const layer = e.layer

      let coords: number[][] = []
      let geometryType: DrawingGeometry['type'] = 'Point'

      if (layer.getLatLngs) {
        const latLngs = layer.getLatLngs()
        if (Array.isArray(latLngs[0])) {
          coords = latLngs[0].map((ll: any) => [ll.lat, ll.lng])
          geometryType = 'Polygon'
        } else {
          coords = latLngs.map((ll: any) => [ll.lat, ll.lng])
          geometryType = 'LineString'
        }
      } else if (layer.getLatLng) {
        const ll = layer.getLatLng()
        coords = [[ll.lat, ll.lng]]
        geometryType = 'Point'
      } else if (layer instanceof (await import('leaflet')).Circle) {
        const ll = layer.getLatLng()
        const radius = layer.getRadius()
        coords = [[ll.lat, ll.lng, radius]]
        geometryType = 'Circle'
      }

      const geometry = coordinateSystem.convertGeometryToFoxhole(
        coords,
        geometryType,
        currentRegion
      )

      geometry.properties = {
        color: pathOptions.color || '#3B82F6',
        weight: pathOptions.weight || 3,
        arrows: geometryType === 'LineString'
      }

      if (geometryType === 'LineString') {
        const L = await import('leaflet')
        const polylineDecorator = await import('leaflet-polylinedecorator')

        const decorator = (L as any).polylineDecorator(layer, {
          patterns: [{
            offset: '100%',
            repeat: 0,
            symbol: (L as any).Symbol.arrowHead({
              pixelSize: 15,
              polygon: false,
              pathOptions: {
                stroke: true,
                color: pathOptions.color || '#3B82F6',
                weight: 2
              }
            })
          }]
        })

        decorator.addTo(map)

        const layerId = (layer as any)._leaflet_id.toString()
        decoratorsRef.current.set(layerId, decorator)
      }

      if (onDrawCreate) {
        onDrawCreate(geometry)
      }
    }

    const handleUpdate = (e: any) => {
      const layer = e.layer
      const layerId = (layer as any)._leaflet_id?.toString()

      if (layerId && onDrawUpdate) {
        onDrawUpdate(layerId, {} as DrawingGeometry)
      }
    }

    const handleRemove = (e: any) => {
      const layer = e.layer
      const layerId = (layer as any)._leaflet_id?.toString()

      if (layerId) {
        const decorator = decoratorsRef.current.get(layerId)
        if (decorator && map) {
          map.removeLayer(decorator)
          decoratorsRef.current.delete(layerId)
        }

        if (onDrawRemove) {
          onDrawRemove(layerId)
        }
      }
    }

    map.on('pm:create', handleCreate)
    map.on('pm:update', handleUpdate)
    map.on('pm:remove', handleRemove)

    return () => {
      map.off('pm:create', handleCreate)
      map.off('pm:update', handleUpdate)
      map.off('pm:remove', handleRemove)
    }
  }, [map, currentRegion, onDrawCreate, onDrawUpdate, onDrawRemove, pathOptions])

  useEffect(() => {
    if (!map?.pm || !enabled) return

    map.pm.disableGlobalEditMode()
    map.pm.disableGlobalRemovalMode()
  }, [map, enabled])

  return {
    ready: geomanInitialized.current
  }
}

export default useGeomanDrawing
