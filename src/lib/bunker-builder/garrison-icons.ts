import type { GarrisonType } from './types'

export const GARRISON_ICONS: Record<GarrisonType, Record<1 | 2 | 3, string>> = {
  rifle: {
    1: '/assets/garrisons/rifle-t1.png',
    2: '/assets/garrisons/rifle-t2.png',
    3: '/assets/garrisons/rifle-t3.png'
  },
  mg: {
    1: '/assets/garrisons/mg-t1.png',
    2: '/assets/garrisons/mg-t2.png',
    3: '/assets/garrisons/mg-t3.png'
  },
  at: {
    1: '/assets/garrisons/at-t1.png',
    2: '/assets/garrisons/at-t2.png',
    3: '/assets/garrisons/at-t3.png'
  },
  artillery: {
    1: '/assets/garrisons/artillery-t1.png',
    2: '/assets/garrisons/artillery-t2.png',
    3: '/assets/garrisons/artillery-t3.png'
  },
  observation: {
    1: '/assets/garrisons/observation-t1.png',
    2: '/assets/garrisons/observation-t2.png',
    3: '/assets/garrisons/observation-t3.png'
  }
}

export function getGarrisonIconPath(type: GarrisonType, tier: 1 | 2 | 3): string {
  return GARRISON_ICONS[type][tier]
}
