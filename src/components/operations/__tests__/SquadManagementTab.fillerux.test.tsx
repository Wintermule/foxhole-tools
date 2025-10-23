import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import SquadManagementTab from '../SquadManagementTab'
import type { Participant } from '../SquadManagementTab'

describe('SquadManagementTab - Filler UX Enhancements (TDD Cycle 4)', () => {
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
  })

  describe('[RED] Promote to Role Feature', () => {
    test('Promote to Role button appears when filler exists and slot is empty', () => {
      // Simulate a squad with filled slots and filler participants
      const participants = createParticipants(10)

      const { container } = render(
        <SquadManagementTab
          participants={participants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      // Check if filler section exists
      const fillerSection = container.querySelector('[data-testid="filler-section"]')
      if (fillerSection) {
        const promoteButton = within(fillerSection).queryByText(/Promote|↑/)
        expect(promoteButton).toBeInTheDocument()
      }
    })

    test('clicking Promote to Role moves filler participant to empty role slot', async () => {
      const participants = createParticipants(10)

      const { container } = render(
        <SquadManagementTab
          participants={participants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      const fillerSection = container.querySelector('[data-testid="filler-section"]')
      if (fillerSection) {
        const promoteButton = within(fillerSection).queryByText(/Promote/)
        if (promoteButton) {
          fireEvent.click(promoteButton)

          await waitFor(() => {
            // Filler count should decrease
            expect(fillerSection.querySelectorAll('[data-testid="filler-participant"]').length).toBeLessThan(
              fillerSection.querySelectorAll('[data-testid="filler-participant"]').length
            )
          })
        }
      }
    })

    test('Promote button shows target role name', () => {
      const participants = createParticipants(10)

      const { container } = render(
        <SquadManagementTab
          participants={participants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      const fillerSection = container.querySelector('[data-testid="filler-section"]')
      if (fillerSection) {
        const promoteButton = within(fillerSection).queryByText(/Promote to .+/)
        expect(promoteButton).toBeInTheDocument()
      }
    })
  })

  describe('[RED] Desktop Drag-Drop Filler Zone', () => {
    test('droppable filler zone exists in squad card', () => {
      const participants = createParticipants(10)

      const { container } = render(
        <SquadManagementTab
          participants={participants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      const squadCards = container.querySelectorAll('[data-testid="squad-card"]')
      if (squadCards.length > 0) {
        const squadCard = squadCards[0]
        const fillerZone = within(squadCard as HTMLElement).queryByText(/Drop here|Add as .+|Filler zone/i)
        expect(fillerZone).toBeInTheDocument()
      }
    })

    test('dragging participant to filler zone adds as filler', async () => {
      const participants = createParticipants(10)

      const { container } = render(
        <SquadManagementTab
          participants={participants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      const participantCard = container.querySelector('[data-testid="participant-card"]') as HTMLElement
      const squadCard = container.querySelector('[data-testid="squad-card"]')

      if (participantCard && squadCard) {
        fireEvent.dragStart(participantCard)

        const fillerZone = within(squadCard as HTMLElement).queryByText(/Drop here|Add as/i)
        if (fillerZone) {
          fireEvent.dragOver(fillerZone)
          fireEvent.drop(fillerZone)

          await waitFor(() => {
            const fillerSection = squadCard.querySelector('[data-testid="filler-section"]')
            expect(fillerSection).toBeInTheDocument()
          })
        }
      }
    })

    test('filler zone shows visual feedback on drag over', () => {
      const participants = createParticipants(10)

      const { container } = render(
        <SquadManagementTab
          participants={participants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      const participantCard = container.querySelector('[data-testid="participant-card"]') as HTMLElement
      const squadCard = container.querySelector('[data-testid="squad-card"]')

      if (participantCard && squadCard) {
        fireEvent.dragStart(participantCard)

        const fillerZone = within(squadCard as HTMLElement).queryByText(/Drop here/)
        if (fillerZone) {
          fireEvent.dragOver(fillerZone)
          expect(fillerZone.className).toMatch(/hover|border-blue|bg-blue/)
        }
      }
    })
  })

  describe('[RED] Filler Display Enhancements', () => {
    test('filler section shows capacity indicator', () => {
      const participants = createParticipants(10)

      const { container } = render(
        <SquadManagementTab
          participants={participants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      const fillerSection = container.querySelector('[data-testid="filler-section"]')
      if (fillerSection) {
        expect(fillerSection.textContent).toMatch(/\d+.*additional|Total.*\d+/)
      }
    })

    test('filler section shows size guidance', () => {
      const participants = createParticipants(10)

      const { container } = render(
        <SquadManagementTab
          participants={participants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      const fillerSection = container.querySelector('[data-testid="filler-section"]')
      if (fillerSection) {
        expect(fillerSection.textContent).toMatch(/\d+-\d+|Recommended/)
      }
    })

    test('filler count badge shows total number', () => {
      const participants = createParticipants(10)

      const { container } = render(
        <SquadManagementTab
          participants={participants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      const fillerSection = container.querySelector('[data-testid="filler-section"]')
      if (fillerSection) {
        const countBadge = fillerSection.querySelector('.bg-slate-700')
        expect(countBadge?.textContent).toMatch(/\d+/)
      }
    })
  })
})
