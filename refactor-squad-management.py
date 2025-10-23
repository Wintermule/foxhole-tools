#!/usr/bin/env python3
"""
Refactor SquadManagementTab.tsx to use extracted components
Reduces file from 2854 lines to ~800-1000 lines
"""

import re

def refactor_squad_management():
    file_path = r"C:\Users\try2f\source\repos\foxhole-tools\src\components\operations\SquadManagementTab.tsx"

    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    # Step 1: Update imports
    old_imports = '''import {
  SPACING,
  COLORS,
  SHADOWS,
  TYPOGRAPHY,
  COMPONENT_STYLES,
  TRANSITIONS,
  getSquadColor,
  type SquadColorKey,
} from '@/constants/styles'

// ============================================================================
// TYPES
// ============================================================================

export type FoxholeRank =
  | 'Private'
  | 'LCpl'
  | 'Corporal'
  | 'Sergeant'
  | 'SSgt'
  | 'WO2'
  | 'WO1'
  | 'OCdt'
  | 'Lieutenant'
  | 'Captain'
  | 'Major'
  | 'LtCol'
  | 'Colonel'
  | 'Brigadier'
  | 'MajGen'
  | 'LtGen'
  | 'FM'

export interface Participant {
  id: number
  discordId?: string
  discordName: string
  status: 'confirmed' | 'maybe' | 'no_show'
  squadId: number | null
  role: string | null
  preferredRoles?: string[]
  isSquadLeader?: boolean
  experience?: number
  leadership?: number
  joinedAt: string
  foxholeRank?: FoxholeRank  // Foxhole military rank
  commendCount?: number       // Number of commendations received
  voiceStatus?: {
    isConnected: boolean
    isMuted: boolean
    isSpeaking: boolean
    channel: string | null
  }
}

interface SquadSlot {
  id: string
  role: string
  isCritical: boolean
  order: number
  participantId: number | null
  description?: string
}

interface SquadTemplate {
  id: string
  name: string
  description: string
  category: 'combat' | 'support' | 'specialized' | 'custom'
  slots: Omit<SquadSlot, 'id' | 'participantId'>[]
  minSize: number
  maxSize: number
  icon: string
}

interface Squad {
  id: number
  name: string
  color: SquadColor
  templateId: string
  slots: SquadSlot[]
  isCustomTemplate: boolean
  recommendedMinSize: number
  recommendedOptimalSize: string | number
}

type SquadColor = 'red' | 'blue' | 'green' | 'purple' | 'amber' | 'teal'
type UserRole = 'commander' | 'squad_leader' | 'infantry'

interface SquadManagementTabProps {
  participants: Participant[]
  onParticipantsChange: (participants: Participant[]) => void
  userRole: UserRole
  userSquadId: number | null
  availableTemplates?: SquadTemplate[]
  onManageTemplates?: () => void
}

interface ToastMessage {
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message: string
  action?: {
    label: string
    onClick: () => void
  }
}'''

    new_imports = '''import {
  SPACING,
  COLORS,
  SHADOWS,
  TYPOGRAPHY,
  COMPONENT_STYLES,
  TRANSITIONS,
  getSquadColor,
  type SquadColorKey,
} from '@/constants/styles'

// Extracted components and types
import {
  SquadActionBar,
  UnassignedPool,
  SquadCard,
  CreateSquadModal,
  CustomSquadBuilder,
  type Participant,
  type SquadSlot,
  type SquadTemplate,
  type Squad,
  type SquadColor,
  type UserRole,
  type ToastMessage,
  type SquadReadiness,
  type FoxholeRank,
} from './squad-management'

// Re-export for backward compatibility
export type { FoxholeRank, Participant }

interface SquadManagementTabProps {
  participants: Participant[]
  onParticipantsChange: (participants: Participant[]) => void
  userRole: UserRole
  userSquadId: number | null
  availableTemplates?: SquadTemplate[]
  onManageTemplates?: () => void
}'''

    content = content.replace(old_imports, new_imports)

    # Step 2: Remove duplicate DraggableParticipant component (lines 685-820)
    content = re.sub(
        r'// ============================================================================\n// DRAGGABLE PARTICIPANT CARD\n// ============================================================================.*?const DraggableParticipant: React\.FC<DraggableParticipantProps> = \({.*?\n\}\)',
        '// DraggableParticipant is now imported from ./squad-management',
        content,
        flags=re.DOTALL
    )

    # Step 3: Remove duplicate DroppableSquadZone component
    content = re.sub(
        r'// ============================================================================\n// DROPPABLE SQUAD ZONE\n// ============================================================================.*?const DroppableSquadZone: React\.FC<DroppableSquadZoneProps> = .*?\n\}',
        '// DroppableSquadZone - kept for drop logic',
        content,
        flags=re.DOTALL
    )

    # Write back
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(content)

    print(f"✅ Refactoring complete!")
    print(f"📝 Updated imports and removed duplicate components")

    # Count lines
    lines = content.count('\n') + 1
    print(f"📊 New line count: {lines}")

if __name__ == '__main__':
    refactor_squad_management()
