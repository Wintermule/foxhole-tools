import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import SquadManagementTab from '../SquadManagementTab'
import type { Participant } from '../SquadManagementTab'

describe('SquadManagementTab - Unlimited Filler Roles (TDD RED Phase)', () => {
  const createParticipants = (count: number): Participant[] => {
    return Array.from({ length: count }, (_, i) => ({
      id: i + 1,
      discordName: `Participant${i + 1}#${1000 + i}`,
      status: 'confirmed' as const,
      squadId: null,
      role: null,
      joinedAt: '2025-01-01T00:00:00Z',
    }))
  }

  const mockOnParticipantsChange = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1024,
    })
  })

  describe('Unlimited Filler Architecture', () => {
    test('squads support unlimited filler participants beyond role slots', async () => {
      const participants = createParticipants(20)

      const { container } = render(
        <SquadManagementTab
          participants={participants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      const firstParticipant = container.querySelector('[data-testid="participant-card"]') as HTMLElement
      expect(firstParticipant).toBeTruthy()

      fireEvent.dragStart(firstParticipant)

      const squadCard = screen.getByText(/Alpha Squad/i).closest('[data-testid="squad-card"]')
      expect(squadCard).toBeTruthy()

      const slots = squadCard?.querySelectorAll('.role-item')
      expect(slots?.length).toBeGreaterThan(0)

      const roleSlotCount = slots?.length || 0

      for (let i = 0; i < roleSlotCount + 3; i++) {
        const participantCard = container.querySelectorAll('[data-testid="participant-card"]')[i]
        if (participantCard) {
          fireEvent.dragStart(participantCard)
          fireEvent.dragOver(squadCard!)
          fireEvent.drop(squadCard!)
        }
      }

      await waitFor(() => {
        const fillerSection = squadCard?.querySelector('[data-testid="filler-section"]')
        expect(fillerSection).toBeInTheDocument()

        const fillerCount = fillerSection?.querySelectorAll('[data-testid="filler-participant"]').length
        expect(fillerCount).toBeGreaterThanOrEqual(1)
      })
    })

    test('add filler button appears in bottom sheet when all role slots filled', async () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      })

      const participants = createParticipants(15)

      const participantsWithAssignments = participants.map((p, i) => ({
        ...p,
        squadId: i < 8 ? 1 : null,
        role: i < 8 ? 'Rifleman' : null,
      }))

      const { container } = render(
        <SquadManagementTab
          participants={participantsWithAssignments}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      const unassignedCards = container.querySelectorAll('.group.relative.rounded-lg')
      const participant9Card = Array.from(unassignedCards).find(card =>
        card.textContent?.includes('Participant9')
      ) as HTMLElement

      expect(participant9Card).toBeTruthy()
      fireEvent.click(participant9Card)

      await waitFor(() => {
        const dialog = screen.getByRole('dialog')
        expect(dialog).toBeInTheDocument()

        const addFillerButton = screen.getByText(/Add as Filler/i)
        expect(addFillerButton).toBeInTheDocument()
      })
    })

    test('filler participants displayed separately from role slots', async () => {
      const participants = createParticipants(15)

      render(
        <SquadManagementTab
          participants={participants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      const { container } = render(
        <SquadManagementTab
          participants={participants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      for (let i = 0; i < 8; i++) {
        const participantCard = container.querySelectorAll('[data-testid="participant-card"]')[i]
        const squadCard = screen.getByText(/Alpha Squad/i).closest('[data-testid="squad-card"]')
        if (participantCard && squadCard) {
          fireEvent.dragStart(participantCard)
          fireEvent.dragOver(squadCard)
          fireEvent.drop(squadCard)
        }
      }

      await waitFor(() => {
        const squadCard = screen.getByText(/Alpha Squad/i).closest('[data-testid="squad-card"]')
        const fillerSection = squadCard?.querySelector('[data-testid="filler-section"]')
        expect(fillerSection).toBeInTheDocument()

        const fillerHeader = within(fillerSection!).getByText(/Additional/i)
        expect(fillerHeader).toBeInTheDocument()
      })
    })

    test('squad readiness calculation includes filler count', () => {
      const participants = createParticipants(12)

      const participantsWithMixed = participants.map((p, i) => ({
        ...p,
        squadId: i < 6 ? 1 : null,
        role: i < 3 ? 'Squad Leader' : null,
      }))

      render(
        <SquadManagementTab
          participants={participantsWithMixed}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      const squadCard = screen.getByText(/Alpha Squad/i).closest('[data-testid="squad-card"]')
      const readinessIndicator = squadCard?.querySelector('[data-testid="squad-status"]')

      expect(readinessIndicator).toBeInTheDocument()

      const readinessText = readinessIndicator?.textContent
      expect(readinessText).toMatch(/6/)
    })

    test('filler participants can be unassigned via bottom sheet', async () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      })

      const participants = createParticipants(10)

      const participantsWithFiller = participants.map((p, i) => ({
        ...p,
        squadId: i === 9 ? 1 : null,
        role: null,
      }))

      const { container } = render(
        <SquadManagementTab
          participants={participantsWithFiller}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      const squadCard = screen.getByText(/Alpha Squad/i).closest('[data-testid="squad-card"]')
      const fillerSection = squadCard?.querySelector('[data-testid="filler-section"]')
      const fillerParticipant = fillerSection?.querySelector('[data-testid="filler-participant"]') as HTMLElement

      expect(fillerParticipant).toBeTruthy()
      fireEvent.click(fillerParticipant)

      await waitFor(() => {
        const dialog = screen.getByRole('dialog')
        expect(dialog).toBeInTheDocument()

        const unassignButton = screen.getByText(/Unassign/i)
        expect(unassignButton).toBeInTheDocument()

        fireEvent.click(unassignButton)
      })

      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      })
    })

    test('no maxSize constraint enforced - unlimited growth', async () => {
      const participants = createParticipants(30)

      const { container } = render(
        <SquadManagementTab
          participants={participants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      const squadCard = screen.getByText(/Alpha Squad/i).closest('[data-testid="squad-card"]')

      for (let i = 0; i < 25; i++) {
        const participantCard = container.querySelectorAll('[data-testid="participant-card"]')[i]
        if (participantCard) {
          fireEvent.dragStart(participantCard)
          fireEvent.dragOver(squadCard!)
          fireEvent.drop(squadCard!)
        }
      }

      await waitFor(() => {
        const fillerSection = squadCard?.querySelector('[data-testid="filler-section"]')
        expect(fillerSection).toBeInTheDocument()

        const totalAssigned = squadCard?.querySelectorAll('[data-testid="assigned-participant"]').length
        expect(totalAssigned).toBeGreaterThanOrEqual(20)
      })
    })
  })

  describe('Filler UI/UX', () => {
    test('filler section shows count badge', () => {
      const participants = createParticipants(15)

      const participantsWithFillers = participants.map((p, i) => ({
        ...p,
        squadId: i < 12 ? 1 : null,
        role: i < 8 ? 'Rifleman' : null,
      }))

      render(
        <SquadManagementTab
          participants={participantsWithFillers}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      const fillerSection = screen.getByTestId('filler-section')
      const countBadge = within(fillerSection).getByText(/4/)

      expect(countBadge).toBeInTheDocument()
    })

    test('filler type label displayed (e.g., Infantry)', () => {
      const participants = createParticipants(10)

      const participantsWithFillers = participants.map((p, i) => ({
        ...p,
        squadId: i < 10 ? 1 : null,
        role: i < 8 ? 'Rifleman' : null,
      }))

      render(
        <SquadManagementTab
          participants={participantsWithFillers}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      const fillerSection = screen.getByTestId('filler-section')
      const fillerTypeLabel = within(fillerSection).getByText(/Infantry|Rifleman|Filler/i)

      expect(fillerTypeLabel).toBeInTheDocument()
    })
  })
})
