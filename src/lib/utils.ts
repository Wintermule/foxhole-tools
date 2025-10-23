import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import type { RoleType, ExperienceLevel, Faction } from "@/types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string): string {
  const d = new Date(date)
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function getRelativeTime(date: Date | string): string {
  const d = new Date(date)
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - d.getTime()) / 1000)

  const intervals = [
    { label: 'year', seconds: 31536000 },
    { label: 'month', seconds: 2592000 },
    { label: 'day', seconds: 86400 },
    { label: 'hour', seconds: 3600 },
    { label: 'minute', seconds: 60 },
    { label: 'second', seconds: 1 }
  ]

  for (const interval of intervals) {
    const count = Math.floor(diffInSeconds / interval.seconds)
    if (count >= 1) {
      return `${count} ${interval.label}${count !== 1 ? 's' : ''} ago`
    }
  }

  return 'just now'
}

export function getRoleDisplayName(role: RoleType): string {
  const displayNames: Record<RoleType, string> = {
    tanking: 'Tank Crew',
    infantry: 'Infantry',
    infantry_medic: 'Combat Medic',
    artillery: 'Artillery',
    logistics: 'Logistics'
  }
  return displayNames[role]
}

export function getExperienceDisplayName(level: ExperienceLevel): string {
  const displayNames: Record<ExperienceLevel, string> = {
    beginner: 'Beginner',
    intermediate: 'Intermediate',
    advanced: 'Advanced',
    expert: 'Expert'
  }
  return displayNames[level]
}

export function getFactionDisplayName(faction: Faction): string {
  const displayNames: Record<Faction, string> = {
    colonial: 'Colonial Legion',
    warden: 'Warden Empire'
  }
  return displayNames[faction]
}

export function getFactionColor(faction: Faction): string {
  const colors: Record<Faction, string> = {
    colonial: 'text-foxhole-colonial-primary',
    warden: 'text-foxhole-warden-primary'
  }
  return colors[faction]
}

export function getRoleColor(role: RoleType): string {
  const colors: Record<RoleType, string> = {
    tanking: 'bg-yellow-100 text-yellow-800',
    infantry: 'bg-green-100 text-green-800',
    infantry_medic: 'bg-red-100 text-red-800',
    artillery: 'bg-purple-100 text-purple-800',
    logistics: 'bg-blue-100 text-blue-800'
  }
  return colors[role]
}

export function getExperienceColor(level: ExperienceLevel): string {
  const colors: Record<ExperienceLevel, string> = {
    beginner: 'bg-gray-100 text-gray-800',
    intermediate: 'bg-blue-100 text-blue-800',
    advanced: 'bg-orange-100 text-orange-800',
    expert: 'bg-red-100 text-red-800'
  }
  return colors[level]
}

export function calculateAssignmentEfficiency(
  signups: { primaryRole: RoleType; assignedRole?: RoleType }[]
): number {
  if (signups.length === 0) return 0

  const assignedToPreferred = signups.filter(
    signup => signup.assignedRole === signup.primaryRole
  ).length

  return (assignedToPreferred / signups.length) * 100
}

export function generateOperationCode(): string {
  const adjectives = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo', 'Foxtrot']
  const nouns = ['Storm', 'Thunder', 'Lightning', 'Hammer', 'Sword', 'Shield']

  const adjective = adjectives[Math.floor(Math.random() * adjectives.length)]
  const noun = nouns[Math.floor(Math.random() * nouns.length)]
  const number = Math.floor(Math.random() * 999) + 1

  return `${adjective}-${noun}-${number.toString().padStart(3, '0')}`
}

export function validateRegimentTag(tag: string): boolean {
  // Regiment tags are typically 2-10 characters, alphanumeric
  const regimentTagRegex = /^[A-Za-z0-9]{2,10}$/
  return regimentTagRegex.test(tag)
}

export function validateIngameName(name: string): boolean {
  // Foxhole names are typically 3-20 characters, letters and numbers
  const nameRegex = /^[A-Za-z0-9\s]{3,20}$/
  return nameRegex.test(name)
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout
  return (...args: Parameters<T>) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

export function groupBy<T, K extends keyof any>(
  array: T[],
  key: (item: T) => K
): Record<K, T[]> {
  return array.reduce((groups, item) => {
    const group = key(item)
    if (!groups[group]) {
      groups[group] = []
    }
    groups[group].push(item)
    return groups
  }, {} as Record<K, T[]>)
}