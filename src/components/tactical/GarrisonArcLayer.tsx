'use client'

import { useEffect } from 'react'
import { useMap } from 'react-leaflet'
import L from 'leaflet'
import {
  GarrisonType,
  GarrisonArc,
  calculateFiringArc,
  GarrisonPosition,
} from '@/lib/ancient-algorithms/garrison-firing-arcs'

interface GarrisonArcLayerProps {
  garrisons: Array<GarrisonPosition & { tier?: 1 | 2 | 3 }>
  visible: boolean
  showMinRange?: boolean
  showAccuracyRadius?: boolean
}

const GARRISON_COLORS: Record<GarrisonType, string> = {
  [GarrisonType.RIFLE]: '#4A90E2',
  [GarrisonType.MG]: '#F5A623',
  [GarrisonType.AT]: '#D0021B',
  [GarrisonType.ARTILLERY]: '#7B68EE',
  [GarrisonType.COASTAL]: '#1E90FF',
}

const GARRISON_MIN_RANGE_COLORS: Record<GarrisonType, string> = {
  [GarrisonType.RIFLE]: '#4A90E2',
  [GarrisonType.MG]: '#F5A623',
  [GarrisonType.AT]: '#D0021B',
  [GarrisonType.ARTILLERY]: '#8B0000',
  [GarrisonType.COASTAL]: '#1E90FF',
}

function createArcPath(arc: GarrisonArc, center: L.LatLng): L.LatLng[] {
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

export function GarrisonArcLayer({
  garrisons,
  visible,
  showMinRange = false,
  showAccuracyRadius = false,
}: GarrisonArcLayerProps) {
  const map = useMap()

  useEffect(() => {
    if (!visible) return

    const layers: L.Layer[] = []

    garrisons.forEach((garrison) => {
      const arc = calculateFiringArc(garrison, garrison.tier)
      const center = L.latLng(garrison.y, garrison.x)

      const arcPath = createArcPath(arc, center)
      const polygon = L.polygon(arcPath, {
        color: GARRISON_COLORS[garrison.type],
        fillColor: GARRISON_COLORS[garrison.type],
        fillOpacity: 0.15,
        weight: 2,
        opacity: 0.6,
      })

      layers.push(polygon)
      polygon.addTo(map)

      if (showMinRange && arc.minRange) {
        const minRangeCircle = L.circle(center, {
          radius: arc.minRange,
          color: GARRISON_MIN_RANGE_COLORS[garrison.type],
          fillColor: GARRISON_MIN_RANGE_COLORS[garrison.type],
          fillOpacity: 0.1,
          weight: 1,
          opacity: 0.4,
          dashArray: '5, 5',
        })
        layers.push(minRangeCircle)
        minRangeCircle.addTo(map)
      }

      if (showAccuracyRadius && arc.accuracyRadius && arc.type === GarrisonType.ARTILLERY) {
        const maxRangePoint = L.latLng(
          garrison.y + (arc.range * Math.sin((arc.rotation * Math.PI) / 180)) / 110540,
          garrison.x + (arc.range * Math.cos((arc.rotation * Math.PI) / 180)) / 111320
        )

        const accuracyCircle = L.circle(maxRangePoint, {
          radius: arc.accuracyRadius,
          color: '#FFD700',
          fillColor: '#FFD700',
          fillOpacity: 0.1,
          weight: 1,
          opacity: 0.4,
          dashArray: '3, 3',
        })
        layers.push(accuracyCircle)
        accuracyCircle.addTo(map)
      }

      const marker = L.circleMarker(center, {
        radius: 4,
        color: GARRISON_COLORS[garrison.type],
        fillColor: GARRISON_COLORS[garrison.type],
        fillOpacity: 0.8,
        weight: 1,
      })

      const tierLabel = arc.tier ? ` (T${arc.tier})` : ''
      marker.bindTooltip(
        `${garrison.type} Garrison${tierLabel}<br>Range: ${arc.range}m<br>Arc: ${arc.endAngle - arc.startAngle}°`,
        { permanent: false }
      )

      layers.push(marker)
      marker.addTo(map)
    })

    return () => {
      layers.forEach((layer) => {
        map.removeLayer(layer)
      })
    }
  }, [map, garrisons, visible, showMinRange, showAccuracyRadius])

  return null
}

export default GarrisonArcLayer
