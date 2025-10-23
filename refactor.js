/**
 * Refactor SquadManagementTab.tsx to use extracted components
 * Run with: node refactor.js
 */

const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src/components/operations/SquadManagementTab.tsx');

// Read file
let content = fs.readFileSync(filePath, 'utf-8');
const originalLines = content.split('\n').length;

console.log(`📝 Original file: ${originalLines} lines\n`);

// Step 1: Update imports and remove duplicate types
const oldImportsSection = content.substring(
  content.indexOf("import {"),
  content.indexOf("interface SquadManagementTabProps")
);

const newImportsSection = `import {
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
  DraggableParticipant,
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

`;

content = content.replace(oldImportsSection, newImportsSection);
console.log('✅ Step 1: Updated imports and removed duplicate types');

// Step 2: Remove DraggableParticipant inline definition
const draggableStart = content.indexOf('// DRAGGABLE PARTICIPANT CARD');
const draggableEnd = content.indexOf('// DROPPABLE SQUAD ZONE');
if (draggableStart !== -1 && draggableEnd !== -1) {
  content = content.substring(0, draggableStart) + content.substring(draggableEnd);
  console.log('✅ Step 2: Removed inline DraggableParticipant component');
}

// Step 3: Remove DroppableSquadZone inline definition
const droppableStart = content.indexOf('// DROPPABLE SQUAD ZONE');
const droppableEnd = content.indexOf('// MAIN COMPONENT');
if (droppableStart !== -1 && droppableEnd !== -1) {
  const replacement = `// DroppableSquadZone is now imported from ./squad-management\n\n// ============================================================================\n`;
  content = content.substring(0, droppableStart) + replacement + content.substring(droppableEnd);
  console.log('✅ Step 3: Removed inline DroppableSquadZone component');
}

// Write back
fs.writeFileSync(filePath, content, 'utf-8');

const newLines = content.split('\n').length;
const saved = originalLines - newLines;

console.log(`\n📊 Refactoring Results:`);
console.log(`   Original: ${originalLines} lines`);
console.log(`   New:      ${newLines} lines`);
console.log(`   Saved:    ${saved} lines\n`);

console.log('✅ Phase 1 Complete! Next steps (manual):');
console.log('   1. Replace action bar section with <SquadActionBar />');
console.log('   2. Replace unassigned pool with <UnassignedPool />');
console.log('   3. Replace squad cards with <SquadCard />');
console.log('   4. Replace modals with <CreateSquadModal /> and <CustomSquadBuilder />');
console.log('\nSee REFACTORING_PLAN.md for detailed instructions.');
