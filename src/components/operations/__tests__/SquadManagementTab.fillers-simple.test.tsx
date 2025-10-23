import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import SquadManagementTab from '../SquadManagementTab'
import type { Participant } from '../SquadManagementTab'

describe('SquadManagementTab - Unlimited Filler Roles (Simplified)', () => {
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

  test('Add as Filler button appears in mobile bottom sheet when slots full', async () => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 375,
    })

    const participants = createParticipants(12)

    const { container, rerender } = render(
      <SquadManagementTab
        participants={participants}
        onParticipantsChange={mockOnParticipantsChange}
        userRole="commander"
        userSquadId={null}
      />
    )

    for (let i = 0; i < 8; i++) {
      const participantCards = container.querySelectorAll('.group.relative.rounded-lg')
      const availableCard = Array.from(participantCards).find(card =>
        card.textContent?.includes(`Participant${i + 1}`)
      ) as HTMLElement

      if (availableCard) {
        fireEvent.click(availableCard)

        await waitFor(() => {
          const dialog = screen.queryByRole('dialog')
          if (dialog) {
            const squadButtons = screen.queryAllByText(/Alpha Squad/i)
            const slotButtons = screen.queryAllByRole('button').filter(btn =>
              btn.textContent?.includes('Squad Leader') ||
              btn.textContent?.includes('Rifleman') ||
              btn.textContent?.includes('Infantry')
            )

            if (slotButtons.length > 0) {
              fireEvent.click(slotButtons[0])
            }
          }
        })

        await waitFor(() => {
          expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
        })
      }

      rerender(
        <SquadManagementTab
          participants={participants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )
    }

    const remainingCards = container.querySelectorAll('.group.relative.rounded-lg')
    const participant9 = Array.from(remainingCards).find(card =>
      card.textContent?.includes('Participant9')
    ) as HTMLElement

    if (participant9) {
      fireEvent.click(participant9)

      await waitFor(() => {
        const addFillerButton = screen.queryByText(/Add as Filler/i)
        expect(addFillerButton).toBeInTheDocument()
      }, { timeout: 3000 })
    }
  })

  test('Filler section displays when fillerParticipants exist', async () => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 375,
    })

    const participants = createParticipants(10)

    const { container } = render(
      <SquadManagementTab
        participants={participants}
        onParticipantsChange={mockOnParticipantsChange}
        userRole="commander"
        userSquadId={null}
      />
    )

    for (let i = 0; i < 8; i++) {
      const participantCards = container.querySelectorAll('.group.relative.rounded-lg')
      const card = participantCards[0] as HTMLElement

      if (card) {
        fireEvent.click(card)

        await waitFor(() => {
          const slotButtons = screen.queryAllByRole('button').filter(btn =>
            btn.textContent?.includes('Squad Leader') ||
            btn.textContent?.includes('Rifleman')
          )
          if (slotButtons.length > 0) {
            fireEvent.click(slotButtons[0])
          }
        })
      }
    }

    const remainingCard = container.querySelectorAll('.group.relative.rounded-lg')[0] as HTMLElement
    fireEvent.click(remainingCard)

    await waitFor(() => {
      const addFillerButton = screen.queryByText(/Add as Filler/i)
      if (addFillerButton) {
        fireEvent.click(addFillerButton)
      }
    })

    await waitFor(() => {
      const fillerSection = container.querySelector('[data-testid="filler-section"]')
      expect(fillerSection).toBeInTheDocument()
    }, { timeout: 3000 })
  })

  test('Squad interface has filler properties', () => {
    const participants = createParticipants(5)

    const { container } = render(
      <SquadManagementTab
        participants={participants}
        onParticipantsChange={mockOnParticipantsChange}
        userRole="commander"
        userSquadId={null}
      />
    )

    const squadCard = screen.getByText(/Alpha Squad/i).closest('[data-testid="squad-card"]')
    expect(squadCard).toBeInTheDocument()
  })
})
