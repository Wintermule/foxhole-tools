import { prisma } from '../prisma'
import type {
  Operation,
  OperationStatus,
  RoleType,
  ExperienceLevel,
  CreateOperationForm,
  SignupForm,
  AssignmentStatus
} from '@/types'

// Operation Management

export async function createOperation(data: CreateOperationForm & { createdBy: string }) {
  return await prisma.operation.create({
    data: {
      name: data.name,
      description: data.description,
      scheduledAt: new Date(data.scheduledAt),
      durationHours: data.durationHours,
      maxParticipants: data.maxParticipants,
      createdBy: data.createdBy,
      roles: {
        create: data.roles.map(role => ({
          roleType: role.roleType,
          minRequired: role.minRequired,
          maxCapacity: role.maxCapacity,
          experienceRequired: role.experienceRequired,
        }))
      }
    },
    include: {
      creator: true,
      roles: true,
      signups: {
        include: {
          user: true
        }
      }
    }
  })
}

export async function getOperation(id: string) {
  return await prisma.operation.findUnique({
    where: { id },
    include: {
      creator: {
        select: {
          id: true,
          ingameName: true,
          regimentTag: true,
        }
      },
      roles: true,
      signups: {
        include: {
          user: {
            select: {
              id: true,
              ingameName: true,
              rank: true,
              regimentTag: true,
            }
          }
        },
        orderBy: {
          signupAt: 'asc'
        }
      },
      analytics: true
    }
  })
}

export async function getOperations(
  filters: {
    status?: OperationStatus
    createdBy?: string
    scheduledAfter?: Date
    scheduledBefore?: Date
    page?: number
    pageSize?: number
  } = {}
) {
  const {
    status,
    createdBy,
    scheduledAfter,
    scheduledBefore,
    page = 1,
    pageSize = 10
  } = filters

  const where: any = {}

  if (status) where.status = status
  if (createdBy) where.createdBy = createdBy
  if (scheduledAfter || scheduledBefore) {
    where.scheduledAt = {}
    if (scheduledAfter) where.scheduledAt.gte = scheduledAfter
    if (scheduledBefore) where.scheduledAt.lte = scheduledBefore
  }

  const [operations, total] = await Promise.all([
    prisma.operation.findMany({
      where,
      include: {
        creator: {
          select: {
            ingameName: true,
            regimentTag: true,
          }
        },
        _count: {
          select: {
            signups: true
          }
        }
      },
      orderBy: {
        scheduledAt: 'asc'
      },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.operation.count({ where })
  ])

  return {
    operations,
    total,
    page,
    pageSize,
    hasNext: page * pageSize < total,
    hasPrev: page > 1
  }
}

export async function updateOperationStatus(id: string, status: OperationStatus) {
  return await prisma.operation.update({
    where: { id },
    data: { status },
    include: {
      signups: {
        include: {
          user: true
        }
      }
    }
  })
}

// Signup Management

export async function createSignup(data: SignupForm & { userId: string }) {
  return await prisma.operationSignup.create({
    data: {
      operationId: data.operationId,
      userId: data.userId,
      primaryRole: data.primaryRole,
      secondaryRole: data.secondaryRole,
      experienceLevel: data.experienceLevel,
    },
    include: {
      user: {
        select: {
          ingameName: true,
          rank: true,
          regimentTag: true,
        }
      },
      operation: {
        select: {
          name: true,
          scheduledAt: true,
        }
      }
    }
  })
}

export async function getSignup(operationId: string, userId: string) {
  return await prisma.operationSignup.findUnique({
    where: {
      operationId_userId: {
        operationId,
        userId
      }
    },
    include: {
      user: true,
      operation: true
    }
  })
}

export async function getUserSignups(
  userId: string,
  filters: {
    status?: AssignmentStatus
    scheduledAfter?: Date
    page?: number
    pageSize?: number
  } = {}
) {
  const {
    status,
    scheduledAfter,
    page = 1,
    pageSize = 10
  } = filters

  const where: any = { userId }

  if (status) where.assignmentStatus = status
  if (scheduledAfter) {
    where.operation = {
      scheduledAt: {
        gte: scheduledAfter
      }
    }
  }

  const [signups, total] = await Promise.all([
    prisma.operationSignup.findMany({
      where,
      include: {
        operation: {
          select: {
            id: true,
            name: true,
            scheduledAt: true,
            status: true,
          }
        }
      },
      orderBy: {
        operation: {
          scheduledAt: 'asc'
        }
      },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.operationSignup.count({ where })
  ])

  return {
    signups,
    total,
    page,
    pageSize,
    hasNext: page * pageSize < total,
    hasPrev: page > 1
  }
}

export async function assignRole(
  operationId: string,
  userId: string,
  assignedRole: RoleType
) {
  return await prisma.operationSignup.update({
    where: {
      operationId_userId: {
        operationId,
        userId
      }
    },
    data: {
      assignedRole,
      assignmentStatus: 'ASSIGNED',
      assignedAt: new Date(),
    },
    include: {
      user: true,
      operation: true
    }
  })
}

export async function updateAssignmentStatus(
  operationId: string,
  userId: string,
  status: AssignmentStatus
) {
  return await prisma.operationSignup.update({
    where: {
      operationId_userId: {
        operationId,
        userId
      }
    },
    data: {
      assignmentStatus: status,
    }
  })
}

// Analytics

export async function getOperationStatistics(operationId: string) {
  const signups = await prisma.operationSignup.findMany({
    where: { operationId },
    include: {
      user: {
        select: {
          regimentTag: true
        }
      }
    }
  })

  const totalSignups = signups.length
  const assignedSignups = signups.filter(s => s.assignedRole !== null)
  const preferredAssignments = signups.filter(s => s.assignedRole === s.primaryRole)

  // Calculate role fill rates
  const roleFillRate: Record<string, number> = {}
  const roleSignups: Record<string, number> = {}

  signups.forEach(signup => {
    const role = signup.primaryRole
    roleSignups[role] = (roleSignups[role] || 0) + 1
    if (signup.assignedRole === role) {
      roleFillRate[role] = (roleFillRate[role] || 0) + 1
    }
  })

  // Calculate regiment participation
  const regimentParticipation: Record<string, number> = {}
  signups.forEach(signup => {
    const regiment = signup.user.regimentTag
    regimentParticipation[regiment] = (regimentParticipation[regiment] || 0) + 1
  })

  const assignmentEfficiency = totalSignups > 0
    ? (preferredAssignments.length / totalSignups) * 100
    : 0

  return {
    totalSignups,
    assignedCount: assignedSignups.length,
    assignmentEfficiency,
    roleFillRate,
    regimentParticipation,
    roleSignups
  }
}

export async function deleteOperation(id: string) {
  // This will cascade delete all related signups and roles
  return await prisma.operation.delete({
    where: { id }
  })
}