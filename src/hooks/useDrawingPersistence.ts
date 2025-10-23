import { useState, useEffect, useCallback } from 'react'
import type { TacticalDrawing } from '@/components/tactical/DrawingLayer'
import type { DrawingGeometry } from '@/lib/tactical/coordinateSystem'

interface UseDrawingPersistenceProps {
  operationId: string
  regionId: string
  userId: string
  enabled?: boolean
}

interface CreateDrawingParams {
  geometry: DrawingGeometry
  properties: Record<string, any>
  tempId: string
}

export const useDrawingPersistence = ({
  operationId,
  regionId,
  userId,
  enabled = true
}: UseDrawingPersistenceProps) => {
  const [drawings, setDrawings] = useState<TacticalDrawing[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadDrawings = useCallback(async () => {
    if (!enabled) return

    try {
      setLoading(true)
      setError(null)

      const response = await fetch(
        `/api/operations/${operationId}/drawings?regionId=${regionId}&userId=${userId}`
      )

      if (!response.ok) {
        if (response.status === 403 || response.status === 500) {
          console.warn('Database not configured - drawing persistence disabled. Drawings will be session-only.')
          setDrawings([])
          return
        }
        throw new Error('Failed to load drawings')
      }

      const data = await response.json()
      setDrawings(data.drawings || [])
    } catch (err) {
      console.warn('Drawing persistence unavailable:', err)
      setDrawings([])
    } finally {
      setLoading(false)
    }
  }, [operationId, regionId, userId, enabled])

  useEffect(() => {
    loadDrawings()
  }, [loadDrawings])

  const createDrawing = useCallback(async ({
    geometry,
    properties,
    tempId
  }: CreateDrawingParams): Promise<TacticalDrawing | null> => {
    const optimisticDrawing: TacticalDrawing = {
      id: tempId,
      geometryType: geometry.type,
      coordinates: geometry.coordinates,
      anchorRegionId: regionId,
      properties,
      createdBy: userId,
      createdByRole: 'unknown'
    }

    setDrawings(prev => [...prev, optimisticDrawing])

    try {
      const response = await fetch(
        `/api/operations/${operationId}/drawings`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            geometry,
            properties,
            regionId,
            userId,
            tempId
          })
        }
      )

      if (!response.ok) {
        if (response.status === 403 || response.status === 500) {
          console.warn('Database not configured - drawing saved in session only')
          return optimisticDrawing
        }
        throw new Error('Failed to create drawing')
      }

      const data = await response.json()

      setDrawings(prev =>
        prev.map(d => d.id === tempId ? data.drawing : d)
      )

      return data.drawing
    } catch (err) {
      console.warn('Drawing persistence unavailable - saved in session only:', err)
      return optimisticDrawing
    }
  }, [operationId, regionId, userId])

  const updateDrawing = useCallback(async (
    drawingId: string,
    updates: {
      geometry?: DrawingGeometry
      properties?: Record<string, any>
    }
  ): Promise<boolean> => {
    try {
      const response = await fetch(
        `/api/operations/${operationId}/drawings/${drawingId}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...updates,
            userId
          })
        }
      )

      if (!response.ok) {
        throw new Error('Failed to update drawing')
      }

      const data = await response.json()
      setDrawings(prev =>
        prev.map(d => d.id === drawingId ? data.drawing : d)
      )

      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update drawing')
      console.error('Error updating drawing:', err)
      return false
    }
  }, [operationId, userId])

  const deleteDrawing = useCallback(async (drawingId: string): Promise<boolean> => {
    try {
      const response = await fetch(
        `/api/operations/${operationId}/drawings/${drawingId}?userId=${userId}`,
        {
          method: 'DELETE'
        }
      )

      if (!response.ok) {
        throw new Error('Failed to delete drawing')
      }

      setDrawings(prev => prev.filter(d => d.id !== drawingId))
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete drawing')
      console.error('Error deleting drawing:', err)
      return false
    }
  }, [operationId, userId])

  return {
    drawings,
    loading,
    error,
    createDrawing,
    updateDrawing,
    deleteDrawing,
    reload: loadDrawings
  }
}

export default useDrawingPersistence
