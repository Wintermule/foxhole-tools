'use client'

import React, { useState } from 'react'
import { motion } from 'motion/react'

import type { BunkerBaseType, GarrisonType, UpgradeType, BunkerComplex } from '@/types/bunker-complex'

export type PillboxType = 'rifle_pillbox' | 'mg_pillbox' | 'at_pillbox'

// Bunker piece placement (base + optional garrison)
export interface BunkerPiecePlacement {
  id: string
  position: { lat: number, lng: number }
  baseType: BunkerBaseType
  garrison: GarrisonType | null
  tier: 1 | 2 | 3
  faction: 'enemy' | 'friendly'
  rotation: 0 | 90 | 180 | 270
  health: number
  maxHealth: number
}

// Standalone pillbox placement
export interface PillboxPlacement {
  id: string
  position: { lat: number, lng: number }
  type: PillboxType
  faction: 'enemy' | 'friendly'
  rotation: 0 | 90 | 180 | 270
  health: number
  maxHealth: number
}

// Combined type for backwards compatibility during migration
export type BunkerPlacement = BunkerPiecePlacement | PillboxPlacement

interface BunkerToolbarProps {
  // Bunker piece configuration
  selectedBaseType: BunkerBaseType | null
  onBaseTypeChange: (type: BunkerBaseType | null) => void
  selectedGarrison: GarrisonType | null
  onGarrisonChange: (garrison: GarrisonType | null) => void

  // Upgrade configuration
  selectedUpgradeType: UpgradeType | null
  onUpgradeTypeChange: (type: UpgradeType | null) => void
  mtDecayRadius: number
  onMTDecayRadiusChange: (radius: number) => void

  // Pillbox configuration
  selectedPillboxType: PillboxType | null
  onPillboxTypeChange: (type: PillboxType | null) => void

  // Common configuration
  selectedFaction: 'enemy' | 'friendly'
  onFactionChange: (faction: 'enemy' | 'friendly') => void
  selectedTier: 1 | 2 | 3
  onTierChange: (tier: 1 | 2 | 3) => void
  selectedRotation: 0 | 90 | 180 | 270
  onRotationChange: (rotation: 0 | 90 | 180 | 270) => void
  selectedPatternRotation: number
  onPatternRotationChange: (rotation: number) => void

  // Complex management
  complexes: BunkerComplex[]
  activeComplexId: string | null
  onComplexSelect: (complexId: string | null) => void
  onComplexCreate: () => void
  onComplexDelete: (complexId: string) => void
  onComplexRename: (complexId: string, newName: string) => void

  // Trench drawing
  trenchDrawingActive: boolean
  onTrenchDrawingToggle: (active: boolean) => void
  trenchIsRoadCrossing: boolean
  onTrenchIsRoadCrossingChange: (isRoad: boolean) => void

  userRole: 'commander' | 'squad_leader' | 'infantry'
  onDeleteSelected?: () => void
  className?: string
}

const BUNKER_BASE_TYPES = [
  {
    id: 'square' as BunkerBaseType,
    icon: '⬜',
    label: 'Square Bunker',
    description: 'Standard rectangular piece'
  },
  {
    id: 'corner' as BunkerBaseType,
    icon: '🔺',
    label: 'Corner Bunker',
    description: 'Triangular 45° piece (3 large edges)'
  }
]

const GARRISON_TYPES = [
  {
    id: null,
    icon: '🏗️',
    label: 'No Garrison',
    description: 'Empty bunker piece'
  },
  {
    id: 'rifle' as GarrisonType,
    icon: '🔫',
    label: 'Rifle Garrison',
    description: '7.62mm anti-infantry'
  },
  {
    id: 'mg' as GarrisonType,
    icon: '🔫',
    label: 'MG Garrison',
    description: '12.7mm machine gun'
  },
  {
    id: 'at' as GarrisonType,
    icon: '🎯',
    label: 'AT Garrison',
    description: '30mm anti-tank gun'
  },
  {
    id: 'artillery' as GarrisonType,
    icon: '💣',
    label: 'Artillery Garrison',
    description: '120mm howitzer'
  },
  {
    id: 'observation' as GarrisonType,
    icon: '👁️',
    label: 'Observation Bunker',
    description: 'Intelligence & vision'
  }
]

const PILLBOX_TYPES = [
  {
    id: 'rifle_pillbox' as PillboxType,
    icon: '🏰',
    label: 'Rifle Pillbox',
    description: 'Standalone anti-infantry (360°)'
  },
  {
    id: 'mg_pillbox' as PillboxType,
    icon: '🔫',
    label: 'MG Pillbox',
    description: 'Standalone machine gun (70° arc)'
  },
  {
    id: 'at_pillbox' as PillboxType,
    icon: '🛡️',
    label: 'AT Pillbox',
    description: 'Standalone anti-tank (360°)'
  }
]

const UPGRADE_TYPES = [
  {
    id: 'bunker_core' as UpgradeType,
    icon: '🏭',
    label: 'Bunker Core',
    description: 'Central command structure'
  },
  {
    id: 'maintenance_tunnel' as UpgradeType,
    icon: '🔧',
    label: 'Maintenance Tunnel',
    description: 'Configurable decay prevention (NO AI)'
  }
]

const FACTION_COLORS = {
  enemy: { bg: 'bg-red-600', hover: 'hover:bg-red-700', text: 'Enemy', icon: '🔴' },
  friendly: { bg: 'bg-blue-600', hover: 'hover:bg-blue-700', text: 'Friendly', icon: '🔵' }
}

const TIER_INFO = [
  { tier: 1, label: 'T1', description: 'Basic', bunkerHP: 5000, pillboxHP: 4000 },
  { tier: 2, label: 'T2', description: 'Reinforced', bunkerHP: 10000, pillboxHP: 4500 },
  { tier: 3, label: 'T3', description: 'Concrete', bunkerHP: 20000, pillboxHP: 5000 }
]

const ROTATION_OPTIONS: Array<{ value: 0 | 90 | 180 | 270, label: string }> = [
  { value: 0, label: '0°' },
  { value: 90, label: '90°' },
  { value: 180, label: '180°' },
  { value: 270, label: '270°' }
]

export const BunkerToolbar: React.FC<BunkerToolbarProps> = ({
  selectedBaseType,
  onBaseTypeChange,
  selectedGarrison,
  onGarrisonChange,
  selectedUpgradeType,
  onUpgradeTypeChange,
  mtDecayRadius,
  onMTDecayRadiusChange,
  selectedPillboxType,
  onPillboxTypeChange,
  selectedFaction,
  onFactionChange,
  selectedTier,
  onTierChange,
  selectedRotation,
  onRotationChange,
  selectedPatternRotation,
  onPatternRotationChange,
  complexes,
  activeComplexId,
  onComplexSelect,
  onComplexCreate,
  onComplexDelete,
  onComplexRename,
  trenchDrawingActive,
  onTrenchDrawingToggle,
  trenchIsRoadCrossing,
  onTrenchIsRoadCrossingChange,
  userRole,
  onDeleteSelected,
  className = ''
}) => {
  const [showBaseTypes, setShowBaseTypes] = useState(false)
  const [showGarrisons, setShowGarrisons] = useState(false)
  const [showUpgrades, setShowUpgrades] = useState(false)
  const [showPillboxes, setShowPillboxes] = useState(false)
  const [showTierSelector, setShowTierSelector] = useState(false)
  const [showComplexSelector, setShowComplexSelector] = useState(false)
  const [renamingComplexId, setRenamingComplexId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const [placementMode, setPlacementMode] = useState<'bunker' | 'upgrade' | 'pillbox'>('bunker')
  const [workflowStep, setWorkflowStep] = useState<1 | 2 | 3 | 4>(1)
  const [showAdvanced, setShowAdvanced] = useState(false)

  const canPlace = userRole === 'commander' || userRole === 'squad_leader'

  const selectedBaseInfo = BUNKER_BASE_TYPES.find(b => b.id === selectedBaseType)
  const selectedGarrisonInfo = GARRISON_TYPES.find(g => g.id === selectedGarrison)
  const selectedUpgradeInfo = UPGRADE_TYPES.find(u => u.id === selectedUpgradeType)
  const selectedPillboxInfo = PILLBOX_TYPES.find(p => p.id === selectedPillboxType)
  const factionInfo = FACTION_COLORS[selectedFaction]

  const isStepComplete = (step: number): boolean => {
    if (step === 1) return true
    if (step === 2) return selectedFaction !== null
    if (step === 3) return selectedBaseType !== null || selectedUpgradeType !== null || selectedPillboxType !== null
    if (step === 4) return true
    return false
  }

  const canAdvanceToStep = (step: number): boolean => {
    if (step <= 2) return true
    if (step === 3) return isStepComplete(2)
    if (step === 4) return isStepComplete(3)
    return false
  }

  return (
    <div className={`bg-gray-900/95 backdrop-blur-sm border border-gray-700 rounded-lg overflow-hidden ${className}`}>
      {/* Workflow Progress */}
      <div className="bg-gray-800/80 px-4 py-2 border-b border-gray-700">
        <div className="flex items-center justify-between gap-2">
          {[
            { step: 1, label: 'Side', icon: '⚔️' },
            { step: 2, label: 'Type', icon: '🏗️' },
            { step: 3, label: 'Setup', icon: '⚙️' },
            { step: 4, label: 'Place', icon: '📍' }
          ].map((item, idx) => (
            <React.Fragment key={item.step}>
              <button
                onClick={() => canAdvanceToStep(item.step as 1 | 2 | 3 | 4) && setWorkflowStep(item.step as 1 | 2 | 3 | 4)}
                disabled={!canAdvanceToStep(item.step)}
                className={`
                  flex-1 flex items-center justify-center gap-1 px-3 py-3 rounded transition-all text-xs font-medium min-h-[44px]
                  ${workflowStep === item.step
                    ? 'bg-blue-600 text-white shadow-md'
                    : canAdvanceToStep(item.step)
                    ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                    : 'bg-gray-800 text-gray-500 cursor-not-allowed'
                  }
                  ${isStepComplete(item.step) && workflowStep !== item.step ? 'ring-1 ring-green-500/50' : ''}
                `}
              >
                <span className="text-sm">{item.icon}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </button>
              {idx < 3 && <div className="text-gray-600">→</div>}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="p-4 space-y-3">
        {canPlace && (
          <>
            {/* Step 1: Choose Side */}
            {workflowStep === 1 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Choose Side</h3>
              <span className="text-xs text-gray-400">Step 1 of 4</span>
            </div>
            <p className="text-xs text-gray-400">Select which faction these structures belong to</p>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(FACTION_COLORS).map(([faction, info]) => (
                <button
                  key={faction}
                  onClick={() => {
                    onFactionChange(faction as 'enemy' | 'friendly')
                    setWorkflowStep(2)
                  }}
                  className={`
                    flex flex-col items-center gap-2 px-4 py-6 rounded-lg text-center transition-all border-2
                    ${selectedFaction === faction
                      ? `${info.bg} border-white text-white shadow-lg scale-105`
                      : `bg-gray-800/50 border-gray-700 hover:border-gray-600 text-gray-300 hover:bg-gray-800`
                    }
                  `}
                >
                  <span className="text-4xl">{info.icon}</span>
                  <span className="font-medium">{info.text}</span>
                  <span className="text-xs opacity-75">{faction === 'enemy' ? 'Opposition forces' : 'Allied forces'}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Select Structure Type */}
        {workflowStep === 2 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Select Structure</h3>
              <span className="text-xs text-gray-400">Step 2 of 4</span>
            </div>
            <p className="text-xs text-gray-400">Choose what type of structure to place</p>

            {/* Structure Category Tabs */}
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setPlacementMode('bunker')}
                className={`
                  flex flex-col items-center gap-1 px-3 py-3 rounded-lg transition-all border
                  ${placementMode === 'bunker'
                    ? 'bg-green-600/20 border-green-500 text-white'
                    : 'bg-gray-800/50 border-gray-700 hover:border-gray-600 text-gray-400'
                  }
                `}
              >
                <span className="text-2xl">🏗️</span>
                <span className="text-xs font-medium">Bunker</span>
              </button>
              <button
                onClick={() => setPlacementMode('upgrade')}
                className={`
                  flex flex-col items-center gap-1 px-3 py-3 rounded-lg transition-all border
                  ${placementMode === 'upgrade'
                    ? 'bg-purple-600/20 border-purple-500 text-white'
                    : 'bg-gray-800/50 border-gray-700 hover:border-gray-600 text-gray-400'
                  }
                `}
              >
                <span className="text-2xl">🔧</span>
                <span className="text-xs font-medium">Upgrade</span>
              </button>
              <button
                onClick={() => setPlacementMode('pillbox')}
                className={`
                  flex flex-col items-center gap-1 px-3 py-3 rounded-lg transition-all border
                  ${placementMode === 'pillbox'
                    ? 'bg-orange-600/20 border-orange-500 text-white'
                    : 'bg-gray-800/50 border-gray-700 hover:border-gray-600 text-gray-400'
                  }
                `}
              >
                <span className="text-2xl">🏰</span>
                <span className="text-xs font-medium">Pillbox</span>
              </button>
            </div>

            {/* Structure Options */}
            {placementMode === 'bunker' && (
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-400">Bunker Base Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {BUNKER_BASE_TYPES.map(base => (
                    <button
                      key={base.id}
                      onClick={() => {
                        onBaseTypeChange(base.id)
                        setWorkflowStep(3)
                      }}
                      className={`
                        flex flex-col items-center gap-2 px-3 py-4 rounded-lg transition-all border
                        ${selectedBaseType === base.id
                          ? 'bg-green-600/20 border-green-500 text-white'
                          : 'bg-gray-800/50 border-gray-700 hover:border-gray-600 text-gray-300'
                        }
                      `}
                    >
                      <span className="text-3xl">{base.icon}</span>
                      <span className="text-xs font-medium text-center">{base.label}</span>
                      <span className="text-xs opacity-75 text-center">{base.description}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {placementMode === 'upgrade' && (
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-400">Upgrade Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {UPGRADE_TYPES.map(upgrade => (
                    <button
                      key={upgrade.id}
                      onClick={() => {
                        onUpgradeTypeChange(upgrade.id)
                        setWorkflowStep(3)
                      }}
                      className={`
                        flex flex-col items-center gap-2 px-3 py-4 rounded-lg transition-all border
                        ${selectedUpgradeType === upgrade.id
                          ? 'bg-purple-600/20 border-purple-500 text-white'
                          : 'bg-gray-800/50 border-gray-700 hover:border-gray-600 text-gray-300'
                        }
                      `}
                    >
                      <span className="text-3xl">{upgrade.icon}</span>
                      <span className="text-xs font-medium text-center">{upgrade.label}</span>
                      <span className="text-xs opacity-75 text-center">{upgrade.description}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {placementMode === 'pillbox' && (
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-400">Pillbox Type</label>
                <div className="space-y-2">
                  {PILLBOX_TYPES.map(pillbox => (
                    <button
                      key={pillbox.id}
                      onClick={() => {
                        onPillboxTypeChange(pillbox.id)
                        setWorkflowStep(3)
                      }}
                      className={`
                        w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all border
                        ${selectedPillboxType === pillbox.id
                          ? 'bg-orange-600/20 border-orange-500 text-white'
                          : 'bg-gray-800/50 border-gray-700 hover:border-gray-600 text-gray-300'
                        }
                      `}
                    >
                      <span className="text-2xl">{pillbox.icon}</span>
                      <div className="flex-1 text-left">
                        <div className="text-xs font-medium">{pillbox.label}</div>
                        <div className="text-xs opacity-75">{pillbox.description}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 3: Customize */}
        {workflowStep === 3 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Customize Structure</h3>
              <span className="text-xs text-gray-400">Step 3 of 4</span>
            </div>

            {/* Advanced Options Toggle */}
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="w-full flex items-center justify-between px-3 py-3 bg-gray-800/50 hover:bg-gray-800 rounded border border-gray-700 transition-all text-xs min-h-[44px]"
            >
              <span className="text-gray-300">
                {showAdvanced ? '⬇️ Hide Advanced Options' : '⬆️ Show Advanced Options'}
              </span>
              <span className="text-gray-500">{showAdvanced ? '▼' : '▶'}</span>
            </button>

            {/* Bunker Customization */}
            {placementMode === 'bunker' && (
              <div className="space-y-3">
                {/* Garrison Selection */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-400">Add Garrison (Optional)</label>
                  <div className="grid grid-cols-2 gap-2">
                    {GARRISON_TYPES.slice(0, 2).map(garrison => (
                      <button
                        key={garrison.id || 'none'}
                        onClick={() => onGarrisonChange(garrison.id)}
                        className={`
                          flex flex-col items-center gap-1 px-2 py-3 rounded-lg transition-all border text-xs
                          ${selectedGarrison === garrison.id
                            ? 'bg-blue-600/20 border-blue-500 text-white'
                            : 'bg-gray-800/50 border-gray-700 hover:border-gray-600 text-gray-300'
                          }
                        `}
                      >
                        <span className="text-lg">{garrison.icon}</span>
                        <span className="font-medium">{garrison.label}</span>
                      </button>
                    ))}
                  </div>
                  {selectedGarrison && !['rifle', null].includes(selectedGarrison as any) && (
                    <div className="text-xs text-blue-400 bg-blue-900/20 p-2 rounded">
                      ✓ {GARRISON_TYPES.find(g => g.id === selectedGarrison)?.label} selected
                    </div>
                  )}
                  <button
                    onClick={() => setShowGarrisons(!showGarrisons)}
                    className="w-full text-xs text-blue-400 hover:text-blue-300 transition-all"
                  >
                    {showGarrisons ? '▼ Show fewer options' : '▶ Show all garrison types'}
                  </button>
                  {showGarrisons && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="grid grid-cols-2 gap-2"
                    >
                      {GARRISON_TYPES.slice(2).map(garrison => (
                        <button
                          key={garrison.id || 'other'}
                          onClick={() => {
                            onGarrisonChange(garrison.id)
                            setShowGarrisons(false)
                          }}
                          className={`
                            flex flex-col items-center gap-1 px-2 py-3 rounded-lg transition-all border text-xs
                            ${selectedGarrison === garrison.id
                              ? 'bg-blue-600/20 border-blue-500 text-white'
                              : 'bg-gray-800/50 border-gray-700 hover:border-gray-600 text-gray-300'
                            }
                          `}
                        >
                          <span className="text-lg">{garrison.icon}</span>
                          <span className="font-medium text-center">{garrison.label}</span>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </div>

                {/* Tier Selection */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-400">Tier</label>
                  <div className="grid grid-cols-3 gap-2">
                    {TIER_INFO.map(tier => (
                      <button
                        key={tier.tier}
                        onClick={() => onTierChange(tier.tier as 1 | 2 | 3)}
                        className={`
                          flex flex-col items-center gap-1 px-2 py-2 rounded-lg transition-all border text-xs
                          ${selectedTier === tier.tier
                            ? 'bg-amber-600/20 border-amber-500 text-white'
                            : 'bg-gray-800/50 border-gray-700 hover:border-gray-600 text-gray-300'
                          }
                        `}
                      >
                        <span className="font-bold">{tier.label}</span>
                        <span className="text-xs opacity-75">{tier.bunkerHP}hp</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Ready to Place Button */}
                <button
                  onClick={() => setWorkflowStep(4)}
                  className="w-full bg-green-600 hover:bg-green-700 px-4 py-3 rounded-lg font-medium transition-all shadow-lg"
                >
                  ✓ Ready to Place → Click Map
                </button>
              </div>
            )}

            {/* Upgrade Customization */}
            {placementMode === 'upgrade' && (
              <div className="space-y-3">
                {selectedUpgradeType === 'maintenance_tunnel' && (
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-gray-400">
                      Decay Prevention Radius: {mtDecayRadius}m
                    </label>
                    <input
                      type="range"
                      min="50"
                      max="150"
                      step="5"
                      value={mtDecayRadius}
                      onChange={(e) => onMTDecayRadiusChange(Number(e.target.value))}
                      className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-600"
                    />
                    <div className="flex justify-between text-xs text-gray-400">
                      <span>50m</span>
                      <span>100m</span>
                      <span>150m</span>
                    </div>
                    <div className="text-xs text-purple-400 bg-purple-900/20 p-2 rounded">
                      ⚠️ NO AI - Only prevents decay
                    </div>
                  </div>
                )}

                {selectedUpgradeType === 'bunker_core' && (
                  <div className="text-xs text-gray-400 bg-gray-800/50 p-3 rounded">
                    🏭 Central command structure for your bunker network
                  </div>
                )}

                {/* Ready to Place Button */}
                <button
                  onClick={() => setWorkflowStep(4)}
                  className="w-full bg-purple-600 hover:bg-purple-700 px-4 py-3 rounded-lg font-medium transition-all shadow-lg"
                >
                  ✓ Ready to Place → Click Map
                </button>
              </div>
            )}

            {/* Pillbox Customization */}
            {placementMode === 'pillbox' && (
              <div className="space-y-3">
                {/* Tier Selection */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-400">Tier</label>
                  <div className="grid grid-cols-3 gap-2">
                    {TIER_INFO.map(tier => (
                      <button
                        key={tier.tier}
                        onClick={() => onTierChange(tier.tier as 1 | 2 | 3)}
                        className={`
                          flex flex-col items-center gap-1 px-2 py-2 rounded-lg transition-all border text-xs
                          ${selectedTier === tier.tier
                            ? 'bg-amber-600/20 border-amber-500 text-white'
                            : 'bg-gray-800/50 border-gray-700 hover:border-gray-600 text-gray-300'
                          }
                        `}
                      >
                        <span className="font-bold">{tier.label}</span>
                        <span className="text-xs opacity-75">{tier.pillboxHP}hp</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="text-xs text-gray-400 bg-gray-800/50 p-3 rounded">
                  🏰 {selectedPillboxInfo?.description || 'Standalone defensive structure'}
                </div>

                {/* Ready to Place Button */}
                <button
                  onClick={() => setWorkflowStep(4)}
                  className="w-full bg-orange-600 hover:bg-orange-700 px-4 py-3 rounded-lg font-medium transition-all shadow-lg"
                >
                  ✓ Ready to Place → Click Map
                </button>
              </div>
            )}

            {/* Advanced Options (Progressive Disclosure) */}
            {showAdvanced && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-3 border-t border-gray-700 pt-3"
              >
                <h4 className="text-xs font-semibold text-gray-400">Advanced Options</h4>

                {/* Complex Management */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-400">Bunker Complex</label>
                  <div className="relative">
                    <button
                      onClick={() => setShowComplexSelector(!showComplexSelector)}
                      className="w-full flex items-center justify-between bg-gray-800/50 hover:bg-gray-800 px-3 py-3 rounded border border-gray-700 text-xs min-h-[44px]"
                    >
                      <span className="text-gray-300">
                        {complexes.find(c => c.id === activeComplexId)?.name || 'No complex'}
                      </span>
                      <span className="text-gray-500">▼</span>
                    </button>

                    {showComplexSelector && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="absolute top-full mt-2 left-0 right-0 bg-gray-800 border border-gray-600 rounded-lg shadow-xl z-50 max-h-48 overflow-y-auto"
                      >
                        <div className="p-2 space-y-1">
                          <button
                            onClick={() => {
                              onComplexCreate()
                              setShowComplexSelector(false)
                            }}
                            className="w-full flex items-center gap-2 px-3 py-3 rounded bg-green-600 hover:bg-green-700 text-white text-xs min-h-[44px]"
                          >
                            <span>➕</span>
                            <span>Create New Complex</span>
                          </button>

                          {complexes.map(complex => (
                            <div
                              key={complex.id}
                              className={`flex items-center gap-2 px-2 py-1 rounded ${
                                activeComplexId === complex.id ? 'bg-blue-600/20' : 'hover:bg-gray-700'
                              }`}
                            >
                              <button
                                onClick={() => {
                                  onComplexSelect(complex.id)
                                  setShowComplexSelector(false)
                                }}
                                className="flex-1 text-left text-xs text-gray-300"
                              >
                                {complex.name}
                              </button>
                              <button
                                onClick={() => {
                                  setRenamingComplexId(complex.id)
                                  setRenameValue(complex.name)
                                }}
                                className="p-1 hover:bg-gray-600 rounded text-xs"
                              >
                                ✏️
                              </button>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>

                {/* Rotation Controls */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-400">Piece Rotation</label>
                  <div className="grid grid-cols-4 gap-1">
                    {ROTATION_OPTIONS.map(rot => (
                      <button
                        key={rot.value}
                        onClick={() => onRotationChange(rot.value)}
                        className={`
                          px-2 py-1 rounded text-xs transition-all
                          ${selectedRotation === rot.value
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-800/50 hover:bg-gray-800 text-gray-400'
                          }
                        `}
                      >
                        {rot.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Pattern Rotation */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-400">
                    Pattern Rotation: {selectedPatternRotation}°
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="360"
                    step="15"
                    value={selectedPatternRotation}
                    onChange={(e) => onPatternRotationChange(Number(e.target.value))}
                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                </div>

                {/* Trench Mode */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-400">Trench Drawing</label>
                  <button
                    onClick={() => onTrenchDrawingToggle(!trenchDrawingActive)}
                    className={`
                      w-full px-3 py-2 rounded text-xs font-medium transition-all
                      ${trenchDrawingActive
                        ? 'bg-yellow-600/20 border border-yellow-500 text-yellow-300'
                        : 'bg-gray-800/50 hover:bg-gray-800 border border-gray-700 text-gray-400'
                      }
                    `}
                  >
                    {trenchDrawingActive ? '✓ Active' : 'Enable Trench Mode'}
                  </button>
                  {trenchDrawingActive && (
                    <div className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        id="roadCrossing"
                        checked={trenchIsRoadCrossing}
                        onChange={(e) => onTrenchIsRoadCrossingChange(e.target.checked)}
                        className="w-3 h-3 rounded"
                      />
                      <label htmlFor="roadCrossing" className="text-gray-400">
                        Road Crossing (20m)
                      </label>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </div>
        )}

        {/* Step 4: Ready to Place */}
        {workflowStep === 4 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Ready to Place</h3>
              <span className="text-xs text-gray-400">Step 4 of 4</span>
            </div>

            <div className="bg-gradient-to-r from-green-900/20 to-blue-900/20 border border-green-500/30 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <span className="text-3xl">✓</span>
                <div className="flex-1">
                  <h4 className="text-sm font-medium text-white mb-2">Configuration Complete</h4>
                  <div className="space-y-1 text-xs text-gray-300">
                    <div className="flex items-center gap-2">
                      <span className={selectedFaction === 'enemy' ? 'text-red-400' : 'text-blue-400'}>
                        {selectedFaction === 'enemy' ? '🔴' : '🔵'}
                      </span>
                      <span>{FACTION_COLORS[selectedFaction].text}</span>
                    </div>
                    {placementMode === 'bunker' && selectedBaseInfo && (
                      <div>📦 {selectedBaseInfo.label} {selectedGarrisonInfo ? `+ ${selectedGarrisonInfo.label}` : ''}</div>
                    )}
                    {placementMode === 'upgrade' && selectedUpgradeInfo && (
                      <div>🔧 {selectedUpgradeInfo.label}</div>
                    )}
                    {placementMode === 'pillbox' && selectedPillboxInfo && (
                      <div>🏰 {selectedPillboxInfo.label}</div>
                    )}
                    <div>⭐ Tier {selectedTier}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-3">
              <div className="flex items-start gap-2 text-xs text-blue-300">
                <span>💡</span>
                <div>
                  <strong>Next step:</strong> Click anywhere on the map to place your structure.
                  Press ESC to cancel.
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setWorkflowStep(3)}
                className="flex-1 bg-gray-700 hover:bg-gray-600 px-3 py-3 rounded text-sm transition-all min-h-[44px]"
              >
                ← Back to Customize
              </button>
              <button
                onClick={() => {
                  onBaseTypeChange(null)
                  onGarrisonChange(null)
                  onUpgradeTypeChange(null)
                  onPillboxTypeChange(null)
                  setWorkflowStep(1)
                }}
                className="flex-1 bg-red-700 hover:bg-red-600 px-3 py-3 rounded text-sm transition-all min-h-[44px]"
              >
                🗑️ Start Over
              </button>
            </div>
          </div>
        )}
          </>
        )}

        {/* Restricted Access Message */}
        {!canPlace && (
          <div className="text-xs text-yellow-400 bg-yellow-900/20 p-3 rounded border border-yellow-700/30">
            <div className="flex items-center gap-2">
              <span>⚠️</span>
              <div>
                <strong>Restricted:</strong> Bunker placement available for Operation Commanders and Squad Leaders only
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default BunkerToolbar
