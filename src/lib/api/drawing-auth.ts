import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export type DrawingAction = 'create' | 'update' | 'delete' | 'view'

export interface DrawingPermissionResult {
  allowed: boolean
  reason?: string
  userRole?: string
}

export async function validateDrawingPermission(
  userId: string,
  operationId: string,
  action: DrawingAction,
  drawingId?: string
): Promise<DrawingPermissionResult> {
  try {
    // Handle demo operations - bypass database validation
    if (userId === 'demo-user' || operationId.includes('demo')) {
      return {
        allowed: true,
        userRole: 'COMMANDER'
      }
    }

    const participant = await prisma.operationSignup.findFirst({
      where: {
        operationId,
        userId
      },
      include: {
        user: true
      }
    })

    if (!participant) {
      return {
        allowed: false,
        reason: 'User is not a participant in this operation'
      }
    }

    const role = participant.assignedRole || participant.primaryRole

    if (action === 'view') {
      return {
        allowed: true,
        userRole: role.toString()
      }
    }

    const allowedRoles = ['ARTILLERY', 'TANKING']
    const isLeader = allowedRoles.includes(role.toString())

    if (!isLeader) {
      return {
        allowed: false,
        reason: 'Only commanders and squad leaders can draw on the tactical map',
        userRole: role.toString()
      }
    }

    if (action === 'delete' || action === 'update') {
      if (!drawingId) {
        return {
          allowed: false,
          reason: 'Drawing ID required for update/delete actions'
        }
      }

      const drawing = await prisma.tacticalDrawing.findUnique({
        where: { id: drawingId }
      })

      if (!drawing) {
        return {
          allowed: false,
          reason: 'Drawing not found'
        }
      }

      const isCreator = drawing.createdBy === userId
      const isCommander = role.toString() === 'ARTILLERY'

      if (!isCreator && !isCommander) {
        return {
          allowed: false,
          reason: 'Only the creator or operation commander can modify this drawing',
          userRole: role.toString()
        }
      }
    }

    return {
      allowed: true,
      userRole: role.toString()
    }
  } catch (error) {
    console.error('Permission validation error:', error)
    return {
      allowed: false,
      reason: 'Internal server error during permission check'
    }
  }
}

export async function getUserOperationRole(
  userId: string,
  operationId: string
): Promise<string | null> {
  try {
    // Handle demo operations - bypass database validation
    if (userId === 'demo-user' || operationId.includes('demo')) {
      return 'COMMANDER'
    }

    const participant = await prisma.operationSignup.findFirst({
      where: {
        operationId,
        userId
      }
    })

    if (!participant) return null

    return (participant.assignedRole || participant.primaryRole).toString()
  } catch (error) {
    console.error('Error getting user role:', error)
    return null
  }
}
