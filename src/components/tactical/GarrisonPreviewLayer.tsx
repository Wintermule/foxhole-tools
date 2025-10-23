'use client'

import { useEffect } from 'react'
import { useMap } from 'react-leaflet'
import L from 'leaflet'
import {
  GarrisonType,
  calculateFiringArc,
  type GarrisonPosition
} from '@/lib/ancient-algorithms/garrison-firing-arcs'

interface GarrisonPreviewLayerProps {
  garrisonType: GarrisonType | null
  rotation: number
  tier?: 1 | 2 | 3
  cursorPosition: { lat: number; lng: number } | null
  visible: boolean
}

const GARRISON_COLORS: Record<GarrisonType, string> = {
  [GarrisonType.RIFLE]: '#4A90E2',
  [GarrisonType.MG]: '#F5A623',
  [GarrisonType.AT]: '#D0021B',
  [GarrisonType.ARTILLERY]: '#7B68EE',
  [GarrisonType.COASTAL]: '#1E90FF',
}

function createArcPath(
  arc: ReturnType<typeof calculateFiringArc>,
  center: L.LatLng
): L.LatLng[] {
  const points: L.LatLng[] = []
  const numPoints = 64

  if (arc.startAngle === -180 && arc.endAngle === 180) {
    for (let i = 0; i <= numPoints; i++) {
      const angle = (i / numPoints) * 360
      const angleRad = (angle * Math.PI) / 180
      const x = center.lng + (arc.range * Math.cos(angleRad)) / 111320
      const y = center.lat + (arc.range * Math.sin(angleRad)) / 110540
      points.push(L.latLng(y, x))
    }
  } else {
    points.push(center)

    const startAngleRad = ((arc.startAngle + arc.rotation) * Math.PI) / 180
    const endAngleRad = ((arc.endAngle + arc.rotation) * Math.PI) / 180

    for (let i = 0; i <= numPoints; i++) {
      const t = i / numPoints
      const angleRad = startAngleRad + t * (endAngleRad - startAngleRad)
      const x = center.lng + (arc.range * Math.cos(angleRad)) / 111320
      const y = center.lat + (arc.range * Math.sin(angleRad)) / 110540
      points.push(L.latLng(y, x))
    }

    points.push(center)
  }

  return points
}

export function GarrisonPreviewLayer({
  garrisonType,
  rotation,
  tier = 1,
  cursorPosition,
  visible
}: GarrisonPreviewLayerProps) {
  const map = useMap()

  useEffect(() => {
    if (!visible || !garrisonType || !cursorPosition || !map) return

    const garrisonPosition: GarrisonPosition = {
      type: garrisonType,
      x: cursorPosition.lng,
      y: cursorPosition.lat,
      rotation: rotation
    }

    const arc = calculateFiringArc(garrisonPosition, tier)
    const center = L.latLng(cursorPosition.lat, cursorPosition.lng)
    const color = GARRISON_COLORS[garrisonType]

    const arcPath = createArcPath(arc, center)
    const previewPolygon = L.polygon(arcPath, {
      color: color,
      fillColor: color,
      fillOpacity: 0.25,
      weight: 2,
      opacity: 0.6,
      dashArray: '5, 5'
    })

    const previewMarker = L.circleMarker(center, {
      radius: 6,
      color: color,
      fillColor: color,
      fillOpacity: 0.7,
      weight: 2,
      opacity: 0.9
    })

    previewPolygon.addTo(map)
    previewMarker.addTo(map)

    if (arc.minRange) {
      const minRangeCircle = L.circle(center, {
        radius: arc.minRange,
        color: '#8B0000',
        fillColor: '#8B0000',
        fillOpacity: 0.1,
        weight: 1,
        opacity: 0.4,
        dashArray: '5, 5'
      })
      minRangeCircle.addTo(map)

      return () => {
        map.removeLayer(previewPolygon)
        map.removeLayer(previewMarker)
        map.removeLayer(minRangeCircle)
      }
    }

    return () => {
      map.removeLayer(previewPolygon)
      map.removeLayer(previewMarker)
    }
  }, [map, garrisonType, rotation, tier, cursorPosition, visible])

  return null
}

export default GarrisonPreviewLayer
