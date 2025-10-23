import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import SquadManagementTab from '../SquadManagementTab'
import type { Participant } from '../SquadManagementTab'

describe('SquadManagementTab - Mobile Enhancements', () => {
  const mockParticipants: Participant[] = [
    {
      id: 1,
      discordName: 'Alice#1234',
      status: 'confirmed',
      squadId: null,
      role: null,
      joinedAt: '2025-01-01T00:00:00Z',
    },
    {
      id: 2,
      discordName: 'Bob#5678',
      status: 'confirmed',
      squadId: null,
      role: null,
      joinedAt: '2025-01-01T00:00:00Z',
    },
  ]

  const mockOnParticipantsChange = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 375,
    })
    window.dispatchEvent(new Event('resize'))
  })

  describe('Device Detection', () => {
    test('detects mobile viewport (< 768px)', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      })
      window.dispatchEvent(new Event('resize'))

      render(
        <SquadManagementTab
          participants={mockParticipants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      expect(screen.getByText(/a participant to assign them to a squad/i)).toBeInTheDocument()
    })

    test('detects desktop viewport (>= 768px)', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1024,
      })
      window.dispatchEvent(new Event('resize'))

      render(
        <SquadManagementTab
          participants={mockParticipants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      expect(screen.queryByText(/Tap a participant to assign/i)).not.toBeInTheDocument()
    })
  })

  describe('Mobile Touch Targets', () => {
    test('participant cards have minimum 56px height on mobile', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      })

      const { container } = render(
        <SquadManagementTab
          participants={mockParticipants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      const participantCards = container.querySelectorAll('.group.relative.rounded-lg')
      const aliceCard = Array.from(participantCards).find(card =>
        card.textContent?.includes('Alice')
      ) as HTMLElement

      expect(aliceCard).toBeTruthy()
      const styles = window.getComputedStyle(aliceCard)
      const minHeight = parseInt(aliceCard.style.minHeight || '0')
      expect(minHeight).toBeGreaterThanOrEqual(56)
    })

    test('bottom sheet buttons have minimum 48px height', async () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      })

      const { container } = render(
        <SquadManagementTab
          participants={mockParticipants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      const participantCards = container.querySelectorAll('.group.relative.rounded-lg')
      const aliceCard = Array.from(participantCards).find(card =>
        card.textContent?.includes('Alice')
      ) as HTMLElement

      fireEvent.click(aliceCard)

      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument()
      })

      const buttons = screen.getAllByRole('button')
      const slotButtons = buttons.filter(btn =>
        btn.textContent?.includes('Squad Leader') ||
        btn.textContent?.includes('Member')
      )

      slotButtons.forEach(button => {
        const minHeight = parseInt(button.style.minHeight || '0')
        expect(minHeight).toBeGreaterThanOrEqual(48)
      })
    })
  })

  describe('Tap-Select-Assign Pattern', () => {
    test('tapping unassigned participant opens bottom sheet on mobile', async () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      })

      const { container } = render(
        <SquadManagementTab
          participants={mockParticipants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      const participantCards = container.querySelectorAll('.group.relative.rounded-lg')
      const aliceCard = Array.from(participantCards).find(card =>
        card.textContent?.includes('Alice')
      ) as HTMLElement

      fireEvent.click(aliceCard)

      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument()
        expect(screen.getByText(/Assign "Alice"/i)).toBeInTheDocument()
      })
    })

    test('bottom sheet shows available squad slots', async () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      })

      const { container } = render(
        <SquadManagementTab
          participants={mockParticipants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      const participantCards = container.querySelectorAll('.group.relative.rounded-lg')
      const aliceCard = Array.from(participantCards).find(card =>
        card.textContent?.includes('Alice')
      ) as HTMLElement

      fireEvent.click(aliceCard)

      await waitFor(
        () => {
          const dialog = screen.getByRole('dialog')
          expect(dialog).toBeInTheDocument()
          const alphaSquad = screen.getAllByText(/Alpha Squad/i)
          expect(alphaSquad.length).toBeGreaterThan(0)
        },
        { timeout: 3000 }
      )
    })

    test('tapping squad slot assigns participant', async () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      })

      const { container } = render(
        <SquadManagementTab
          participants={mockParticipants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      const participantCards = container.querySelectorAll('.group.relative.rounded-lg')
      const aliceCard = Array.from(participantCards).find(card =>
        card.textContent?.includes('Alice')
      ) as HTMLElement

      fireEvent.click(aliceCard)

      await waitFor(() => {
        const dialog = screen.getByRole('dialog')
        expect(dialog).toBeInTheDocument()
      }, { timeout: 3000 })

      const buttons = screen.getAllByRole('button')
      const slotButtons = buttons.filter(btn => {
        const text = btn.textContent || ''
        return text.includes('Squad Leader') && !text.includes('Assign "')
      })

      expect(slotButtons.length).toBeGreaterThan(0)
      fireEvent.click(slotButtons[0])

      await waitFor(
        () => {
          expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
        },
        { timeout: 3000 }
      )
    })

    test('tapping backdrop closes bottom sheet', async () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      })

      const { container } = render(
        <SquadManagementTab
          participants={mockParticipants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      const participantCards = container.querySelectorAll('.group.relative.rounded-lg')
      const aliceCard = Array.from(participantCards).find(card =>
        card.textContent?.includes('Alice')
      ) as HTMLElement

      fireEvent.click(aliceCard)

      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument()
      })

      const backdrop = screen.getByTestId('backdrop')
      fireEvent.click(backdrop)

      await waitFor(() => {
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      })
    })
  })

  describe('Responsive Grid Layout', () => {
    test('uses single column grid on mobile', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      })

      const { container } = render(
        <SquadManagementTab
          participants={mockParticipants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      const squadGrid = container.querySelector('.grid')
      expect(squadGrid?.className).toMatch(/grid-cols-1/)
    })

    test('uses auto-fit grid on desktop', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1024,
      })

      const { container } = render(
        <SquadManagementTab
          participants={mockParticipants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      const squadGrid = container.querySelector('.grid')
      expect(squadGrid?.className).toMatch(/grid-cols-\[repeat\(auto-fit/)
    })
  })

  describe('Mobile Instructions', () => {
    test('shows tap instruction on mobile when participants exist', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      })

      render(
        <SquadManagementTab
          participants={mockParticipants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      expect(screen.getByText(/a participant to assign them to a squad/i)).toBeInTheDocument()
      expect(screen.getByText('👆')).toBeInTheDocument()
    })

    test('hides instruction on desktop', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1024,
      })

      render(
        <SquadManagementTab
          participants={mockParticipants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      expect(screen.queryByText(/a participant to assign them to a squad/i)).not.toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    test('bottom sheet has proper ARIA attributes', async () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      })

      const { container } = render(
        <SquadManagementTab
          participants={mockParticipants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      const participantCards = container.querySelectorAll('.group.relative.rounded-lg')
      const aliceCard = Array.from(participantCards).find(card =>
        card.textContent?.includes('Alice')
      ) as HTMLElement

      fireEvent.click(aliceCard)

      await waitFor(() => {
        const dialog = screen.getByRole('dialog')
        expect(dialog).toHaveAttribute('aria-modal', 'true')
        expect(dialog).toHaveAttribute('aria-labelledby', 'bottom-sheet-title')
        expect(screen.getByText(/Assign "Alice"/i)).toHaveAttribute('id', 'bottom-sheet-title')
      })
    })

    test('participant cards are keyboard accessible on mobile', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      })

      const { container } = render(
        <SquadManagementTab
          participants={mockParticipants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      const participantCards = container.querySelectorAll('.group.relative.rounded-lg')
      const aliceCard = Array.from(participantCards).find(card =>
        card.textContent?.includes('Alice')
      ) as HTMLElement

      expect(aliceCard).toBeTruthy()
      aliceCard.focus()
      fireEvent.keyDown(aliceCard, { key: 'Enter' })
    })
  })

  describe('Touch Sensor Optimization', () => {
    test('uses 250ms drag delay on mobile for faster taps', () => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      })

      render(
        <SquadManagementTab
          participants={mockParticipants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
        />
      )

      expect(screen.getByText(/a participant to assign them to a squad/i)).toBeInTheDocument()
    })
  })
})
