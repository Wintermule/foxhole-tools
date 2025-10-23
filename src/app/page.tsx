'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'

// Mock live operation data for demo
const mockOperations = [
  {
    id: 'abc123',
    title: 'Heartlands Push - Warden Offensive',
    faction: 'warden',
    participants: 23,
    capacity: 40,
    startTime: '21:00 UTC',
    status: 'Filling Fast',
    roles: ['Infantry', 'Logi', 'Medic', 'Engineer']
  },
  {
    id: 'def456',
    title: 'Logi Run - Blemish to Tempest',
    faction: 'warden',
    participants: 8,
    capacity: 12,
    startTime: '19:30 UTC',
    status: 'Need 4 More',
    roles: ['Driver', 'Escort', 'Loader']
  }
]

function LiveOperationCard({ operation, index }: { operation: any, index: number }) {
  const [participants, setParticipants] = useState(operation.participants)

  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.7 && participants < operation.capacity) {
        setParticipants((prev: number) => Math.min(prev + 1, operation.capacity))
      }
    }, 3000 + index * 1000)

    return () => clearInterval(interval)
  }, [participants, operation.capacity, index])

  const fillPercentage = (participants / operation.capacity) * 100

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 hover:border-blue-500 transition-all cursor-pointer group">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${
            fillPercentage >= 90 ? 'bg-red-400' :
            fillPercentage >= 70 ? 'bg-yellow-400' : 'bg-green-400'
          } animate-pulse`} />
          <span className="text-xs text-gray-400 uppercase tracking-wide">
            {operation.faction} • {operation.status}
          </span>
        </div>
        <span className="text-xs text-gray-500">{operation.startTime}</span>
      </div>

      <h3 className="text-white font-semibold mb-2 group-hover:text-blue-400 transition-colors">
        {operation.title}
      </h3>

      <div className="flex items-center justify-between mb-3">
        <div className="flex space-x-1">
          {operation.roles.slice(0, 3).map((role: string) => (
            <span key={role} className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded">
              {role}
            </span>
          ))}
          {operation.roles.length > 3 && (
            <span className="text-xs text-gray-400">+{operation.roles.length - 3}</span>
          )}
        </div>
        <span className="text-sm text-gray-300">
          {participants}/{operation.capacity}
        </span>
      </div>

      <div className="w-full bg-gray-700 rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all duration-1000 ${
            fillPercentage >= 90 ? 'bg-red-500' :
            fillPercentage >= 70 ? 'bg-yellow-500' : 'bg-blue-500'
          }`}
          style={{ width: `${fillPercentage}%` }}
        />
      </div>

      <button className="w-full mt-3 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded transition-colors text-sm font-medium">
        Join Operation →
      </button>
    </div>
  )
}

function InteractiveDemoSection() {
  const [demoStep, setDemoStep] = useState(0)

  const demoSteps = [
    { title: "Someone creates an operation", action: "Create Op" },
    { title: "Share the invite link", action: "Copy Link" },
    { title: "Friends join instantly", action: "Join Now" },
    { title: "Coordinate in real-time", action: "View Op" }
  ]

  useEffect(() => {
    const interval = setInterval(() => {
      setDemoStep(prev => (prev + 1) % demoSteps.length)
    }, 3000)
    return () => clearInterval(interval)
  }, [demoSteps.length])

  return (
    <div className="bg-gray-900 rounded-xl p-6 border border-gray-700">
      <div className="text-center mb-6">
        <h3 className="text-xl font-bold text-white mb-2">See It In Action</h3>
        <p className="text-gray-400">No signup required • Works on any device</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 items-center">
        <div className="space-y-4">
          {demoSteps.map((step, index) => (
            <div key={index} className={`flex items-center space-x-3 p-3 rounded-lg transition-all ${
              index === demoStep ? 'bg-blue-600/20 border border-blue-500' : 'bg-gray-800'
            }`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                index === demoStep ? 'bg-blue-500 text-white' : 'bg-gray-700 text-gray-400'
              }`}>
                {index + 1}
              </div>
              <span className={`${index === demoStep ? 'text-white font-medium' : 'text-gray-400'}`}>
                {step.title}
              </span>
            </div>
          ))}
        </div>

        <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
          <div className="text-center mb-4">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-2">
              <span className="text-white text-lg font-bold">🔗</span>
            </div>
            <p className="text-white font-medium">foxhole-ops.com/join/abc123</p>
            <p className="text-gray-400 text-sm mt-1">Shareable operation link</p>
          </div>

          <button className={`w-full py-3 px-4 rounded-lg font-medium transition-all ${
            demoStep === 3 ? 'bg-green-600 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}>
            {demoSteps[demoStep]?.action}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Navigation */}
      <nav className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">FH</span>
              </div>
              <span className="text-xl font-bold">Foxhole Ops</span>
            </div>

            <div className="flex items-center space-x-4">
              <Link href="/create" className="text-gray-300 hover:text-white transition-colors">
                Create Op
              </Link>
              <Link href="/login" className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition-colors">
                Login with Discord
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-16 px-4 text-center max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            Coordinate Foxhole Operations
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto">
            Skip the Google Forms. Create operations, share invite links, coordinate in real-time.
            <span className="block text-lg text-blue-400 mt-2">No signup required to join operations.</span>
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/create" className="bg-blue-600 hover:bg-blue-700 px-8 py-4 rounded-lg text-lg font-semibold transition-all transform hover:scale-105">
              Create Operation →
            </Link>
            <Link href="/join/demo" className="border border-gray-600 hover:border-gray-400 px-8 py-4 rounded-lg text-lg font-semibold transition-all">
              Try Demo Link
            </Link>
          </div>
        </div>

        <InteractiveDemoSection />
      </section>

      {/* Live Operations */}
      <section className="py-16 px-4 max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Live Operations Right Now
          </h2>
          <p className="text-gray-400 text-lg">
            Join these operations instantly - no account needed
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {mockOperations.map((op, index) => (
            <LiveOperationCard key={op.id} operation={op} index={index} />
          ))}
        </div>

        <div className="text-center">
          <Link href="/operations" className="inline-flex items-center text-blue-400 hover:text-blue-300 font-medium">
            View All Operations →
          </Link>
        </div>
      </section>

      {/* Features Bento Grid */}
      <section className="py-16 px-4 max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Built for 2025 Gaming
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 md:col-span-2">
            <h3 className="text-xl font-bold mb-3 text-blue-400">🔗 Viral Invite System</h3>
            <p className="text-gray-300 mb-4">Create operations and share invite links instantly. Anyone can join without creating an account first.</p>
            <div className="bg-gray-800 rounded-lg p-3 font-mono text-sm text-green-400">
              foxhole-ops.com/join/warden-push-tonight
            </div>
          </div>

          <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
            <h3 className="text-xl font-bold mb-3 text-purple-400">⚡ Real-Time</h3>
            <p className="text-gray-300">Live updates as people join. Coordinate in real-time with built-in chat.</p>
          </div>

          <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
            <h3 className="text-xl font-bold mb-3 text-green-400">📱 Mobile First</h3>
            <p className="text-gray-300">Touch-friendly interface. Join ops from your phone during gaming sessions.</p>
          </div>

          <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
            <h3 className="text-xl font-bold mb-3 text-red-400">🔒 Secure</h3>
            <p className="text-gray-300">Anonymous ops are invite-only. Public ops require faction verification.</p>
          </div>

          <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
            <h3 className="text-xl font-bold mb-3 text-yellow-400">🎮 Gaming UX</h3>
            <p className="text-gray-300">Dark mode, gaming aesthetics, gesture controls. Feels like a gaming app.</p>
          </div>
        </div>
      </section>

      {/* Progressive CTA */}
      <section className="py-16 px-4 text-center bg-gradient-to-r from-gray-900 to-gray-800">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Start Coordinating Better Operations
          </h2>
          <p className="text-xl text-gray-300 mb-8">
            Join the regiments already coordinating smarter with Foxhole Ops
          </p>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
              <h3 className="font-bold text-lg mb-2">Anonymous</h3>
              <p className="text-gray-400 mb-4">Create and join operations instantly</p>
              <Link href="/create" className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded transition-colors block">
                Create Operation
              </Link>
            </div>

            <div className="bg-gray-800 border border-blue-500 rounded-lg p-6 transform scale-105">
              <h3 className="font-bold text-lg mb-2 text-blue-400">Account</h3>
              <p className="text-gray-400 mb-4">Save history + join public ops</p>
              <Link href="/register" className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded transition-colors block">
                Sign Up Free
              </Link>
            </div>

            <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
              <h3 className="font-bold text-lg mb-2">Verified</h3>
              <p className="text-gray-400 mb-4">Create public faction operations</p>
              <Link href="#" className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded transition-colors block">
                Get Verified
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 bg-gray-900 py-8 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-gray-400">
            Built for the Foxhole community • Open source •
            <Link href="#" className="text-blue-400 hover:text-blue-300 ml-2">Privacy</Link> •
            <Link href="#" className="text-blue-400 hover:text-blue-300 ml-2">Terms</Link>
          </p>
        </div>
      </footer>
    </div>
  )
}