'use client'

/**
 * Direct Operation Join Page - Enhanced with φ-ratio optimization
 * Quick join experience with iRacing-inspired design and mathematical beauty
 * Streamlined single-page flow for participants with direct invite links
 */

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'motion/react'
import {
  DndContext,
  DragEndEvent,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

// Mathematical constants
const PHI = 1.618033988749895
const FIBONACCI_SEQUENCE = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144] as const

// Foxhole rank system with commend requirements
const FOXHOLE_RANKS = [
  { name: 'Private', stars: '⭐', commends: '1+', value: 'Private' },
  { name: 'Lance Corporal', stars: '⭐⭐', commends: '4+', value: 'LCpl' },
  { name: 'Corporal', stars: '⭐⭐', commends: '8+', value: 'Corporal' },
  { name: 'Sergeant', stars: '⭐⭐⭐', commends: '20+', value: 'Sergeant' },
  { name: 'Staff Sergeant', stars: '⭐⭐⭐', commends: '50+', value: 'SSgt' },
  { name: 'Warrant Officer 2', stars: '⭐⭐⭐⭐', commends: '100+', value: 'WO2' },
  { name: 'Warrant Officer 1', stars: '⭐⭐⭐⭐', commends: '150+', value: 'WO1' },
  { name: 'Officer Cadet', stars: '⭐⭐⭐⭐', commends: '200+', value: 'OCdt' },
  { name: 'Lieutenant', stars: '⭐⭐⭐⭐', commends: '200+', value: 'Lieutenant' },
  { name: 'Captain', stars: '⭐⭐⭐⭐⭐', commends: '1200+', value: 'Captain' },
  { name: 'Major', stars: '⭐⭐⭐⭐⭐', commends: '1200+', value: 'Major' },
  { name: 'Lt Colonel', stars: '⭐⭐⭐⭐⭐⭐', commends: '2700+', value: 'LtCol' },
  { name: 'Colonel', stars: '⭐⭐⭐⭐⭐⭐', commends: '3900+', value: 'Colonel' },
  { name: 'Brigadier', stars: '⭐⭐⭐⭐⭐⭐⭐', commends: '5900+', value: 'Brigadier' },
  { name: 'Major General', stars: '⭐⭐⭐⭐⭐⭐⭐', commends: '8900+', value: 'MajGen' },
  { name: 'Lt General', stars: '⭐⭐⭐⭐⭐⭐⭐⭐', commends: '13400+', value: 'LtGen' },
  { name: 'Field Marshal', stars: '⭐⭐⭐⭐⭐⭐⭐⭐⭐', commends: '29900+', value: 'FM' },
] as const

// Animation timings based on φ-ratio
const STEP_ANIMATIONS = {
  transition: Math.round(200 * PHI), // ~324ms
  stagger: Math.round(100 * PHI),    // ~162ms
  pulse: Math.round(1000 * PHI),     // ~1618ms
}

function SortableRoleItem({ role, index, onRemove }: { role: string; index: number; onRemove: () => void }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: role })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-2 bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 group cursor-move"
    >
      <div {...attributes} {...listeners} className="flex items-center gap-2 flex-1">
        <span className="text-gray-400 text-lg">⋮⋮</span>
        <span className="font-medium text-white">{index + 1}.</span>
        <span className="text-gray-200">{role}</span>
        {index === 0 && (
          <span className="text-xs bg-blue-600/20 text-blue-400 px-2 py-0.5 rounded">Primary</span>
        )}
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation()
          onRemove()
        }}
        className="text-gray-400 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
      >
        ✕
      </button>
    </div>
  )
}

// Enhanced operation data with more detail
function generateOperationFromCode(code: string) {
  // Use the code to seed consistent mock data
  const codeHash = code.split('').reduce((a, b) => {
    a = ((a << 5) - a) + b.charCodeAt(0)
    return a & a
  }, 0)

  const operations = [
    {
      title: "Operation Steel Thunder",
      faction: "warden",
      type: "Assault",
      location: "Northern Reach",
      startTime: "21:00 UTC",
      description: "Major assault operation targeting strategic bridge positions in the northern sector. Multi-squad coordination required for simultaneous objectives.",
      roles: ["Infantry", "Medic", "Engineer", "Gunner", "Squad Leader"],
      difficulty: "Advanced",
      estimatedDuration: "3-4 hours",
      briefing: "Large-scale coordinated assault requiring multiple squads. Objective: secure and hold critical bridge crossing points for logistics advancement.",
      requirements: [
        "Advanced tactical experience preferred",
        "Multi-squad coordination capability",
        "Full session availability required"
      ]
    },
    {
      title: "Operation Swift Wolf",
      faction: "colonial",
      type: "Reconnaissance",
      location: "Eastern Front",
      startTime: "19:30 UTC",
      description: "Fast reconnaissance mission with optional combat objectives in the Eastern Front sector.",
      roles: ["Observer", "Infantry", "Driver", "Medic"],
      difficulty: "Intermediate",
      estimatedDuration: "1-2 hours",
      briefing: "This operation focuses on rapid intelligence gathering behind enemy lines. Expect light resistance with potential for engagement.",
      requirements: [
        "Basic Foxhole experience required",
        "Voice communications mandatory",
        "Flexible availability preferred"
      ]
    },
    {
      title: "Operation Iron Shield",
      faction: "warden",
      type: "Defense",
      location: "Central Plains",
      startTime: "20:00 UTC",
      description: "Defensive operation protecting critical supply routes and logistics infrastructure.",
      roles: ["Infantry", "Medic", "Engineer", "Artillery", "Logi"],
      difficulty: "Beginner Friendly",
      estimatedDuration: "2-3 hours",
      briefing: "Coordinated defense of strategic logistics routes. Focus on maintaining supply line integrity and repelling enemy advances.",
      requirements: [
        "Training and guidance provided",
        "All experience levels welcome",
        "Patient and supportive environment"
      ]
    }
  ]

  const baseOp = operations[Math.abs(codeHash) % operations.length]
  const participantCount = FIBONACCI_SEQUENCE[Math.abs(codeHash) % 8] || 8
  const capacity = FIBONACCI_SEQUENCE[Math.abs(codeHash) % 10 + 5] || 34

  return {
    ...baseOp,
    id: code,
    capacity,
    currentParticipants: Math.min(participantCount, capacity - 3), // Leave some slots available
    createdAt: new Date(Date.now() - (Math.abs(codeHash) % 86400000)).toISOString(),
    participants: [
      { username: "GhostWolf#1234", role: "Commander", joinedAt: "2 hours ago", experience: 950 },
      { username: "IronEagle#5678", role: "Squad Leader", joinedAt: "1 hour ago", experience: 720 },
      { username: "StormBlade#9012", role: "Medic", joinedAt: "45 min ago", experience: 320 },
      { username: "NightHammer#3456", role: "Engineer", joinedAt: "30 min ago", experience: 680 },
      { username: "FireShield#7890", role: "Infantry", joinedAt: "15 min ago", experience: 290 },
      { username: "SteelArrow#2468", role: "Gunner", joinedAt: "10 min ago", experience: 510 },
      { username: "ThunderStorm#1357", role: "Observer", joinedAt: "5 min ago", experience: 380 },
      { username: "BattleHawk#8642", role: "Driver", joinedAt: "2 min ago", experience: 450 }
    ].slice(0, participantCount)
  }
}

export default function JoinOperationPage() {
  const params = useParams()
  const router = useRouter()
  const code = params.code as string

  const [operation, setOperation] = useState(generateOperationFromCode(code))
  const [isLoading, setIsLoading] = useState(true)
  const [isJoining, setIsJoining] = useState(false)
  const [hasJoined, setHasJoined] = useState(false)
  const [currentUrl, setCurrentUrl] = useState(`foxhole-ops.com/join/${code}`)

  const [joinForm, setJoinForm] = useState({
    discordUsername: '',
    preferredRoles: [] as string[],
    experience: 'some' as 'new' | 'some' | 'experienced' | 'veteran',
    foxholeRank: '' as string,
    commendCount: undefined as number | undefined,
    personalNote: ''
  })

  // Initialize with loading and set actual URL after hydration
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
      if (typeof window !== 'undefined') {
        setCurrentUrl(window.location.href)
      }
    }, Math.round(400 * PHI)) // ~648ms loading time

    return () => clearTimeout(timer)
  }, [])

  // Enhanced real-time updates with φ-ratio timing
  useEffect(() => {
    if (isLoading) return

    const interval = setInterval(() => {
      if (Math.random() > 0.85 && operation.currentParticipants < operation.capacity) {
        setOperation(prev => ({
          ...prev,
          currentParticipants: prev.currentParticipants + 1,
          participants: [
            ...prev.participants,
            {
              username: `Soldier${Math.floor(Math.random() * 1000)}#${Math.floor(Math.random() * 9999)}`,
              role: prev.roles[Math.floor(Math.random() * prev.roles.length)],
              joinedAt: "just now",
              experience: Math.floor(Math.random() * 800) + 100
            }
          ]
        }))
      }
    }, STEP_ANIMATIONS.pulse * 3) // ~4.85 second intervals

    return () => clearInterval(interval)
  }, [operation.currentParticipants, operation.capacity, operation.roles, isLoading])

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!joinForm.discordUsername.trim()) return

    setIsJoining(true)

    // Simulate API call with φ-ratio timing
    await new Promise(resolve => setTimeout(resolve, STEP_ANIMATIONS.transition * 4)) // ~1.3 seconds

    setOperation(prev => ({
      ...prev,
      currentParticipants: prev.currentParticipants + 1,
      participants: [
        ...prev.participants,
        {
          username: joinForm.discordUsername,
          role: joinForm.preferredRoles[0] || 'Any',
          joinedAt: "just now",
          experience: 0
        }
      ]
    }))

    setHasJoined(true)
    setIsJoining(false)

    // Navigate to operation dashboard after success animation
    setTimeout(() => {
      router.push(`/ops/${code}`)
    }, STEP_ANIMATIONS.transition * 6) // ~2 seconds delay
  }

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    setJoinForm(prev => {
      const oldIndex = prev.preferredRoles.indexOf(active.id as string)
      const newIndex = prev.preferredRoles.indexOf(over.id as string)
      return {
        ...prev,
        preferredRoles: arrayMove(prev.preferredRoles, oldIndex, newIndex)
      }
    })
  }

  const handleAddRole = (role: string) => {
    if (!joinForm.preferredRoles.includes(role) && joinForm.preferredRoles.length < 3) {
      setJoinForm(prev => ({
        ...prev,
        preferredRoles: [...prev.preferredRoles, role]
      }))
    }
  }

  const handleRemoveRole = (role: string) => {
    setJoinForm(prev => ({
        ...prev,
      preferredRoles: prev.preferredRoles.filter(r => r !== role)
    }))
  }

  const fillPercentage = (operation.currentParticipants / operation.capacity) * 100
  const isNearFull = fillPercentage >= 80

  // Loading state with mathematical animation
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: STEP_ANIMATIONS.transition / 1000 }}
          className="text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-6"
          />
          <motion.h2
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-xl font-semibold text-white mb-2"
          >
            Loading Operation Details
          </motion.h2>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-gray-400"
          >
            Verifying operation code: <span className="text-blue-400 font-mono">{code}</span>
          </motion.p>
        </motion.div>
      </div>
    )
  }

  // Enhanced success state with φ-ratio animations
  if (hasJoined) {
    return (
      <div className="min-h-screen bg-gray-950 text-white">
        {/* Navigation */}
        <nav className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <Link href="/" className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">FH</span>
                </div>
                <span className="text-xl font-bold">Foxhole Ops</span>
              </Link>
            </div>
          </div>
        </nav>

        {/* Enhanced Success State */}
        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{
              duration: STEP_ANIMATIONS.transition * 2 / 1000,
              type: "spring",
              stiffness: 200
            }}
            className="w-24 h-24 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg shadow-green-500/25"
          >
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3 }}
              className="text-4xl text-white"
            >
              🎯
            </motion.span>
          </motion.div>

          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-green-400 to-blue-400 bg-clip-text text-transparent">
              Mission Confirmed!
            </h1>
            <p className="text-gray-300 text-lg mb-8">
              Welcome to <strong>{operation.title}</strong>. Your squad awaits.
            </p>
          </motion.div>

          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="bg-green-600/10 border border-green-500/30 rounded-xl p-6 mb-8"
          >
            <div className="flex items-center justify-center space-x-3 mb-4">
              <h2 className="text-xl font-bold text-white">{operation.title}</h2>
              <span className={`px-3 py-1 rounded ${
                operation.faction === 'warden' ? 'bg-blue-600/20 text-blue-400' : 'bg-green-600/20 text-green-400'
              }`}>
                {operation.faction === 'warden' ? 'Warden' : 'Colonial'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
              <div>
                <div className="text-gray-400">Your Role{joinForm.preferredRoles.length > 1 ? 's' : ''}</div>
                <div className="text-green-400 font-semibold">{joinForm.preferredRoles.length > 0 ? joinForm.preferredRoles.join(', ') : 'Any role'}</div>
              </div>
              <div>
                <div className="text-gray-400">Mission Start</div>
                <div className="text-white font-semibold">{operation.startTime}</div>
              </div>
            </div>

            <div className="bg-gray-800/50 border border-gray-600 rounded-lg p-4">
              <h3 className="font-semibold text-green-400 mb-3">Mission Briefing</h3>
              <div className="text-left space-y-2 text-sm text-gray-300">
                <div className="flex items-start space-x-3">
                  <span className="text-green-400 font-bold">1.</span>
                  <span>Check Discord for squad assignments and voice channels</span>
                </div>
                <div className="flex items-start space-x-3">
                  <span className="text-green-400 font-bold">2.</span>
                  <span>Prepare your loadout before {operation.startTime}</span>
                </div>
                <div className="flex items-start space-x-3">
                  <span className="text-green-400 font-bold">3.</span>
                  <span>Report to designated rally point in {operation.location}</span>
                </div>
                <div className="flex items-start space-x-3">
                  <span className="text-green-400 font-bold">4.</span>
                  <span>Follow squad leader communications and tactical orders</span>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="bg-blue-600/10 border border-blue-500/30 rounded-lg p-4 mb-6"
          >
            <p className="text-blue-300 text-sm">
              🚀 <strong>Redirecting to operation dashboard...</strong> You'll have full access to mission details, squad coordination, and tactical planning tools.
            </p>
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="flex gap-4 justify-center"
          >
            <Link
              href={`/ops/${code}`}
              className="bg-green-600 hover:bg-green-700 px-8 py-3 rounded-lg font-semibold transition-all transform hover:scale-105 shadow-lg shadow-green-500/25"
            >
              🎯 Enter Mission Dashboard
            </Link>
            <Link
              href="/join"
              className="bg-gray-700 hover:bg-gray-600 px-6 py-3 rounded-lg font-medium transition-all transform hover:scale-105"
            >
              Browse Other Operations
            </Link>
          </motion.div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Navigation */}
      <nav className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">FH</span>
              </div>
              <span className="text-xl font-bold">Foxhole Ops</span>
            </Link>

            <div className="flex items-center space-x-4">
              <Link href="/create" className="text-gray-300 hover:text-white transition-colors">
                Create Operation
              </Link>
              <Link href="/login" className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition-colors">
                Login
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Operation Header */}
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold mb-2">{operation.title}</h1>
              <div className="flex items-center space-x-4 text-sm text-gray-400">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  operation.faction === 'warden' ? 'bg-blue-600/20 text-blue-400' : 'bg-green-600/20 text-green-400'
                }`}>
                  {operation.faction === 'warden' ? 'Warden' : 'Colonial'}
                </span>
                <span>{operation.type}</span>
                <span>📍 {operation.location}</span>
              </div>
            </div>

            <div className="text-right">
              <div className="text-2xl font-bold">{operation.startTime}</div>
              <div className="text-sm text-gray-400">Operation starts</div>
            </div>
          </div>

          {operation.description && (
            <p className="text-gray-300 mb-4">{operation.description}</p>
          )}

          {/* Capacity Indicator */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Squad Status</span>
              <span className="text-sm text-gray-400">
                {operation.currentParticipants}/{operation.capacity}
              </span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-3">
              <div
                className={`h-3 rounded-full transition-all duration-1000 ${
                  isNearFull ? 'bg-yellow-500' : 'bg-blue-500'
                }`}
                style={{ width: `${Math.min(fillPercentage, 100)}%` }}
              />
            </div>
            <div className="mt-2 text-sm">
              {isNearFull ? (
                <span className="text-yellow-400">⚠️ Filling up fast!</span>
              ) : (
                <span className="text-green-400">✅ Spots available</span>
              )}
            </div>
          </div>

          {/* Roles Needed */}
          <div>
            <span className="text-sm font-medium text-gray-400">Roles needed:</span>
            <div className="flex flex-wrap gap-2 mt-2">
              {operation.roles.map(role => (
                <span key={role} className="bg-gray-800 text-gray-300 px-3 py-1 rounded-full text-sm">
                  {role}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Join Form */}
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
            <h2 className="text-xl font-bold mb-4">Join Operation</h2>

            <form onSubmit={handleJoin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Discord Username *</label>
                <input
                  type="text"
                  required
                  value={joinForm.discordUsername}
                  onChange={(e) => setJoinForm(prev => ({ ...prev, discordUsername: e.target.value }))}
                  placeholder="YourDiscordName#1234"
                  className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:border-blue-500 focus:outline-none transition-colors"
                />
                <p className="text-xs text-gray-400 mt-1">Used for coordination during the operation</p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Foxhole Rank *</label>
                <select
                  required
                  value={joinForm.foxholeRank}
                  onChange={(e) => setJoinForm(prev => ({ ...prev, foxholeRank: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-blue-500 focus:outline-none transition-colors"
                >
                  <option value="">Select your rank...</option>
                  {FOXHOLE_RANKS.map(rank => (
                    <option key={rank.value} value={rank.value}>
                      {rank.stars} {rank.name} ({rank.commends} commends)
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-400 mt-1">
                  Your in-game rank helps commanders assign roles effectively. Check your profile in Foxhole for your current rank.
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium">Preferred Roles</label>
                  <span className="text-xs text-gray-400">Pick up to 3, drag to reorder</span>
                </div>

                {joinForm.preferredRoles.length > 0 && (
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                  >
                    <SortableContext
                      items={joinForm.preferredRoles}
                      strategy={verticalListSortingStrategy}
                    >
                      <div className="space-y-2 mb-3">
                        {joinForm.preferredRoles.map((role, index) => (
                          <SortableRoleItem
                            key={role}
                            role={role}
                            index={index}
                            onRemove={() => handleRemoveRole(role)}
                          />
                        ))}
                      </div>
                    </SortableContext>
                  </DndContext>
                )}

                {joinForm.preferredRoles.length < 3 && (
                  <div>
                    <div className="text-xs text-gray-400 mb-2">Available roles:</div>
                    <div className="flex flex-wrap gap-2">
                      {operation.roles
                        .filter(role => !joinForm.preferredRoles.includes(role))
                        .map(role => (
                          <button
                            key={role}
                            type="button"
                            onClick={() => handleAddRole(role)}
                            className="bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white px-3 py-1.5 rounded-lg text-sm border border-gray-600 hover:border-blue-500 transition-all"
                          >
                            + {role}
                          </button>
                        ))}
                    </div>
                  </div>
                )}

                {joinForm.preferredRoles.length === 0 && (
                  <p className="text-xs text-gray-400 mt-2 italic">Select your preferred roles above (optional)</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isJoining || !joinForm.discordUsername || !joinForm.foxholeRank || operation.currentParticipants >= operation.capacity}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed py-3 px-4 rounded-lg font-semibold transition-all transform hover:scale-105 disabled:transform-none"
              >
                {isJoining ? (
                  <span className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Joining...
                  </span>
                ) : operation.currentParticipants >= operation.capacity ? (
                  'Operation Full'
                ) : (
                  'Join Operation →'
                )}
              </button>
            </form>

            <div className="mt-4 text-center text-sm text-gray-400">
              <p>No account required • Free to join</p>
              <p className="mt-1">Want to save your ops? <Link href="/register" className="text-blue-400 hover:text-blue-300">Create account</Link></p>
            </div>
          </div>

          {/* Current Participants */}
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Squad Members</h2>
              <span className="text-sm bg-gray-800 px-2 py-1 rounded-full">
                {operation.participants.length} joined
              </span>
            </div>

            <div className="space-y-3 max-h-64 overflow-y-auto">
              {operation.participants.map((participant, index) => (
                <div key={index} className="flex items-center justify-between py-2">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center">
                      <span className="text-xs font-bold">
                        {participant.username.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <div className="font-medium text-sm">{participant.username}</div>
                      <div className="text-xs text-gray-400">{participant.role}</div>
                    </div>
                  </div>
                  <div className="text-xs text-gray-500">{participant.joinedAt}</div>
                </div>
              ))}
            </div>

            {operation.participants.length === 0 && (
              <div className="text-center py-8 text-gray-400">
                <p>Be the first to join this operation!</p>
              </div>
            )}
          </div>
        </div>

        {/* Share Operation */}
        <div className="mt-6 bg-gray-900 border border-gray-700 rounded-xl p-6">
          <h3 className="text-lg font-bold mb-3">Share This Operation</h3>
          <div className="flex items-center space-x-3">
            <div className="flex-1 bg-gray-800 border border-gray-600 rounded-lg px-4 py-3">
              <code className="text-blue-400 font-mono text-sm">
                {currentUrl}
              </code>
            </div>
            <button
              onClick={() => navigator.clipboard.writeText(currentUrl)}
              className="bg-blue-600 hover:bg-blue-700 px-4 py-3 rounded-lg font-medium transition-colors whitespace-nowrap"
            >
              Copy Link
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}