'use client'

import React, { useEffect, useRef } from 'react'
import { useMap } from 'react-leaflet'
import { coordinateSystem, type DrawingGeometry } from '@/lib/tactical/coordinateSystem'
import type { Map as LeafletMap } from 'leaflet'

export interface TacticalDrawing {
  id: string
  geometryType: string
  coordinates: number[][]
  anchorRegionId: string
  properties: {
    color: string
    weight: number
    arrows?: boolean
    label?: string
  }
  createdBy: string
  createdByRole: string
}

interface DrawingLayerProps {
  drawings: TacticalDrawing[]
  currentRegion: string
  onDrawingClick?: (drawingId: string) => void
}

export const DrawingLayer: React.FC<DrawingLayerProps> = ({
  drawings,
  currentRegion,
  onDrawingClick
}) => {
  const map = useMap()
  const layersRef = useRef<Map<string, any>>(new Map())
  const decoratorsRef = useRef<Map<string, any>>(new Map())

  useEffect(() => {
    if (!map) return

    const renderDrawings = async () => {
      const L = await import('leaflet')

      layersRef.current.forEach(layer => {
        map.removeLayer(layer)
      })
      decoratorsRef.current.forEach(decorator => {
        map.removeLayer(decorator)
      })
      layersRef.current.clear()
      decoratorsRef.current.clear()

      const visibleDrawings = drawings.filter(
        d => d.anchorRegionId === currentRegion
      )

      for (const drawing of visibleDrawings) {
        try {
          const leafletCoords = coordinateSystem.convertGeometryToLeaflet({
            type: drawing.geometryType as any,
            coordinates: drawing.coordinates,
            regionId: drawing.anchorRegionId,
            touchedRegions: [drawing.anchorRegionId]
          })

          let layer: any

          if (drawing.geometryType === 'LineString') {
            layer = (L as any).polyline(leafletCoords, {
              color: drawing.properties.color,
              weight: drawing.properties.weight,
              opacity: 0.8
            })

            if (drawing.properties.arrows) {
              try {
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
                        color: drawing.properties.color,
                        weight: 2
                      }
                    })
                  }]
                })

                decorator.addTo(map)
                decoratorsRef.current.set(drawing.id, decorator)
              } catch (error) {
                console.error('Failed to add arrow decorator:', error)
              }
            }
          } else if (drawing.geometryType === 'Polygon') {
            layer = (L as any).polygon(leafletCoords, {
              color: drawing.properties.color,
              weight: drawing.properties.weight,
              fillColor: drawing.properties.color,
              fillOpacity: 0.2
            })
          } else if (drawing.geometryType === 'Point') {
            const [lat, lng] = leafletCoords[0]
            layer = (L as any).marker([lat, lng])
          } else if (drawing.geometryType === 'Circle') {
            const [lat, lng, radius] = leafletCoords[0]
            layer = (L as any).circle([lat, lng], {
              radius: radius || 100,
              color: drawing.properties.color,
              weight: drawing.properties.weight,
              fillColor: drawing.properties.color,
              fillOpacity: 0.2
            })
          }

          if (layer) {
            if (drawing.properties.label) {
              layer.bindPopup(drawing.properties.label)
            }

            if (onDrawingClick) {
              layer.on('click', () => onDrawingClick(drawing.id))
            }

            layer.addTo(map)
            layersRef.current.set(drawing.id, layer)
          }
        } catch (error) {
          console.error(`Failed to render drawing ${drawing.id}:`, error)
        }
      }
    }

    renderDrawings()

    return () => {
      layersRef.current.forEach(layer => {
        try {
          map.removeLayer(layer)
        } catch (e) {
          console.warn('Error removing layer:', e)
        }
      })
      decoratorsRef.current.forEach(decorator => {
        try {
          map.removeLayer(decorator)
        } catch (e) {
          console.warn('Error removing decorator:', e)
        }
      })
      layersRef.current.clear()
      decoratorsRef.current.clear()
    }
  }, [map, drawings, currentRegion, onDrawingClick])

  return null
}

export default DrawingLayer
