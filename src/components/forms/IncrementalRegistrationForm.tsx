'use client'

import { useState } from 'react'

interface IncrementalRegistrationFormProps {
  onComplete: (data: any) => void
}

export function IncrementalRegistrationForm({ onComplete }: IncrementalRegistrationFormProps) {
  const [discordUsername, setDiscordUsername] = useState('')
  const [faction, setFaction] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onComplete({ discordUsername, faction })
  }

  const handleWardenClick = () => {
    setFaction('warden')
  }

  const handleColonialClick = () => {
    setFaction('colonial')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2 text-white">Discord Username</label>
        <input
          type="text"
          value={discordUsername}
          onChange={(e) => setDiscordUsername(e.target.value)}
          placeholder="YourName#1234"
          className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:border-blue-500 focus:outline-none transition-colors"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2 text-white">Choose Your Faction</label>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleWardenClick}
            className={`py-3 px-4 rounded-lg border font-medium transition-all ${
              faction === 'warden'
                ? 'border-blue-500 bg-blue-600/20 text-blue-400'
                : 'border-gray-600 bg-gray-800 text-gray-300 hover:border-gray-500'
            }`}
          >
            Warden
          </button>
          <button
            type="button"
            onClick={handleColonialClick}
            className={`py-3 px-4 rounded-lg border font-medium transition-all ${
              faction === 'colonial'
                ? 'border-green-500 bg-green-600/20 text-green-400'
                : 'border-gray-600 bg-gray-800 text-gray-300 hover:border-gray-500'
            }`}
          >
            Colonial
          </button>
        </div>
      </div>

      <button
        type="submit"
        className="w-full bg-blue-600 hover:bg-blue-700 px-4 py-3 rounded-lg font-medium text-white transition-colors"
      >
        Create Account
      </button>
    </form>
  )
}