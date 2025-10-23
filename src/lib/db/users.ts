import { prisma } from '../prisma'
import type { Faction, RoleType, ExperienceLevel } from '@/types'

// User Management

export async function createUser(data: {
  discordId: string
  ingameName: string
  rank: string
  regimentTag: string
  regimentId: string
}) {
  return await prisma.user.create({
    data,
    include: {
      regiment: true
    }
  })
}

export async function getUserByDiscordId(discordId: string) {
  return await prisma.user.findUnique({
    where: { discordId },
    include: {
      regiment: true,
      roleExperiences: true,
      analytics: true
    }
  })
}

export async function getUserById(id: string) {
  return await prisma.user.findUnique({
    where: { id },
    include: {
      regiment: true,
      roleExperiences: true,
      analytics: true
    }
  })
}

export async function updateUser(id: string, data: {
  ingameName?: string
  rank?: string
  regimentTag?: string
  regimentId?: string
}) {
  return await prisma.user.update({
    where: { id },
    data: {
      ...data,
      lastSeen: new Date()
    },
    include: {
      regiment: true
    }
  })
}

export async function updateUserLastSeen(id: string) {
  return await prisma.user.update({
    where: { id },
    data: {
      lastSeen: new Date()
    }
  })
}

// Regiment Management

export async function createRegiment(data: {
  name: string
  tag: string
  discordGuildId: string
  faction: Faction
}) {
  return await prisma.regiment.create({
    data
  })
}

export async function getRegimentByTag(tag: string) {
  return await prisma.regiment.findUnique({
    where: { tag },
    include: {
      members: {
        select: {
          id: true,
          ingameName: true,
          rank: true,
          lastSeen: true
        },
        orderBy: {
          rank: 'asc'
        }
      }
    }
  })
}

export async function getRegimentByDiscordGuild(discordGuildId: string) {
  return await prisma.regiment.findFirst({
    where: { discordGuildId },
    include: {
      members: {
        select: {
          id: true,
          ingameName: true,
          rank: true,
          lastSeen: true
        }
      }
    }
  })
}

export async function getRegiments(filters: {
  faction?: Faction
  verified?: boolean
  search?: string
  page?: number
  pageSize?: number
} = {}) {
  const {
    faction,
    verified,
    search,
    page = 1,
    pageSize = 20
  } = filters

  const where: any = {}

  if (faction) where.faction = faction
  if (verified !== undefined) where.verified = verified
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { tag: { contains: search, mode: 'insensitive' } }
    ]
  }

  const [regiments, total] = await Promise.all([
    prisma.regiment.findMany({
      where,
      include: {
        _count: {
          select: {
            members: true
          }
        }
      },
      orderBy: {
        memberCount: 'desc'
      },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.regiment.count({ where })
  ])

  return {
    regiments,
    total,
    page,
    pageSize,
    hasNext: page * pageSize < total,
    hasPrev: page > 1
  }
}

export async function updateRegimentMemberCount(regimentId: string) {
  const memberCount = await prisma.user.count({
    where: { regimentId }
  })

  return await prisma.regiment.update({
    where: { id: regimentId },
    data: { memberCount }
  })
}

export async function verifyRegiment(id: string, verified: boolean) {
  return await prisma.regiment.update({
    where: { id },
    data: { verified }
  })
}

// Role Experience Management

export async function getUserRoleExperience(userId: string, roleType: RoleType) {
  return await prisma.userRoleExperience.findUnique({
    where: {
      userId_roleType: {
        userId,
        roleType
      }
    }
  })
}

export async function updateUserRoleExperience(
  userId: string,
  roleType: RoleType,
  data: {
    experienceLevel?: ExperienceLevel
    operationsCompleted?: number
    rating?: number
  }
) {
  return await prisma.userRoleExperience.upsert({
    where: {
      userId_roleType: {
        userId,
        roleType
      }
    },
    update: {
      ...data,
      lastOperation: new Date()
    },
    create: {
      userId,
      roleType,
      experienceLevel: data.experienceLevel || 'BEGINNER',
      operationsCompleted: data.operationsCompleted || 1,
      rating: data.rating || 0,
      lastOperation: new Date()
    }
  })
}

export async function incrementRoleExperience(
  userId: string,
  roleType: RoleType,
  rating?: number
) {
  const existing = await getUserRoleExperience(userId, roleType)

  if (existing) {
    const newCount = existing.operationsCompleted + 1
    const newRating = rating
      ? (existing.rating * existing.operationsCompleted + rating) / newCount
      : existing.rating

    // Auto-level up based on operations completed
    let newExperience = existing.experienceLevel
    if (newCount >= 50) newExperience = 'EXPERT'
    else if (newCount >= 20) newExperience = 'ADVANCED'
    else if (newCount >= 5) newExperience = 'INTERMEDIATE'

    return await updateUserRoleExperience(userId, roleType, {
      experienceLevel: newExperience,
      operationsCompleted: newCount,
      rating: newRating
    })
  } else {
    return await updateUserRoleExperience(userId, roleType, {
      experienceLevel: 'BEGINNER',
      operationsCompleted: 1,
      rating: rating || 0
    })
  }
}

// User Analytics

export async function updateUserAnalytics(userId: string, data: {
  operationsSignedUp?: number
  operationsAssigned?: number
  operationsCompleted?: number
  preferredRoles?: RoleType[]
  availabilityPattern?: any
}) {
  return await prisma.userAnalytics.upsert({
    where: { userId },
    update: data,
    create: {
      userId,
      operationsSignedUp: data.operationsSignedUp || 0,
      operationsAssigned: data.operationsAssigned || 0,
      operationsCompleted: data.operationsCompleted || 0,
      preferredRoles: data.preferredRoles || [],
      availabilityPattern: data.availabilityPattern || {}
    }
  })
}

export async function getUserAnalytics(userId: string) {
  return await prisma.userAnalytics.findUnique({
    where: { userId },
    include: {
      user: {
        select: {
          ingameName: true,
          regimentTag: true,
          createdAt: true
        }
      }
    }
  })
}

// Search and Discovery

export async function searchUsers(query: string, limit = 10) {
  return await prisma.user.findMany({
    where: {
      OR: [
        { ingameName: { contains: query, mode: 'insensitive' } },
        { regimentTag: { contains: query, mode: 'insensitive' } }
      ]
    },
    select: {
      id: true,
      ingameName: true,
      rank: true,
      regimentTag: true,
      regiment: {
        select: {
          name: true,
          faction: true
        }
      }
    },
    take: limit,
    orderBy: {
      lastSeen: 'desc'
    }
  })
}

export async function getTopUsers(roleType?: RoleType, limit = 10) {
  const where = roleType ? { roleType } : {}

  return await prisma.userRoleExperience.findMany({
    where,
    include: {
      user: {
        select: {
          ingameName: true,
          regimentTag: true,
          regiment: {
            select: {
              name: true,
              faction: true
            }
          }
        }
      }
    },
    orderBy: [
      { rating: 'desc' },
      { operationsCompleted: 'desc' }
    ],
    take: limit
  })
}

export async function deleteUser(id: string) {
  // Note: This will fail if user has created operations or other dependencies
  // In production, consider soft delete or data anonymization
  return await prisma.user.delete({
    where: { id }
  })
}