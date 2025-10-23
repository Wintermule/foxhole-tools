import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import SquadManagementTab from '../SquadManagementTab'
import type { Participant } from '../SquadManagementTab'
import type { SquadTemplate } from '@/components/templates/types'

describe('SquadManagementTab - Squad Card Enhancements (TDD Cycle 3)', () => {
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

  const mockTemplate: SquadTemplate = {
    id: 'test-template',
    name: 'Test Squad Template',
    description: 'Test description',
    criticalRoles: [
      { id: '1', roleType: 'Squad Leader', description: 'Leads', priority: 'critical' },
      { id: '2', roleType: 'Medic', description: 'Heals', priority: 'critical' },
    ],
    recommendedRoles: [
      { id: '3', roleType: 'Anti-Tank', description: 'AT', priority: 'recommended' },
    ],
    fillerRole: {
      roleType: 'Infantry',
      description: 'Standard infantry',
    },
    recommendedMinSize: 8,
    recommendedOptimalSize: '8-12',
    visibility: 'public',
    isSystemDefault: false,
  }

  const mockOnParticipantsChange = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('[RED] Squad Header Template Info', () => {
    test('squad card header shows template name', async () => {
      const participants = createParticipants(5)

      const { container } = render(
        <SquadManagementTab
          participants={participants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
          availableTemplates={[mockTemplate]}
        />
      )

      // Create squad from template
      const newSquadButton = screen.getByText(/New Squad|\+ New Squad/i)
      fireEvent.click(newSquadButton)

      await waitFor(() => {
        const templateCard = screen.getByText('Test Squad Template')
        fireEvent.click(templateCard)
      })

      await waitFor(() => {
        const squadCard = container.querySelector('[data-testid="squad-card"]')
        expect(squadCard?.textContent).toContain('Test Squad Template')
      })
    })

    test('squad card header shows template icon', async () => {
      const participants = createParticipants(5)

      const { container } = render(
        <SquadManagementTab
          participants={participants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
          availableTemplates={[mockTemplate]}
        />
      )

      const newSquadButton = screen.getByText(/New Squad|\+ New Squad/i)
      fireEvent.click(newSquadButton)

      await waitFor(() => {
        const templateCard = screen.getByText('Test Squad Template')
        fireEvent.click(templateCard)
      })

      await waitFor(() => {
        const squadCard = container.querySelector('[data-testid="squad-card"]')
        expect(squadCard?.textContent).toMatch(/🎯|⚔️/)
      })
    })
  })

  describe('[RED] Squad Size Indicators', () => {
    test('squad card shows current size vs recommended size', async () => {
      const participants = createParticipants(10)

      const { container } = render(
        <SquadManagementTab
          participants={participants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
          availableTemplates={[mockTemplate]}
        />
      )

      // Create squad
      const newSquadButton = screen.getByText(/New Squad|\+ New Squad/i)
      fireEvent.click(newSquadButton)

      await waitFor(() => {
        const templateCard = screen.getByText('Test Squad Template')
        fireEvent.click(templateCard)
      })

      // Assign 5 participants
      await waitFor(async () => {
        const squadCard = container.querySelector('[data-testid="squad-card"]')
        expect(squadCard).toBeTruthy()

        for (let i = 0; i < 5; i++) {
          const participantCards = container.querySelectorAll('.group.relative.rounded-lg')
          const firstAvailable = participantCards[0] as HTMLElement
          if (firstAvailable) {
            fireEvent.dragStart(firstAvailable)
            fireEvent.dragOver(squadCard!)
            fireEvent.drop(squadCard!)
          }
        }
      })

      await waitFor(() => {
        const squadCard = container.querySelector('[data-testid="squad-card"]')
        expect(squadCard?.textContent).toMatch(/5.*8-12/)
      })
    })

    test('squad card shows warning when under minimum size', async () => {
      const participants = createParticipants(5)

      const { container } = render(
        <SquadManagementTab
          participants={participants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
          availableTemplates={[mockTemplate]}
        />
      )

      // Create squad
      const newSquadButton = screen.getByText(/New Squad|\+ New Squad/i)
      fireEvent.click(newSquadButton)

      await waitFor(() => {
        const templateCard = screen.getByText('Test Squad Template')
        fireEvent.click(templateCard)
      })

      // Assign only 3 participants (below min of 8)
      await waitFor(async () => {
        const squadCard = container.querySelector('[data-testid="squad-card"]')

        for (let i = 0; i < 3; i++) {
          const participantCards = container.querySelectorAll('.group.relative.rounded-lg')
          const firstAvailable = participantCards[0] as HTMLElement
          if (firstAvailable) {
            fireEvent.dragStart(firstAvailable)
            fireEvent.dragOver(squadCard!)
            fireEvent.drop(squadCard!)
          }
        }
      })

      await waitFor(() => {
        const squadCard = container.querySelector('[data-testid="squad-card"]')
        expect(squadCard?.textContent).toMatch(/Under min|below minimum|⚠️/)
      })
    })

    test('squad card shows indicator when over optimal size', async () => {
      const participants = createParticipants(15)

      const { container } = render(
        <SquadManagementTab
          participants={participants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
          availableTemplates={[mockTemplate]}
        />
      )

      // Create squad
      const newSquadButton = screen.getByText(/New Squad|\+ New Squad/i)
      fireEvent.click(newSquadButton)

      await waitFor(() => {
        const templateCard = screen.getByText('Test Squad Template')
        fireEvent.click(templateCard)
      })

      // Assign 13 participants (over optimal of 12)
      await waitFor(async () => {
        const squadCard = container.querySelector('[data-testid="squad-card"]')

        for (let i = 0; i < 13; i++) {
          const participantCards = container.querySelectorAll('.group.relative.rounded-lg')
          const firstAvailable = participantCards[0] as HTMLElement
          if (firstAvailable) {
            fireEvent.dragStart(firstAvailable)
            fireEvent.dragOver(squadCard!)
            fireEvent.drop(squadCard!)
          }
        }
      })

      await waitFor(() => {
        const squadCard = container.querySelector('[data-testid="squad-card"]')
        expect(squadCard?.textContent).toMatch(/Over|above|full/)
      })
    })

    test('size display includes filler count in total', async () => {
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
          availableTemplates={[mockTemplate]}
        />
      )

      // Create squad
      const newSquadButton = screen.getByText(/New Squad|\+ New Squad/i)
      fireEvent.click(newSquadButton)

      await waitFor(() => {
        const templateCard = screen.getByText('Test Squad Template')
        fireEvent.click(templateCard)
      })

      // Fill all role slots (3 slots)
      for (let i = 0; i < 3; i++) {
        const participantCards = container.querySelectorAll('.group.relative.rounded-lg')
        const card = participantCards[0] as HTMLElement
        if (card) {
          fireEvent.click(card)

          await waitFor(() => {
            const slotButtons = screen.queryAllByRole('button').filter(btn =>
              btn.textContent?.includes('Squad Leader') ||
              btn.textContent?.includes('Medic') ||
              btn.textContent?.includes('Anti-Tank')
            )
            if (slotButtons.length > 0) {
              fireEvent.click(slotButtons[0])
            }
          })
        }
      }

      // Add 2 fillers
      for (let i = 0; i < 2; i++) {
        const participantCards = container.querySelectorAll('.group.relative.rounded-lg')
        const card = participantCards[0] as HTMLElement
        if (card) {
          fireEvent.click(card)

          await waitFor(() => {
            const addFillerButton = screen.queryByText(/Add as Filler/i)
            if (addFillerButton) {
              fireEvent.click(addFillerButton)
            }
          })
        }
      }

      // Total should be 5 (3 slots + 2 fillers)
      await waitFor(() => {
        const squadCard = container.querySelector('[data-testid="squad-card"]')
        expect(squadCard?.textContent).toMatch(/5.*8-12/)
      })
    })
  })
})
