import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import { TemplateEditor } from '../TemplateEditor'
import type { SquadTemplate } from '../types'

describe('TemplateEditor - Template Management (TDD Cycle 5 - Phase 3E)', () => {
  const mockSystemTemplate: SquadTemplate = {
    id: 'system-template',
    name: 'Infantry Assault',
    description: 'Standard infantry squad',
    criticalRoles: [
      { id: '1', roleType: 'Squad Leader', description: 'Leads squad', priority: 'critical' },
    ],
    recommendedRoles: [],
    fillerRole: {
      roleType: 'Rifleman',
      description: 'Standard infantry',
    },
    recommendedMinSize: 8,
    recommendedOptimalSize: '8-12',
    visibility: 'public',
    isSystemDefault: true,
  }

  const mockCustomTemplate: SquadTemplate = {
    id: 'custom-template',
    name: 'Custom Squad',
    description: 'My custom squad',
    criticalRoles: [
      { id: '1', roleType: 'Leader', description: 'Leads', priority: 'critical' },
    ],
    recommendedRoles: [],
    fillerRole: {
      roleType: 'Infantry',
      description: 'Standard',
    },
    recommendedMinSize: 5,
    recommendedOptimalSize: '5-8',
    visibility: 'private',
    isSystemDefault: false,
  }

  const mockOnSave = jest.fn()
  const mockOnCancel = jest.fn()
  const mockOnDelete = jest.fn()
  const mockOnDuplicate = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('[RED] Template List Sidebar', () => {
    test('renders template list sidebar when templates provided', () => {
      render(
        <TemplateEditor
          mode="custom"
          userContext={{
            userId: 'user123',
            regimentId: 'regiment1',
            isRegimentLeader: true,
          }}
          availableTemplates={[mockSystemTemplate, mockCustomTemplate]}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      )

      expect(screen.queryByTestId('template-list-sidebar')).toBeInTheDocument()
    })

    test('template list shows all available templates', () => {
      render(
        <TemplateEditor
          mode="custom"
          userContext={{
            userId: 'user123',
            regimentId: 'regiment1',
            isRegimentLeader: true,
          }}
          availableTemplates={[mockSystemTemplate, mockCustomTemplate]}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      )

      expect(screen.queryByText('Infantry Assault')).toBeInTheDocument()
      expect(screen.queryByText('Custom Squad')).toBeInTheDocument()
    })

    test('system templates show SYSTEM badge in list', () => {
      render(
        <TemplateEditor
          mode="custom"
          userContext={{
            userId: 'user123',
            regimentId: 'regiment1',
            isRegimentLeader: true,
          }}
          availableTemplates={[mockSystemTemplate]}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      )

      const sidebar = screen.queryByTestId('template-list-sidebar')
      if (sidebar) {
        expect(within(sidebar).queryByText(/SYSTEM/i)).toBeInTheDocument()
      }
    })

    test('template list is scrollable when many templates', () => {
      const manyTemplates = Array.from({ length: 20 }, (_, i) => ({
        ...mockCustomTemplate,
        id: `template-${i}`,
        name: `Template ${i}`,
      }))

      const { container } = render(
        <TemplateEditor
          mode="custom"
          userContext={{
            userId: 'user123',
            regimentId: 'regiment1',
            isRegimentLeader: true,
          }}
          availableTemplates={manyTemplates}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      )

      const sidebar = container.querySelector('[data-testid="template-list-sidebar"]')
      expect(sidebar?.className).toMatch(/overflow-y-auto|overflow-auto|scroll/)
    })
  })

  describe('[RED] Template Selection and Editing', () => {
    test('clicking template in list loads it for editing', async () => {
      render(
        <TemplateEditor
          mode="custom"
          userContext={{
            userId: 'user123',
            regimentId: 'regiment1',
            isRegimentLeader: true,
          }}
          availableTemplates={[mockCustomTemplate]}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      )

      const templateCard = screen.getByText('Custom Squad')
      fireEvent.click(templateCard)

      await waitFor(() => {
        const nameInput = screen.getByLabelText(/Template Name/i) as HTMLInputElement
        expect(nameInput.value).toBe('Custom Squad')
      })
    })

    test('editing mode shows "Edit Template" heading', async () => {
      render(
        <TemplateEditor
          mode="custom"
          template={mockCustomTemplate}
          userContext={{
            userId: 'user123',
            regimentId: 'regiment1',
            isRegimentLeader: true,
          }}
          availableTemplates={[mockCustomTemplate]}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      )

      expect(screen.queryByText(/Edit.*Template/i)).toBeInTheDocument()
    })

    test('can switch between templates in list', async () => {
      render(
        <TemplateEditor
          mode="custom"
          userContext={{
            userId: 'user123',
            regimentId: 'regiment1',
            isRegimentLeader: true,
          }}
          availableTemplates={[mockSystemTemplate, mockCustomTemplate]}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      )

      const systemCard = screen.getByText('Infantry Assault')
      fireEvent.click(systemCard)

      await waitFor(() => {
        const nameInput = screen.getByLabelText(/Template Name/i) as HTMLInputElement
        expect(nameInput.value).toBe('Infantry Assault')
      })

      const customCard = screen.getByText('Custom Squad')
      fireEvent.click(customCard)

      await waitFor(() => {
        const nameInput = screen.getByLabelText(/Template Name/i) as HTMLInputElement
        expect(nameInput.value).toBe('Custom Squad')
      })
    })
  })

  describe('[RED] Delete Functionality', () => {
    test('delete button appears for custom templates', async () => {
      render(
        <TemplateEditor
          mode="custom"
          template={mockCustomTemplate}
          userContext={{
            userId: 'user123',
            regimentId: 'regiment1',
            isRegimentLeader: true,
          }}
          availableTemplates={[mockCustomTemplate]}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
          onDelete={mockOnDelete}
        />
      )

      expect(screen.queryByText(/Delete.*Template/i)).toBeInTheDocument()
    })

    test('delete button hidden for system default templates', () => {
      render(
        <TemplateEditor
          mode="custom"
          template={mockSystemTemplate}
          userContext={{
            userId: 'user123',
            regimentId: 'regiment1',
            isRegimentLeader: true,
          }}
          availableTemplates={[mockSystemTemplate]}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
          onDelete={mockOnDelete}
        />
      )

      expect(screen.queryByText(/Delete.*Template/i)).not.toBeInTheDocument()
    })

    test('clicking delete shows confirmation dialog', async () => {
      render(
        <TemplateEditor
          mode="custom"
          template={mockCustomTemplate}
          userContext={{
            userId: 'user123',
            regimentId: 'regiment1',
            isRegimentLeader: true,
          }}
          availableTemplates={[mockCustomTemplate]}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
          onDelete={mockOnDelete}
        />
      )

      const deleteButton = screen.getByText(/Delete.*Template/i)
      fireEvent.click(deleteButton)

      await waitFor(() => {
        expect(screen.queryByText(/Are you sure.*delete/i)).toBeInTheDocument()
      })
    })

    test('confirming delete calls onDelete callback', async () => {
      render(
        <TemplateEditor
          mode="custom"
          template={mockCustomTemplate}
          userContext={{
            userId: 'user123',
            regimentId: 'regiment1',
            isRegimentLeader: true,
          }}
          availableTemplates={[mockCustomTemplate]}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
          onDelete={mockOnDelete}
        />
      )

      const deleteButton = screen.getByText(/Delete.*Template/i)
      fireEvent.click(deleteButton)

      await waitFor(() => {
        expect(screen.getByRole('alertdialog')).toBeInTheDocument()
      })

      const dialog = screen.getByRole('alertdialog')
      const confirmButton = within(dialog).getByText('Delete')
      fireEvent.click(confirmButton)

      await waitFor(() => {
        expect(mockOnDelete).toHaveBeenCalledWith('custom-template')
      })
    })
  })

  describe('[RED] Duplicate Functionality', () => {
    test('duplicate button appears for all templates', () => {
      render(
        <TemplateEditor
          mode="custom"
          template={mockCustomTemplate}
          userContext={{
            userId: 'user123',
            regimentId: 'regiment1',
            isRegimentLeader: true,
          }}
          availableTemplates={[mockCustomTemplate]}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
          onDuplicate={mockOnDuplicate}
        />
      )

      expect(screen.queryByText(/Duplicate|Copy/i)).toBeInTheDocument()
    })

    test('clicking duplicate creates copy with "Copy of" prefix', async () => {
      render(
        <TemplateEditor
          mode="custom"
          template={mockCustomTemplate}
          userContext={{
            userId: 'user123',
            regimentId: 'regiment1',
            isRegimentLeader: true,
          }}
          availableTemplates={[mockCustomTemplate]}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
          onDuplicate={mockOnDuplicate}
        />
      )

      const duplicateButton = screen.getByText(/Duplicate|Copy/i)
      fireEvent.click(duplicateButton)

      await waitFor(() => {
        const nameInput = screen.getByLabelText(/Template Name/i) as HTMLInputElement
        expect(nameInput.value).toMatch(/Copy of.*Custom Squad/)
      })
    })

    test('duplicated template has isSystemDefault set to false', async () => {
      render(
        <TemplateEditor
          mode="custom"
          template={mockSystemTemplate}
          userContext={{
            userId: 'user123',
            regimentId: 'regiment1',
            isRegimentLeader: true,
          }}
          availableTemplates={[mockSystemTemplate]}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
          onDuplicate={mockOnDuplicate}
        />
      )

      const duplicateButton = screen.getByText(/Duplicate|Copy/i)
      fireEvent.click(duplicateButton)

      const actions = screen.getByRole('button', { name: /Publish/i }) || screen.getAllByText(/Publish|Save/i).filter(el => el.tagName === 'BUTTON')[0]
      fireEvent.click(actions)

      await waitFor(() => {
        expect(mockOnSave).toHaveBeenCalledWith(
          expect.objectContaining({
            isSystemDefault: false,
            name: expect.stringMatching(/Copy of/),
          })
        )
      })
    })

    test('duplicated template gets new unique ID on save', async () => {
      render(
        <TemplateEditor
          mode="custom"
          template={mockCustomTemplate}
          userContext={{
            userId: 'user123',
            regimentId: 'regiment1',
            isRegimentLeader: true,
          }}
          availableTemplates={[mockCustomTemplate]}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      )

      const duplicateButton = screen.getByText(/Duplicate|Copy/i)
      fireEvent.click(duplicateButton)

      const actions = screen.getAllByText(/Publish|Save/i).filter(el => el.tagName === 'BUTTON')
      const saveButton = actions.find(btn => btn.textContent?.includes('Publish') || btn.textContent?.includes('Save'))
      if (saveButton) {
        fireEvent.click(saveButton)
      }

      await waitFor(() => {
        expect(mockOnSave).toHaveBeenCalledWith(
          expect.not.objectContaining({
            id: 'custom-template',
          })
        )
      })
    })
  })

  describe('[RED] New Template Button', () => {
    test('sidebar shows "New Template" button', () => {
      render(
        <TemplateEditor
          mode="custom"
          userContext={{
            userId: 'user123',
            regimentId: 'regiment1',
            isRegimentLeader: true,
          }}
          availableTemplates={[mockCustomTemplate]}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      )

      const sidebar = screen.queryByTestId('template-list-sidebar')
      if (sidebar) {
        expect(within(sidebar).queryByText(/New Template|\+ Template/i)).toBeInTheDocument()
      }
    })

    test('clicking New Template clears form', async () => {
      render(
        <TemplateEditor
          mode="custom"
          template={mockCustomTemplate}
          userContext={{
            userId: 'user123',
            regimentId: 'regiment1',
            isRegimentLeader: true,
          }}
          availableTemplates={[mockCustomTemplate]}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      )

      const newButton = screen.getByText(/New Template|\+ Template/i)
      fireEvent.click(newButton)

      await waitFor(() => {
        const nameInput = screen.getByLabelText(/Template Name/i) as HTMLInputElement
        expect(nameInput.value).toBe('')
      })
    })
  })
})
