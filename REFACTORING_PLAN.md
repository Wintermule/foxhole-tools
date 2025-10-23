# Squad Management Tab Refactoring Plan

## Objective
Reduce SquadManagementTab.tsx from 2,854 lines to ~800-1,000 lines by using extracted components.

## Current Status
- ✅ All components extracted to `./squad-management/`
- ✅ Barrel export (`index.ts`) created
- ✅ Components are production-ready with full drag-drop support
- ⏳ Main file still uses inline implementations

## Components Available
1. **SquadActionBar** - Action buttons (Auto-Assign, New Squad, Undo, etc.)
2. **UnassignedPool** - Unassigned participants display (3 modes: empty, compact, full)
3. **SquadCard** - Individual squad card with slots
4. **CreateSquadModal** - Template selection modal
5. **CustomSquadBuilder** - Custom squad builder modal
6. **ParticipantSlot** - Slot component (has full drop logic)
7. **DraggableParticipant** - Draggable participant card
8. **types.ts** - All shared types

## Refactoring Steps

### Step 1: Update Imports (Lines 10-43)
**Replace:**
```typescript
import {
  SPACING,
  COLORS,
  SHADOWS,
  TYPOGRAPHY,
  COMPONENT_STYLES,
  TRANSITIONS,
  getSquadColor,
  type SquadColorKey,
} from '@/constants/styles'
```

**With:**
```typescript
import {
  SPACING,
  COLORS,
  SHADOWS,
  TYPOGRAPHY,
  COMPONENT_STYLES,
  TRANSITIONS,
  getSquadColor,
  type SquadColorKey,
} from '@/constants/styles'

// Extracted components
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
```

### Step 2: Remove Duplicate Types (Lines 45-141)
**DELETE these sections:**
- Lines 49-66: `export type FoxholeRank`
- Lines 68-88: `export interface Participant`
- Lines 90-97: `interface SquadSlot`
- Lines 99-108: `interface SquadTemplate`
- Lines 110-119: `interface Squad`
- Lines 121-122: `type SquadColor` and `type UserRole`
- Lines 133-141: `interface ToastMessage`

**KEEP:**
- Lines 124-131: `interface SquadManagementTabProps` (it's specific to this file)

### Step 3: Remove Duplicate Components (Lines 685-845)
**DELETE these sections:**
- Lines 685-820: `DraggableParticipant` component (now imported)
- Lines 822-845: `DroppableSquadZone` component (now imported)

**Note:** Keep `DroppableSlot` (lines 497-683) as it's used by the main file's drag logic

### Step 4: Replace Action Bar (Lines 1840-1941)
**Replace the entire action bar section with:**
```typescript
<SquadActionBar
  userRole={userRole}
  unassignedCount={unassignedParticipants.length}
  confirmedCount={participants.filter(p => p.status === 'confirmed').length}
  canUndo={canUndo}
  onAutoAssign={handleAutoAssign}
  onCreateSquad={handleCreateSquad}
  onManageTemplates={onManageTemplates}
  onUndo={handleUndo}
/>
```

**Reduces: ~100 lines → ~10 lines**

### Step 5: Replace Unassigned Pool (Lines 1954-2035)
**Replace the entire unassigned pool section with:**
```typescript
<DroppableSquadZone squadId="unassigned" isOver={overId === 'unassigned'}>
  <UnassignedPool
    participants={unassignedParticipants}
    hasManagementAccess={hasManagementAccess}
    isMobile={isMobile}
    onRoleChange={handleRoleChange}
    onTapAssign={(p) => {
      setSelectedParticipant(p)
      setBottomSheetOpen(true)
    }}
    availableRoles={availableRoles}
  />
</DroppableSquadZone>
```

**Reduces: ~80 lines → ~15 lines**

### Step 6: Replace Squad Cards (Lines 2044-2400+)
**Find the squad mapping section** (around line 2044):
```typescript
{squads.map((squad) => {
  const readiness = calculateSquadReadiness(squad.slots, participants)
  // ... massive inline JSX
})}
```

**Replace with:**
```typescript
{squads.map((squad) => {
  const readiness = calculateSquadReadiness(squad.slots, participants)
  const template = squadTemplates[squad.templateId]
  const isUserSquad = squad.id === userSquadId
  const hasSquadAccess = userRole === 'commander' ||
    (userRole === 'squad_leader' && isUserSquad)

  if (userRole === 'infantry' && !isUserSquad) return null

  return (
    <DroppableSquadZone
      key={squad.id}
      squadId={squad.id}
      isOver={overId === `squad-${squad.id}`}
    >
      <SquadCard
        squad={squad}
        participants={participants}
        readiness={readiness}
        template={template}
        hasSquadAccess={hasSquadAccess}
        activeParticipant={activeParticipant}
        editingSquadId={editingSquadId}
        editingName={editingName}
        onSquadNameEdit={handleSquadNameEdit}
        onSquadNameSave={handleSquadNameSave}
        onDeleteSquad={handleDeleteSquad}
        onRemoveFromSlot={(slotId) => {
          // Find squad and remove participant
          const updatedSquads = squads.map(s => ({
            ...s,
            slots: s.slots.map(slot =>
              slot.id === slotId ? { ...slot, participantId: null } : slot
            )
          }))
          setSquads(updatedSquads)
        }}
        onAddSlot={handleAddSlotToSquad}
        onExpandSquad={handleExpandSquad}
        onRemoveSlot={handleRemoveSlotFromSquad}
        onEditSlotRole={handleEditSlotRole}
        setEditingSquadId={setEditingSquadId}
        setEditingName={setEditingName}
      />
    </DroppableSquadZone>
  )
})}
```

**Reduces: ~400+ lines → ~50 lines**

### Step 7: Replace Template Modal (Lines ~2735-2900)
**Find the template selection modal** (AnimatePresence with showTemplateModal):
**Replace with:**
```typescript
<CreateSquadModal
  isOpen={showTemplateModal}
  templates={squadTemplates}
  onClose={() => setShowTemplateModal(false)}
  onSelectTemplate={handleTemplateSelect}
/>
```

**Reduces: ~165 lines → ~5 lines**

### Step 8: Replace Custom Builder (Lines ~2900-3050)
**Find the custom squad builder** (AnimatePresence with showCustomBuilder):
**Replace with:**
```typescript
<CustomSquadBuilder
  isOpen={showCustomBuilder}
  slots={customSlots}
  onClose={() => setShowCustomBuilder(false)}
  onCreate={handleCreateCustomSquad}
  onAddSlot={handleCustomSlotAdd}
  onRemoveSlot={handleCustomSlotRemove}
  onUpdateSlot={handleCustomSlotUpdate}
/>
```

**Reduces: ~150 lines → ~10 lines**

## Expected Results

| Section | Before (lines) | After (lines) | Savings |
|---------|---------------|--------------|---------|
| Imports & Types | 141 | 60 | -81 |
| Duplicate Components | 345 | 0 | -345 |
| Action Bar | 102 | 10 | -92 |
| Unassigned Pool | 82 | 15 | -67 |
| Squad Cards | 450 | 50 | -400 |
| Template Modal | 165 | 5 | -160 |
| Custom Builder | 150 | 10 | -140 |
| **TOTAL REDUCTION** | | | **~1,285 lines** |

**Final File Size: ~1,569 lines** (from 2,854)

## Key Handlers to Verify
After refactoring, ensure these handlers are properly connected:
- `handleAutoAssign` → SquadActionBar
- `handleCreateSquad` → SquadActionBar
- `handleRoleChange` → UnassignedPool
- `handleSquadNameEdit/Save` → SquadCard
- `handleDeleteSquad` → SquadCard
- `handleTemplateSelect` → CreateSquadModal
- `handleCreateCustomSquad` → CustomSquadBuilder

## Testing Checklist
- [ ] File compiles without TypeScript errors
- [ ] Drag-drop still works
- [ ] Auto-assign preview works
- [ ] Squad creation works
- [ ] Custom squad builder works
- [ ] Mobile tap-to-assign works
- [ ] Undo/redo works
- [ ] All buttons clickable and functional

## Notes
- The extracted SquadCard component uses ParticipantSlot, which HAS the full drop logic (useDroppable, useSortable)
- DroppableSquadZone is kept in main file for now (can be extracted later if needed)
- All design system integration is preserved
- No functionality is lost, only code is reorganized
