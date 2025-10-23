'use client'

import { useState } from 'react'

interface SimpleRegistrationFormProps {
  onComplete: (data: any) => void
}

export function SimpleRegistrationForm({ onComplete }: SimpleRegistrationFormProps) {
  const [discordUsername, setDiscordUsername] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onComplete({ discordUsername })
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

      <button
        type="submit"
        className="w-full bg-blue-600 hover:bg-blue-700 px-4 py-3 rounded-lg font-medium text-white transition-colors"
      >
        Create Account
      </button>
    </form>
  )
}