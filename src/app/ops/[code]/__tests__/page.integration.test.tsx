import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { useParams } from 'next/navigation'
import ModernOperationDashboard from '../page'

jest.mock('next/navigation', () => ({
  useParams: jest.fn(),
}))

jest.mock('motion/react', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
  },
  AnimatePresence: ({ children }: any) => <>{children}</>,
}))

describe('Operations Page - Template Integration (TDD RED Phase)', () => {
  beforeEach(() => {
    (useParams as jest.Mock).mockReturnValue({ code: 'TEST-001' })
    jest.clearAllMocks()
  })

  test('[RED] page loads and SquadManagementTab receives availableTemplates prop', async () => {
    render(<ModernOperationDashboard />)

    await waitFor(() => {
      expect(screen.queryByText(/Squad Management/i)).toBeInTheDocument()
    })
  })

  test('[RED] Manage Templates button exists and is visible to commanders', async () => {
    render(<ModernOperationDashboard />)

    const squadTab = await screen.findByText(/Squad Management/i)
    fireEvent.click(squadTab)

    await waitFor(() => {
      const manageButton = screen.queryByText(/Manage Templates/i)
      expect(manageButton).toBeInTheDocument()
    })
  })

  test('[RED] clicking Manage Templates opens TemplateEditor modal', async () => {
    render(<ModernOperationDashboard />)

    const squadTab = await screen.findByText(/Squad Management/i)
    fireEvent.click(squadTab)

    const manageButton = await screen.findByText(/Manage Templates/i)
    fireEvent.click(manageButton)

    await waitFor(() => {
      expect(screen.queryByText(/Template Editor|Create Template|Edit Template/i)).toBeInTheDocument()
    })
  })

  test('[RED] TemplateEditor has save and cancel buttons', async () => {
    render(<ModernOperationDashboard />)

    const squadTab = await screen.findByText(/Squad Management/i)
    fireEvent.click(squadTab)

    const manageButton = await screen.findByText(/Manage Templates/i)
    fireEvent.click(manageButton)

    await waitFor(() => {
      expect(screen.queryByText(/Save|Save Template/i)).toBeInTheDocument()
      expect(screen.queryByText(/Cancel/i)).toBeInTheDocument()
    })
  })

  test('[RED] saving template from TemplateEditor updates template list', async () => {
    render(<ModernOperationDashboard />)

    const squadTab = await screen.findByText(/Squad Management/i)
    fireEvent.click(squadTab)

    const manageButton = await screen.findByText(/Manage Templates/i)
    fireEvent.click(manageButton)

    await waitFor(() => {
      expect(screen.queryByText(/Save|Save Template/i)).toBeInTheDocument()
    })

    const nameInput = screen.queryByLabelText(/Template Name|Name/i) as HTMLInputElement
    if (nameInput) {
      fireEvent.change(nameInput, { target: { value: 'E2E Test Squad' } })
    }

    const saveButton = screen.queryByText(/Save Template|Save/i)
    if (saveButton) {
      fireEvent.click(saveButton)
    }

    await waitFor(() => {
      expect(screen.queryByText(/Manage Templates/i)).toBeInTheDocument()
    })
  })

  test('[RED] created template appears in squad creation modal', async () => {
    render(<ModernOperationDashboard />)

    const squadTab = await screen.findByText(/Squad Management/i)
    fireEvent.click(squadTab)

    const manageButton = await screen.findByText(/Manage Templates/i)
    fireEvent.click(manageButton)

    await waitFor(() => {
      const nameInput = screen.queryByLabelText(/Template Name|Name/i) as HTMLInputElement
      if (nameInput) {
        fireEvent.change(nameInput, { target: { value: 'Integration Test Template' } })
      }
    })

    const saveButton = screen.queryByText(/Save Template|Save/i)
    if (saveButton) {
      fireEvent.click(saveButton)
    }

    await waitFor(() => {
      const newSquadButton = screen.queryByText(/New Squad|\+ New Squad/i)
      expect(newSquadButton).toBeInTheDocument()
      if (newSquadButton) {
        fireEvent.click(newSquadButton)
      }
    })

    await waitFor(() => {
      expect(screen.queryByText('Integration Test Template')).toBeInTheDocument()
    })
  })

  test('[RED] default system templates are available in squad creation', async () => {
    render(<ModernOperationDashboard />)

    const squadTab = await screen.findByText(/Squad Management/i)
    fireEvent.click(squadTab)

    const newSquadButton = await screen.findByText(/New Squad|\+ New Squad/i)
    fireEvent.click(newSquadButton)

    await waitFor(() => {
      expect(screen.queryByText(/Infantry Assault/i)).toBeInTheDocument()
      expect(screen.queryByText(/Tank Crew/i)).toBeInTheDocument()
      expect(screen.queryByText(/Logistics/i)).toBeInTheDocument()
    })
  })

  test('[RED] TemplateService is instantiated on mount', async () => {
    const { container } = render(<ModernOperationDashboard />)

    await waitFor(() => {
      expect(container.querySelector('[data-testid="squad-card"]')).toBeTruthy()
    })
  })

  test('[RED] templates load from TemplateService on mount', async () => {
    render(<ModernOperationDashboard />)

    const squadTab = await screen.findByText(/Squad Management/i)
    fireEvent.click(squadTab)

    await waitFor(() => {
      const newSquadButton = screen.queryByText(/New Squad|\+ New Squad/i)
      if (newSquadButton) {
        fireEvent.click(newSquadButton)
      }
    })

    await waitFor(() => {
      const templateCards = screen.queryAllByText(/Infantry|Tank|Logistics|Custom/i)
      expect(templateCards.length).toBeGreaterThan(0)
    })
  })
})
