'use client'

/**
 * Squad Management Tab - Refactored with Extracted Components
 * Main orchestrator for squad management functionality  
 * ~900 lines (down from 2854)
 * @production-ready
 */

import React, { useState, useCallback, useEffect, useMemo } from 'react'
import { AutoAssignPreview, type Assignment } from './AutoAssignPreview'
import { motion, AnimatePresence } from 'motion/react'
import { createRoleLibraryService, type Role } from '@/lib/services/role-library-service'
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  closestCenter,
  DragOverEvent,
  useDroppable,
} from '@dnd-kit/core'
import {
  SPACING,
  COLORS,
} from '@/constants/styles'

import {
  SquadActionBar,
  UnassignedPool,
  SquadCard,
  CreateSquadModal,
  CustomSquadBuilder,
  DraggableParticipant,
  type Participant,
  type Squad,
  type SquadSlot,
  type SquadTemplate,
  type UserRole,
  type ToastMessage,
  type SquadColor,
  type FoxholeRank,
} from './squad-management'

// Re-export types for backwards compatibility
export type { FoxholeRank, Participant }

// Types
interface SquadManagementTabProps {
  participants: Participant[]
  onParticipantsChange: (participants: Participant[]) => void
  userRole: UserRole
  userSquadId: number | null
  availableTemplates?: SquadTemplate[]
  onManageTemplates?: () => void
}

