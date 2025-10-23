'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

// Simple operation types for quick reference
const OPERATION_TYPES = [
  'Assault', 'Defense', 'Logi Run', 'Recon', 'Artillery', 'Navy', 'Special Ops', 'Training', 'Other'
]

const FACTIONS = [
  { id: 'warden', name: 'Warden', color: 'blue' },
  { id: 'colonial', name: 'Colonial', color: 'green' }
]

function generateInviteCode(): string {
  const adjectives = ['swift', 'iron', 'storm', 'night', 'steel', 'fire', 'ghost', 'thunder']
  const nouns = ['wolf', 'eagle', 'hammer', 'blade', 'shield', 'arrow', 'storm', 'fury']
  const numbers = Math.floor(Math.random() * 999) + 1

  const adj = adjectives[Math.floor(Math.random() * adjectives.length)]
  const noun = nouns[Math.floor(Math.random() * nouns.length)]

  return `${adj}-${noun}-${numbers}`
}

export default function CreateOperationPage() {
  const router = useRouter()
  const [isCreating, setIsCreating] = useState(false)
  const [showInviteLink, setShowInviteLink] = useState(false)
  const [inviteCode, setInviteCode] = useState('')

  const [formData, setFormData] = useState({
    title: '',
    faction: '',
    startTime: ''
  })

  // Simple form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsCreating(true)

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))

    const code = generateInviteCode()
    setInviteCode(code)
    setShowInviteLink(true)
    setIsCreating(false)
  }


  const copyInviteLink = () => {
    const link = `${window.location.origin}/join/${inviteCode}`
    navigator.clipboard.writeText(link)
    // You could add a toast notification here
  }

  const shareToDiscord = () => {
    const link = `${window.location.origin}/join/${inviteCode}`
    const message = `🎯 **${formData.title}**\\n\\n📅 ${formData.startTime}\\n\\n**Join here:** ${link}`

    // Create a Discord-shareable message
    const discordUrl = `https://discord.com/channels/@me`
    window.open(discordUrl, '_blank')
  }

  if (showInviteLink) {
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

        {/* Success State */}
        <div className="max-w-2xl mx-auto px-4 py-16">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">✓</span>
            </div>
            <h1 className="text-3xl font-bold mb-2">Operation Created!</h1>
            <p className="text-gray-400">Share this link with your squad to start coordinating</p>
          </div>

          {/* Operation Summary */}
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">{formData.title}</h2>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                formData.faction === 'warden' ? 'bg-blue-600/20 text-blue-400' : 'bg-green-600/20 text-green-400'
              }`}>
                {FACTIONS.find(f => f.id === formData.faction)?.name}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <span className="text-gray-400">Start Time:</span>
                <span className="ml-2 text-white">{new Date(formData.startTime).toLocaleString()}</span>
              </div>
              <div className="text-green-400 font-medium">
                ✅ Ready to coordinate
              </div>
            </div>
          </div>

          {/* Invite Link */}
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 mb-6">
            <h3 className="text-lg font-bold mb-4">Share This Link</h3>

            <div className="bg-gray-900 border border-gray-600 rounded-lg p-4 mb-4">
              <div className="flex items-center justify-between">
                <code className="text-blue-400 font-mono">
                  foxhole-ops.com/join/{inviteCode}
                </code>
                <button
                  onClick={copyInviteLink}
                  className="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-sm transition-colors"
                >
                  Copy
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <Link
                href={`/ops/${inviteCode}`}
                className="bg-blue-600 hover:bg-blue-700 py-4 px-6 rounded-lg font-bold text-lg transition-colors text-center"
              >
                🎯 Manage Operation →
              </Link>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={shareToDiscord}
                  className="bg-indigo-600 hover:bg-indigo-700 py-3 px-4 rounded-lg font-medium transition-colors"
                >
                  📢 Share to Discord
                </button>
                <Link
                  href={`/join/${inviteCode}`}
                  className="bg-gray-700 hover:bg-gray-600 py-3 px-4 rounded-lg font-medium transition-colors text-center"
                >
                  👀 Preview Link
                </Link>
              </div>
            </div>
          </div>

          {/* Next Steps */}
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
            <h3 className="text-lg font-bold mb-3">Now You Can:</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center space-x-3">
                <span className="text-green-400">✓</span>
                <span className="font-medium">Share link instantly with your squad</span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-green-400">✓</span>
                <span className="font-medium">See who's joining in real-time</span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-green-400">✓</span>
                <span className="font-medium">Assign roles as people show up</span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-green-400">✓</span>
                <span className="font-medium">Coordinate during the operation</span>
              </div>
            </div>

            <div className="mt-4 p-3 bg-blue-600/10 border border-blue-500/20 rounded-lg">
              <p className="text-sm text-blue-300">
                💡 <strong>Pro tip:</strong> Visit your operation page to manage participants and send updates
              </p>
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="text-center mt-8">
            <Link href="/create" className="text-blue-400 hover:text-blue-300 font-medium">
              ← Create Another Operation
            </Link>
          </div>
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
              <Link href="/login" className="text-gray-300 hover:text-white transition-colors">
                Login
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Header */}
      <div className="max-w-lg mx-auto px-4 py-8 text-center">
        <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          Create Operation
        </h1>
        <p className="text-gray-400 text-lg">
          3 fields, 5 seconds. Get your squad coordinating instantly.
        </p>
      </div>

      {/* Simple Form */}
      <form onSubmit={handleSubmit} className="max-w-lg mx-auto px-4 pb-16">
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-8 space-y-6">

          {/* Operation Title */}
          <div>
            <label className="block text-lg font-medium mb-3 text-white">What's the operation?</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Heartlands Push, Logi Run, Defense of Westgate..."
              className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-4 text-lg text-white placeholder-gray-400 focus:border-blue-500 focus:outline-none transition-colors"
            />
          </div>

          {/* Start Time */}
          <div>
            <label className="block text-lg font-medium mb-3 text-white">When does it start?</label>
            <input
              type="datetime-local"
              required
              value={formData.startTime}
              onChange={(e) => setFormData(prev => ({ ...prev, startTime: e.target.value }))}
              className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-4 text-lg text-white focus:border-blue-500 focus:outline-none transition-colors"
            />
          </div>

          {/* Faction */}
          <div>
            <label className="block text-lg font-medium mb-3 text-white">Which faction?</label>
            <div className="grid grid-cols-2 gap-3">
              {FACTIONS.map(faction => (
                <button
                  key={faction.id}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, faction: faction.id }))}
                  className={`py-4 px-6 rounded-lg border-2 font-bold text-lg transition-all ${
                    formData.faction === faction.id
                      ? faction.color === 'blue'
                        ? 'border-blue-500 bg-blue-600/30 text-blue-300'
                        : 'border-green-500 bg-green-600/30 text-green-300'
                      : 'border-gray-600 bg-gray-800 text-gray-300 hover:border-gray-500 hover:bg-gray-700'
                  }`}
                >
                  {faction.name}
                </button>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isCreating || !formData.title || !formData.faction || !formData.startTime}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed py-4 px-6 rounded-lg font-bold text-xl transition-all transform hover:scale-105 disabled:transform-none"
          >
            {isCreating ? (
              <span className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
                Creating...
              </span>
            ) : (
              'Create & Share →'
            )}
          </button>
        </div>

        {/* Help Text */}
        <div className="mt-6 text-center text-gray-400 text-sm">
          <p>✨ Your operation will be ready to coordinate instantly</p>
          <p className="mt-1">Share the link → People join → Start coordinating</p>
          <p className="mt-2">
            <Link href="/register" className="text-blue-400 hover:text-blue-300">Create an account</Link> to manage multiple operations
          </p>
        </div>
      </form>
    </div>
  )
}