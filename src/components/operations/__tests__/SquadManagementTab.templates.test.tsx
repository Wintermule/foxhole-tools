import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import SquadManagementTab from '../SquadManagementTab'
import type { Participant } from '../SquadManagementTab'
import type { SquadTemplate } from '@/components/templates/types'

describe('SquadManagementTab - Template Modal Enhancements (TDD Cycle 2)', () => {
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

  const systemTemplate: SquadTemplate = {
    ...mockTemplate,
    id: 'system-template',
    name: 'System Template',
    isSystemDefault: true,
  }

  const mockOnParticipantsChange = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('[RED] Template Card Displays', () => {
    test('template card shows filler role type', async () => {
      const participants = createParticipants(5)

      render(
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
        expect(screen.queryByText(/Unlimited Infantry/i)).toBeInTheDocument()
      })
    })

    test('template card shows size guidance (min and optimal)', async () => {
      const participants = createParticipants(5)

      render(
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
        expect(screen.queryByText(/Recommended.*8.*8-12/i)).toBeInTheDocument()
      })
    })

    test('system default template shows SYSTEM badge', async () => {
      const participants = createParticipants(5)

      render(
        <SquadManagementTab
          participants={participants}
          onParticipantsChange={mockOnParticipantsChange}
          userRole="commander"
          userSquadId={null}
          availableTemplates={[systemTemplate]}
        />
      )

      const newSquadButton = screen.getByText(/New Squad|\+ New Squad/i)
      fireEvent.click(newSquadButton)

      await waitFor(() => {
        const systemBadges = screen.queryAllByText(/SYSTEM/i)
        expect(systemBadges.length).toBeGreaterThan(0)
      })
    })

    test('template card shows all critical roles (not truncated)', async () => {
      const participants = createParticipants(5)

      render(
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
        expect(screen.queryByText(/Squad Leader/i)).toBeInTheDocument()
        expect(screen.queryByText(/Medic/i)).toBeInTheDocument()
      })
    })

    test('template card has visual indicator for unlimited fillers', async () => {
      const participants = createParticipants(5)

      render(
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
        const fillerIndicator = screen.queryByText(/\+.*Unlimited|Unlimited.*\+/i)
        expect(fillerIndicator).toBeInTheDocument()
      })
    })
  })

  describe('[RED] Template Selection Works', () => {
    test('selecting template creates squad with correct properties', async () => {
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
        expect(squadCard).toBeTruthy()
        expect(squadCard?.textContent).toContain('Test Squad Template')
      })
    })
  })
})
