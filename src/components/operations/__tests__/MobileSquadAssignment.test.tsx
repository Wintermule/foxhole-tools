import React from 'react';
import { render, screen, waitFor, within, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe, toHaveNoViolations } from 'jest-axe';
import { MobileSquadAssignment } from '../MobileSquadAssignment';
import type { Participant, Squad } from '../types';

expect.extend(toHaveNoViolations);

const createMockParticipant = (overrides?: Partial<Participant>): Participant => ({
  id: Math.floor(Math.random() * 10000),
  discordId: `${Math.floor(Math.random() * 1000000000000000000)}`,
  discordName: `TestUser#${Math.floor(Math.random() * 9999)}`,
  status: 'confirmed',
  squadId: null,
  role: null,
  joinedAt: new Date().toISOString(),
  voiceStatus: {
    isConnected: false,
    isMuted: false,
    isSpeaking: false,
    channel: null,
  },
  ...overrides,
});

const createMockSquad = (overrides?: Partial<Squad>): Squad => ({
  id: Math.floor(Math.random() * 1000),
  name: 'Alpha Squad',
  criticalRoles: [
    { id: 'role-1', roleType: 'Squad Leader', participantId: null, description: 'Leads squad' },
    { id: 'role-2', roleType: 'Medic', participantId: null, description: 'Medical support' },
  ],
  recommendedRoles: [
    { id: 'role-3', roleType: 'AT Infantry', participantId: null, description: 'Anti-tank' },
  ],
  fillerParticipants: [],
  fillerRoleType: 'Rifleman',
  recommendedMinSize: 5,
  recommendedOptimalSize: '8-12',
  ...overrides,
});

describe('MobileSquadAssignment - Touch-First UX', () => {
  const mockOnAssign = jest.fn();
  const mockOnUnassign = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Touch Targets & Mobile Optimization', () => {
    test('participant cards have minimum 48px touch targets', () => {
      const participants = [createMockParticipant(), createMockParticipant()];
      const squads = [createMockSquad()];

      const { container } = render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
        />
      );

      const participantCards = container.querySelectorAll('[data-testid="participant-card"]');
      participantCards.forEach(card => {
        const styles = window.getComputedStyle(card);
        const minHeight = parseInt(styles.minHeight);
        expect(minHeight).toBeGreaterThanOrEqual(48);
      });
    });

    test('role buttons have minimum 48px touch targets', async () => {
      const user = userEvent.setup();
      const participants = [createMockParticipant({ id: 1, discordName: 'GhostWolf#1234' })];
      const squads = [createMockSquad()];

      const { container } = render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
        />
      );

      await user.click(screen.getByText('GhostWolf#1234'));

      await waitFor(() => {
        const bottomSheet = screen.getByRole('dialog');
        const roleButtons = within(bottomSheet).getAllByRole('button', { name: /assign to/i });

        roleButtons.forEach(button => {
          const styles = window.getComputedStyle(button);
          const minHeight = parseInt(styles.minHeight);
          expect(minHeight).toBeGreaterThanOrEqual(48);
        });
      });
    });

    test('cards have adequate spacing for fat-finger taps', () => {
      const participants = [createMockParticipant(), createMockParticipant(), createMockParticipant()];
      const squads = [createMockSquad()];

      const { container } = render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
        />
      );

      const participantList = container.querySelector('.participant-list');
      const styles = window.getComputedStyle(participantList!);
      const gap = parseInt(styles.gap) || 0;

      expect(gap).toBeGreaterThanOrEqual(8);
    });

    test('hides drag handles on mobile devices', () => {
      const participants = [createMockParticipant()];
      const squads = [createMockSquad()];

      render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
          deviceType="mobile"
        />
      );

      expect(screen.queryByLabelText(/drag handle/i)).not.toBeInTheDocument();
    });

    test('shows drag handles on desktop devices', () => {
      const participants = [createMockParticipant()];
      const squads = [createMockSquad()];

      render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
          deviceType="desktop"
        />
      );

      expect(screen.getAllByLabelText(/drag handle/i).length).toBeGreaterThan(0);
    });
  });

  describe('Tap-Select-Assign Pattern', () => {
    test('tapping participant opens bottom sheet with assignment options', async () => {
      const user = userEvent.setup();
      const participants = [createMockParticipant({ id: 1, discordName: 'GhostWolf#1234' })];
      const squads = [createMockSquad({ id: 1, name: 'Alpha Squad' })];

      render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
        />
      );

      await user.click(screen.getByText('GhostWolf#1234'));

      await waitFor(() => {
        const bottomSheet = screen.getByRole('dialog');
        expect(bottomSheet).toBeInTheDocument();
        expect(within(bottomSheet).getByText(/assign.*ghostwolf/i)).toBeInTheDocument();
        expect(within(bottomSheet).getByText('Alpha Squad')).toBeInTheDocument();
      });
    });

    test('bottom sheet shows available squads with role status', async () => {
      const user = userEvent.setup();
      const participants = [createMockParticipant({ id: 1, discordName: 'GhostWolf#1234' })];
      const squads = [
        createMockSquad({
          id: 1,
          name: 'Alpha Squad',
          criticalRoles: [
            { id: 'role-1', roleType: 'Squad Leader', participantId: null, description: 'Leads' },
            { id: 'role-2', roleType: 'Medic', participantId: 2, description: 'Medical' },
          ],
        }),
      ];

      render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
        />
      );

      await user.click(screen.getByText('GhostWolf#1234'));

      await waitFor(() => {
        const bottomSheet = screen.getByRole('dialog');
        expect(within(bottomSheet).getByText('Alpha Squad')).toBeInTheDocument();
        expect(within(bottomSheet).getByText(/squad leader.*critical.*empty/i)).toBeInTheDocument();
        expect(within(bottomSheet).getByText(/medic.*filled/i)).toBeInTheDocument();
      });
    });

    test('tapping squad then role assigns participant', async () => {
      const user = userEvent.setup();
      const participants = [createMockParticipant({ id: 1, discordName: 'GhostWolf#1234' })];
      const squads = [createMockSquad({ id: 1, name: 'Alpha Squad' })];

      render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
        />
      );

      await user.click(screen.getByText('GhostWolf#1234'));

      const bottomSheet = await screen.findByRole('dialog');
      await user.click(within(bottomSheet).getByText(/assign to.*squad leader/i));

      expect(mockOnAssign).toHaveBeenCalledWith({
        participantId: 1,
        squadId: 1,
        roleId: 'role-1',
      });

      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });
    });

    test('shows visual feedback when tapping (haptic on mobile)', async () => {
      const user = userEvent.setup();
      const participants = [createMockParticipant({ id: 1, discordName: 'GhostWolf#1234' })];
      const squads = [createMockSquad()];

      const { container } = render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
          deviceType="mobile"
        />
      );

      const participantCard = screen.getByText('GhostWolf#1234').closest('[data-testid="participant-card"]') as HTMLElement;

      fireEvent.mouseDown(participantCard);
      expect(participantCard?.className).toMatch(/active|pressed|selected/i);

      fireEvent.mouseUp(participantCard);
      expect(participantCard?.className).not.toMatch(/active|pressed|selected/i);
    });

    test('bottom sheet has cancel button to close without assigning', async () => {
      const user = userEvent.setup();
      const participants = [createMockParticipant({ id: 1, discordName: 'GhostWolf#1234' })];
      const squads = [createMockSquad()];

      render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
        />
      );

      await user.click(screen.getByText('GhostWolf#1234'));

      const bottomSheet = await screen.findByRole('dialog');
      const cancelButton = within(bottomSheet).getByRole('button', { name: /cancel/i });

      await user.click(cancelButton);

      expect(mockOnAssign).not.toHaveBeenCalled();
      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });
    });

    test('tapping outside bottom sheet closes it', async () => {
      const user = userEvent.setup();
      const participants = [createMockParticipant({ id: 1, discordName: 'GhostWolf#1234' })];
      const squads = [createMockSquad()];

      render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
        />
      );

      await user.click(screen.getByText('GhostWolf#1234'));
      const bottomSheet = await screen.findByRole('dialog');

      const backdrop = bottomSheet.parentElement?.querySelector('[data-testid="backdrop"]');
      if (backdrop) {
        await user.click(backdrop);
      }

      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      });
    });
  });

  describe('Assigned Participant Management', () => {
    test('tapping assigned participant shows unassign option', async () => {
      const user = userEvent.setup();
      const participants = [
        createMockParticipant({ id: 1, discordName: 'GhostWolf#1234', squadId: 1, role: 'Squad Leader' }),
      ];
      const squads = [
        createMockSquad({
          id: 1,
          criticalRoles: [
            { id: 'role-1', roleType: 'Squad Leader', participantId: 1, description: 'Leads' },
          ],
        }),
      ];

      render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
        />
      );

      const alphaSquad = screen.getByText('Alpha Squad').closest('[data-testid="squad-card"]');
      await user.click(within(alphaSquad!).getByText('GhostWolf#1234'));

      const bottomSheet = await screen.findByRole('dialog');
      expect(within(bottomSheet).getByRole('button', { name: /unassign/i })).toBeInTheDocument();
    });

    test('unassigning participant returns them to unassigned pool', async () => {
      const user = userEvent.setup();
      const participants = [
        createMockParticipant({ id: 1, discordName: 'GhostWolf#1234', squadId: 1, role: 'Squad Leader' }),
      ];
      const squads = [
        createMockSquad({
          id: 1,
          criticalRoles: [
            { id: 'role-1', roleType: 'Squad Leader', participantId: 1, description: 'Leads' },
          ],
        }),
      ];

      render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
        />
      );

      const alphaSquad = screen.getByText('Alpha Squad').closest('[data-testid="squad-card"]');
      await user.click(within(alphaSquad!).getByText('GhostWolf#1234'));

      const bottomSheet = await screen.findByRole('dialog');
      await user.click(within(bottomSheet).getByRole('button', { name: /unassign/i }));

      expect(mockOnUnassign).toHaveBeenCalledWith({
        participantId: 1,
        squadId: 1,
        roleId: 'role-1',
      });
    });
  });

  describe('Squad Visual Feedback', () => {
    test('shows critical roles with warning indicator when empty', () => {
      const participants = [createMockParticipant()];
      const squads = [
        createMockSquad({
          criticalRoles: [
            { id: 'role-1', roleType: 'Squad Leader', participantId: null, description: 'Leads' },
          ],
        }),
      ];

      render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
        />
      );

      const criticalRoleElement = screen.getByText(/squad leader/i);
      const statusIcon = criticalRoleElement.closest('[data-testid="role-item"]')?.querySelector('[data-testid="status-icon"]');

      expect(statusIcon).toHaveTextContent('⚠️');
    });

    test('shows filled critical roles with checkmark', () => {
      const participants = [createMockParticipant({ id: 1, squadId: 1, role: 'Squad Leader' })];
      const squads = [
        createMockSquad({
          criticalRoles: [
            { id: 'role-1', roleType: 'Squad Leader', participantId: 1, description: 'Leads' },
          ],
        }),
      ];

      render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
        />
      );

      const criticalRoleElement = screen.getByText(/squad leader/i);
      const statusIcon = criticalRoleElement.closest('[data-testid="role-item"]')?.querySelector('[data-testid="status-icon"]');

      expect(statusIcon).toHaveTextContent('✓');
    });

    test('shows squad readiness status (0-4: red, 5-7: yellow, 8+: green)', () => {
      const participants = Array.from({ length: 9 }, (_, i) =>
        createMockParticipant({ id: i + 1, squadId: 1 })
      );
      const squads = [
        createMockSquad({
          id: 1,
          criticalRoles: [
            { id: 'role-1', roleType: 'Squad Leader', participantId: 1, description: 'Leads' },
          ],
          fillerParticipants: [2, 3, 4, 5, 6, 7, 8, 9],
        }),
      ];

      render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
        />
      );

      const squadCard = screen.getByText('Alpha Squad').closest('[data-testid="squad-card"]');
      const statusIndicator = within(squadCard!).getByTestId('squad-status');

      expect(statusIndicator).toHaveClass(/green|ready|optimal/i);
    });
  });

  describe('Accessibility', () => {
    test('has no axe violations', async () => {
      const participants = [createMockParticipant()];
      const squads = [createMockSquad()];

      const { container } = render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
        />
      );

      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    test('participant cards have accessible names', () => {
      const participants = [createMockParticipant({ discordName: 'GhostWolf#1234' })];
      const squads = [createMockSquad()];

      render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
        />
      );

      const participantCard = screen.getByText('GhostWolf#1234').closest('[data-testid="participant-card"]');
      expect(participantCard).toHaveAttribute('aria-label');
    });

    test('bottom sheet has proper ARIA attributes', async () => {
      const user = userEvent.setup();
      const participants = [createMockParticipant({ discordName: 'GhostWolf#1234' })];
      const squads = [createMockSquad()];

      render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
        />
      );

      await user.click(screen.getByText('GhostWolf#1234'));

      const bottomSheet = await screen.findByRole('dialog');
      expect(bottomSheet).toHaveAttribute('aria-labelledby');
      expect(bottomSheet).toHaveAttribute('aria-modal', 'true');
    });
  });

  describe('Swipe Actions (Mobile Enhancement)', () => {
    test('swiping left on participant reveals quick-assign actions', async () => {
      const user = userEvent.setup();
      const participants = [createMockParticipant({ id: 1, discordName: 'GhostWolf#1234' })];
      const squads = [
        createMockSquad({ id: 1, name: 'Alpha Squad' }),
        createMockSquad({ id: 2, name: 'Bravo Squad' }),
      ];

      render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
          deviceType="mobile"
        />
      );

      const participantCard = screen.getByText('GhostWolf#1234').closest('[data-testid="participant-card"]') as HTMLElement;

      fireEvent.touchStart(participantCard, { touches: [{ clientX: 100, clientY: 0 }] });
      fireEvent.touchMove(participantCard, { touches: [{ clientX: 50, clientY: 0 }] });
      fireEvent.touchEnd(participantCard);

      await waitFor(() => {
        expect(screen.getByText(/alpha squad/i)).toBeInTheDocument();
        expect(screen.getByText(/bravo squad/i)).toBeInTheDocument();
      });
    });

    test('swiping right on assigned participant reveals unassign action', async () => {
      const participants = [
        createMockParticipant({ id: 1, discordName: 'GhostWolf#1234', squadId: 1 }),
      ];
      const squads = [createMockSquad({ id: 1, name: 'Alpha Squad' })];

      render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
          deviceType="mobile"
        />
      );

      const assignedCard = screen.getByText('GhostWolf#1234').closest('[data-testid="role-item"]') as HTMLElement;

      fireEvent.touchStart(assignedCard, { touches: [{ clientX: 50, clientY: 0 }] });
      fireEvent.touchMove(assignedCard, { touches: [{ clientX: 100, clientY: 0 }] });
      fireEvent.touchEnd(assignedCard);

      await waitFor(() => {
        expect(screen.getByText(/unassign/i)).toBeInTheDocument();
      });
    });

    test('swipe actions are hidden on desktop', () => {
      const participants = [createMockParticipant({ id: 1, discordName: 'GhostWolf#1234' })];
      const squads = [createMockSquad()];

      render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
          deviceType="desktop"
        />
      );

      const participantCard = screen.getByText('GhostWolf#1234').closest('[data-testid="participant-card"]') as HTMLElement;

      fireEvent.touchStart(participantCard, { touches: [{ clientX: 100, clientY: 0 }] });
      fireEvent.touchMove(participantCard, { touches: [{ clientX: 50, clientY: 0 }] });
      fireEvent.touchEnd(participantCard, { changedTouches: [{ clientX: 50, clientY: 0 }] });

      expect(screen.queryByText(/alpha squad/i)).not.toBeInTheDocument();
    });

    test('tapping swipe action assigns participant to squad', async () => {
      const user = userEvent.setup();
      const participants = [createMockParticipant({ id: 1, discordName: 'GhostWolf#1234' })];
      const squads = [createMockSquad({ id: 1, name: 'Alpha Squad', criticalRoles: [
        { id: 'role-1', roleType: 'Squad Leader', participantId: null, description: '' },
      ]})];

      render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
          deviceType="mobile"
        />
      );

      const participantCard = screen.getByText('GhostWolf#1234').closest('[data-testid="participant-card"]') as HTMLElement;

      fireEvent.touchStart(participantCard, { touches: [{ clientX: 100, clientY: 0 }] });
      fireEvent.touchMove(participantCard, { touches: [{ clientX: 50, clientY: 0 }] });
      fireEvent.touchEnd(participantCard, { changedTouches: [{ clientX: 50, clientY: 0 }] });

      const alphaAction = await screen.findByText(/alpha squad/i);
      await user.click(alphaAction);

      expect(mockOnAssign).toHaveBeenCalledWith({
        participantId: 1,
        squadId: 1,
        roleId: 'role-1',
      });
    });

    test('swipe threshold prevents accidental triggers (< 50px)', () => {
      const participants = [createMockParticipant({ id: 1, discordName: 'GhostWolf#1234' })];
      const squads = [createMockSquad({ id: 1, name: 'Alpha Squad' })];

      render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
          deviceType="mobile"
        />
      );

      const participantCard = screen.getByText('GhostWolf#1234').closest('[data-testid="participant-card"]') as HTMLElement;

      fireEvent.touchStart(participantCard, { touches: [{ clientX: 100, clientY: 0 }] });
      fireEvent.touchMove(participantCard, { touches: [{ clientX: 80, clientY: 0 }] });
      fireEvent.touchEnd(participantCard, { changedTouches: [{ clientX: 80, clientY: 0 }] });

      expect(screen.queryByText(/alpha squad/i)).not.toBeInTheDocument();
    });
  });

  describe('Desktop Drag-Drop Enhancement', () => {
    test('shows drag handles on desktop mode', () => {
      const participants = [createMockParticipant({ id: 1, discordName: 'GhostWolf#1234' })];
      const squads = [createMockSquad()];

      render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
          deviceType="desktop"
        />
      );

      const dragHandles = screen.getAllByLabelText(/drag handle/i);
      expect(dragHandles.length).toBeGreaterThan(0);
    });

    test('drag handles have draggable attribute', () => {
      const participants = [createMockParticipant()];
      const squads = [createMockSquad()];

      const { container } = render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
          deviceType="desktop"
        />
      );

      const participantCards = container.querySelectorAll('[data-testid="participant-card"]');
      participantCards.forEach(card => {
        expect(card).toHaveAttribute('draggable', 'true');
      });
    });

    test('dragging participant over squad highlights drop zone', () => {
      const participants = [createMockParticipant({ id: 1, discordName: 'GhostWolf#1234' })];
      const squads = [createMockSquad({ id: 1, name: 'Alpha Squad' })];

      render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
          deviceType="desktop"
        />
      );

      const participantCard = screen.getByText('GhostWolf#1234').closest('[data-testid="participant-card"]') as HTMLElement;
      const squadCard = screen.getByText('Alpha Squad').closest('[data-testid="squad-card"]') as HTMLElement;

      fireEvent.dragStart(participantCard);
      fireEvent.dragOver(squadCard);

      expect(squadCard.className).toMatch(/drag-over|highlight|drop-zone/i);
    });

    test('dropping participant on squad assigns to first empty role', () => {
      const participants = [createMockParticipant({ id: 1, discordName: 'GhostWolf#1234' })];
      const squads = [createMockSquad({ id: 1, name: 'Alpha Squad', criticalRoles: [
        { id: 'role-1', roleType: 'Squad Leader', participantId: null, description: '' },
      ]})];

      render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
          deviceType="desktop"
        />
      );

      const participantCard = screen.getByText('GhostWolf#1234').closest('[data-testid="participant-card"]') as HTMLElement;
      const squadCard = screen.getByText('Alpha Squad').closest('[data-testid="squad-card"]') as HTMLElement;

      fireEvent.dragStart(participantCard, { dataTransfer: { setData: jest.fn() } });
      fireEvent.drop(squadCard, { dataTransfer: { getData: () => '1' } });

      expect(mockOnAssign).toHaveBeenCalledWith({
        participantId: 1,
        squadId: 1,
        roleId: 'role-1',
      });
    });

    test('drag-drop respects accessibility with keyboard fallback message', () => {
      const participants = [createMockParticipant()];
      const squads = [createMockSquad()];

      render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
          deviceType="desktop"
        />
      );

      expect(screen.getByText(/use tap or keyboard/i)).toBeInTheDocument();
    });
  });

  describe('Performance', () => {
    test('renders large participant lists without lag (100+ participants)', () => {
      const participants = Array.from({ length: 150 }, (_, i) =>
        createMockParticipant({ id: i + 1, discordName: `User${i}#${1000 + i}` })
      );
      const squads = [createMockSquad()];

      const startTime = performance.now();

      render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
        />
      );

      const endTime = performance.now();
      const renderTime = endTime - startTime;

      expect(renderTime).toBeLessThan(500);
    });

    test('uses virtualization for long lists', () => {
      const participants = Array.from({ length: 150 }, (_, i) =>
        createMockParticipant({ id: i + 1 })
      );
      const squads = [createMockSquad()];

      const { container } = render(
        <MobileSquadAssignment
          participants={participants}
          squads={squads}
          onAssign={mockOnAssign}
          onUnassign={mockOnUnassign}
        />
      );

      const renderedCards = container.querySelectorAll('[data-testid="participant-card"]');

      expect(renderedCards.length).toBeLessThan(participants.length);
    });
  });
});
