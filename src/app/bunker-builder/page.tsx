'use client'

import { useState, useEffect, useCallback } from 'react'
import BunkerCanvas from '@/components/bunker-builder/BunkerCanvas'
import { useBunkerBuilder } from '@/hooks/useBunkerBuilder'
import type * as PIXI from 'pixi.js'
import { VARIANT_LABELS } from '@/lib/bunker-builder/bunker-textures'
import type { BunkerVariant } from '@/lib/bunker-builder/types'

export default function BunkerBuilderPage() {
  const [pixiApp, setPixiApp] = useState<PIXI.Application | null>(null)

  const {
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
    toggleModification
  } = useBunkerBuilder()

  const selectedPiece = pieces.find(p => p.id === selectedPieceId)

  const handlePixiReady = useCallback((app: PIXI.Application) => {
    setPixiApp(app)
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault()
        rotateSelection(90)
      }

      if (e.key === 'Delete' && selectedPieceId) {
        deletePiece(selectedPieceId)
      }

      if (e.key === 'Escape') {
        stopPlacing()
        selectPiece(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [rotateSelection, deletePiece, selectedPieceId, stopPlacing, selectPiece])

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">🏰 Foxhole Bunker Builder</h1>

        <div className="grid grid-cols-[250px_1fr_250px] gap-4">
          <div className="bg-gray-900 rounded-lg p-4 border border-gray-700">
            <h2 className="text-lg font-semibold mb-3">Bunker Pieces</h2>
            <div className="space-y-2">
              <button
                onClick={() => startPlacing('bunker')}
                className={`w-full px-3 py-2 rounded text-sm transition-colors ${
                  selectedType === 'bunker' && isPlacing
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-800 hover:bg-gray-700'
                }`}
              >
                🟫 Square Bunker
              </button>
              <button
                onClick={() => startPlacing('bunker_corner')}
                className={`w-full px-3 py-2 rounded text-sm transition-colors ${
                  selectedType === 'bunker_corner' && isPlacing
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-800 hover:bg-gray-700'
                }`}
              >
                🔺 Corner Bunker
              </button>
            </div>

            {isPlacing && (
              <div className="mt-4 p-2 bg-blue-900/30 border border-blue-700 rounded text-xs">
                <div className="font-semibold mb-1">Placing Mode</div>
                <div>Rotation: {rotation}°</div>
                <button
                  onClick={stopPlacing}
                  className="mt-2 w-full px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded text-xs"
                >
                  Cancel (ESC)
                </button>
              </div>
            )}

            {selectedPieceId && !isPlacing && selectedPiece && (
              <div className="mt-4 p-2 bg-purple-900/30 border border-purple-700 rounded text-xs">
                <div className="font-semibold mb-2">Modify Piece</div>

                <div className="mb-2">
                  <div className="text-gray-400 mb-1">Tier</div>
                  <div className="flex gap-1">
                    {([1, 2, 3] as const).map((tier) => (
                      <button
                        key={tier}
                        onClick={() => setTier(selectedPieceId, tier)}
                        className={`flex-1 px-2 py-1 rounded text-xs transition-colors ${
                          selectedPiece.tier === tier
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-700 hover:bg-gray-600'
                        }`}
                      >
                        T{tier}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-2">
                  <div className="text-gray-400 mb-1">Transform To</div>
                  <select
                    value={selectedPiece.variant || 'standard'}
                    onChange={(e) => setVariant(selectedPieceId, e.target.value as BunkerVariant)}
                    className="w-full px-2 py-1 bg-gray-700 text-white rounded text-xs border border-gray-600 focus:border-blue-500 focus:outline-none"
                  >
                    {(Object.keys(VARIANT_LABELS) as BunkerVariant[]).map((variant) => (
                      <option key={variant} value={variant}>
                        {VARIANT_LABELS[variant]}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedPiece.garrison && (
                  <div className="mb-2">
                    <div className="text-gray-400 mb-1">Garrison Tier</div>
                    <div className="flex gap-1">
                      {([1, 2, 3] as const).map((tier) => (
                        <button
                          key={tier}
                          onClick={() => setGarrisonTier(selectedPieceId, tier)}
                          className={`flex-1 px-2 py-1 rounded text-xs transition-colors ${
                            selectedPiece.garrison?.tier === tier
                              ? 'bg-green-600 text-white'
                              : 'bg-gray-700 hover:bg-gray-600'
                          }`}
                        >
                          T{tier}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mb-2">
                  <div className="text-gray-400 mb-1">Modifications</div>
                  <div className="space-y-1">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedPiece.modifications.includes('artillery_shelter')}
                        onChange={() => toggleModification(selectedPieceId, 'artillery_shelter')}
                        className="w-4 h-4"
                      />
                      <span className="text-xs">🛡️ Artillery Shelter</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedPiece.modifications.includes('fire_prevention')}
                        onChange={() => toggleModification(selectedPieceId, 'fire_prevention')}
                        className="w-4 h-4"
                      />
                      <span className="text-xs">💧 Fire Prevention</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedPiece.modifications.includes('tripod_mount')}
                        onChange={() => toggleModification(selectedPieceId, 'tripod_mount')}
                        className="w-4 h-4"
                      />
                      <span className="text-xs">🔧 Tripod Mount</span>
                    </label>
                  </div>
                </div>

                <button
                  onClick={() => rotateSelection(90)}
                  className="w-full px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded text-xs mb-1"
                >
                  Rotate (R)
                </button>
                <button
                  onClick={() => deletePiece(selectedPieceId)}
                  className="w-full px-2 py-1 bg-red-700 hover:bg-red-600 rounded text-xs"
                >
                  Delete (Del)
                </button>
              </div>
            )}

            <h2 className="text-lg font-semibold mt-6 mb-3">Garrisons</h2>
            <div className="space-y-2">
              <button
                onClick={() => selectedPieceId && addGarrison(selectedPieceId, 'rifle', 1)}
                disabled={!selectedPieceId || pieces.find(p => p.id === selectedPieceId)?.garrison !== undefined}
                className={`w-full px-3 py-2 rounded text-sm transition-colors ${
                  !selectedPieceId || pieces.find(p => p.id === selectedPieceId)?.garrison !== undefined
                    ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                    : 'bg-gray-800 hover:bg-gray-700'
                }`}
              >
                🔫 Rifle Garrison (T1)
              </button>
              <button
                onClick={() => selectedPieceId && addGarrison(selectedPieceId, 'mg', 1)}
                disabled={!selectedPieceId || pieces.find(p => p.id === selectedPieceId)?.garrison !== undefined}
                className={`w-full px-3 py-2 rounded text-sm transition-colors ${
                  !selectedPieceId || pieces.find(p => p.id === selectedPieceId)?.garrison !== undefined
                    ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                    : 'bg-gray-800 hover:bg-gray-700'
                }`}
              >
                🔫 MG Garrison (T1)
              </button>
              <button
                onClick={() => selectedPieceId && addGarrison(selectedPieceId, 'at', 1)}
                disabled={!selectedPieceId || pieces.find(p => p.id === selectedPieceId)?.garrison !== undefined}
                className={`w-full px-3 py-2 rounded text-sm transition-colors ${
                  !selectedPieceId || pieces.find(p => p.id === selectedPieceId)?.garrison !== undefined
                    ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                    : 'bg-gray-800 hover:bg-gray-700'
                }`}
              >
                🎯 AT Garrison (T1)
              </button>
              <button
                onClick={() => selectedPieceId && addGarrison(selectedPieceId, 'artillery', 1)}
                disabled={!selectedPieceId || pieces.find(p => p.id === selectedPieceId)?.garrison !== undefined}
                className={`w-full px-3 py-2 rounded text-sm transition-colors ${
                  !selectedPieceId || pieces.find(p => p.id === selectedPieceId)?.garrison !== undefined
                    ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                    : 'bg-gray-800 hover:bg-gray-700'
                }`}
              >
                💣 Artillery Garrison (T1)
              </button>
              <button
                onClick={() => selectedPieceId && addGarrison(selectedPieceId, 'observation', 1)}
                disabled={!selectedPieceId || pieces.find(p => p.id === selectedPieceId)?.garrison !== undefined}
                className={`w-full px-3 py-2 rounded text-sm transition-colors ${
                  !selectedPieceId || pieces.find(p => p.id === selectedPieceId)?.garrison !== undefined
                    ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                    : 'bg-gray-800 hover:bg-gray-700'
                }`}
              >
                👁️ Observation Bunker (T1)
              </button>
              <div className="text-xs text-gray-400 space-y-1 mt-2">
                <div>• Select a bunker piece first</div>
                <div>• Use Garrison Tier buttons to upgrade</div>
              </div>
            </div>
          </div>

          <div className="bg-gray-900 rounded-lg p-4 border border-gray-700">
            <BunkerCanvas
              width={800}
              height={600}
              pieces={pieces}
              selectedPieceId={selectedPieceId}
              selectedType={selectedType}
              rotation={rotation}
              isPlacing={isPlacing}
              onPlacePiece={placePiece}
              onSelectPiece={selectPiece}
              onPixiReady={handlePixiReady}
            />
          </div>

          <div className="bg-gray-900 rounded-lg p-4 border border-gray-700">
            <h2 className="text-lg font-semibold mb-3">Network Stats</h2>

            {networks.length === 0 && (
              <div className="text-sm text-gray-500 text-center py-4">No pieces placed</div>
            )}

            {networks.map((network, idx) => (
              <details key={network.id} className="mb-3" open={networks.length === 1}>
                <summary className="cursor-pointer text-sm font-medium mb-2 hover:text-blue-400">
                  Network {idx + 1} ({network.pieceCount} pieces)
                </summary>
                <div className="pl-3 space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-400">SI:</span>
                    <span className={Math.round(network.structuralIntegrity * 100) >= 85 ? "text-green-400 font-semibold" : Math.round(network.structuralIntegrity * 100) >= 70 ? "text-yellow-400 font-semibold" : "text-red-400 font-semibold"}>
                      {Math.round(network.structuralIntegrity * 100)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Breach:</span>
                    <span>{Math.round(network.breachableHealthPercent * 100)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Health:</span>
                    <span>{network.totalHealth.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Compactness:</span>
                    <span>+{Math.round(network.compactnessBonus * 100)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Cost:</span>
                    <span>{network.totalCost.basicMaterials} BM / {network.totalCost.concreteMaterials} Con</span>
                  </div>
                </div>
              </details>
            ))}

            {networks.some(n => n.pieceCount > 7 && n.pieceCount <= 20) && (
              <div className="mt-3 p-2 bg-yellow-900/30 border border-yellow-700 rounded text-xs text-yellow-400">
                ⚠️ Medium network (8-20 pieces). Consider T2 upgrades.
              </div>
            )}
            {networks.some(n => n.pieceCount > 20) && (
              <div className="mt-3 p-2 bg-red-900/30 border border-red-700 rounded text-xs text-red-400">
                ⚠️ Large network (20+ pieces). T3 upgrades recommended for best SI.
              </div>
            )}

            <h2 className="text-lg font-semibold mt-6 mb-3">Cost</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Basic Materials:</span>
                <span>{networks.reduce((sum, n) => sum + n.totalCost.basicMaterials, 0)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Concrete:</span>
                <span>{networks.reduce((sum, n) => sum + n.totalCost.concreteMaterials, 0)}</span>
              </div>
            </div>

            {pieces.length > 0 && (
              <button
                onClick={clearAll}
                className="mt-6 w-full px-3 py-2 bg-red-700 hover:bg-red-600 rounded text-sm transition-colors"
              >
                Clear All
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 bg-gray-900 rounded-lg p-3 border border-gray-700">
          <div className="text-xs text-gray-400 space-y-1">
            <div>💡 <strong>Grid:</strong> Each cell = 5 meters</div>
            <div>🖱️ <strong>Click piece button</strong> then <strong>click grid</strong> to place</div>
            <div>🖱️ <strong>Click piece</strong> to select it</div>
            <div>⌨️ <strong>R</strong> to rotate selected piece | <strong>Delete</strong> to remove</div>
            <div>⌨️ <strong>ESC</strong> to cancel placement</div>
          </div>
        </div>

        <div className="mt-3 text-xs text-gray-500 text-center">
          Game assets © Siege Camp • Used for non-commercial fan tool under community fair use
        </div>
      </div>
    </div>
  )
}
