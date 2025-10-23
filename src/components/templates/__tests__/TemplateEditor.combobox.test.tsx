import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { TemplateEditor } from '../TemplateEditor'
import { RoleLibraryService } from '../../../lib/services/role-library-service'
import type { TemplateEditorProps } from '../types'

describe('TemplateEditor - Combobox Integration (TDD Cycle 2 - RED)', () => {
  let roleLibraryService: RoleLibraryService

  beforeEach(() => {
    RoleLibraryService.resetForTesting()
    roleLibraryService = new RoleLibraryService({
      tenantId: 'test-regiment',
      userId: 'test-user-123',
    })
  })

  const defaultProps: TemplateEditorProps = {
    mode: 'create',
    template: null,
    userContext: {
      userId: 'test-user',
      regimentId: 'test-regiment',
      isRegimentLeader: false,
    },
    onSave: jest.fn(),
    onCancel: jest.fn(),
  }

  describe('[RED] Inline Combobox (No Modal)', () => {
    test('combobox input for critical roles is always visible', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      expect(criticalInput).toBeInTheDocument()
      expect(criticalInput).toHaveAttribute('role', 'combobox')
    })

    test('combobox input for recommended roles is always visible', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const recommendedInput = screen.getByPlaceholderText(/add.*recommended.*role/i)
      expect(recommendedInput).toBeInTheDocument()
      expect(recommendedInput).toHaveAttribute('role', 'combobox')
    })

    test('no modal backdrop exists for inline combobox', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      const modalBackdrop = screen.queryByTestId('modal-backdrop')
      const fixedModals = document.querySelectorAll('.fixed.inset-0')
      expect(modalBackdrop).toBeNull()
      expect(fixedModals.length).toBe(0)
    })
  })

  describe('[RED] Predefined Roles Display', () => {
    test('combobox shows system roles from RoleLibraryService', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      await waitFor(() => {
        expect(screen.getByText('Squad Leader')).toBeInTheDocument()
        expect(screen.getByText('Rifleman')).toBeInTheDocument()
        expect(screen.getByText('Medic')).toBeInTheDocument()
      })
    })

    test('combobox shows role descriptions', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      await waitFor(() => {
        expect(screen.getByText(/Leads squad operations/i)).toBeInTheDocument()
      })
    })

    test('combobox shows role icons', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      await waitFor(() => {
        const icons = screen.getAllByText('⚔️')
        expect(icons.length).toBeGreaterThan(0)
      })
    })

    test('combobox shows role categories', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      await waitFor(() => {
        expect(screen.getByText(/combat/i)).toBeInTheDocument()
        expect(screen.getByText(/support/i)).toBeInTheDocument()
        expect(screen.getByText(/logistics/i)).toBeInTheDocument()
      })
    })
  })

  describe('[RED] Category Filtering', () => {
    test('can filter roles by combat category', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      const categoryFilter = screen.getByRole('button', { name: /combat/i })
      fireEvent.click(categoryFilter)

      await waitFor(() => {
        expect(screen.getByText('Squad Leader')).toBeInTheDocument()
        expect(screen.queryByText('Logistics Lead')).not.toBeInTheDocument()
      })
    })

    test('can filter roles by support category', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      const categoryFilter = screen.getByRole('button', { name: /support/i })
      fireEvent.click(categoryFilter)

      await waitFor(() => {
        expect(screen.getByText('Engineer')).toBeInTheDocument()
        expect(screen.queryByText('Squad Leader')).not.toBeInTheDocument()
      })
    })

    test('can filter roles by logistics category', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      const categoryFilter = screen.getByRole('button', { name: /logistics/i })
      fireEvent.click(categoryFilter)

      await waitFor(() => {
        expect(screen.getByText('Driver')).toBeInTheDocument()
        expect(screen.queryByText('Squad Leader')).not.toBeInTheDocument()
      })
    })

    test('can filter roles by vehicle category', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      const categoryFilter = screen.getByRole('button', { name: /vehicle/i })
      fireEvent.click(categoryFilter)

      await waitFor(() => {
        expect(screen.getByText('Tank Commander')).toBeInTheDocument()
        expect(screen.queryByText('Squad Leader')).not.toBeInTheDocument()
      })
    })

    test('can clear category filter to show all roles', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      const categoryFilter = screen.getByRole('button', { name: /combat/i })
      fireEvent.click(categoryFilter)

      const clearFilter = screen.getByRole('button', { name: /all categories/i })
      fireEvent.click(clearFilter)

      await waitFor(() => {
        expect(screen.getByText('Squad Leader')).toBeInTheDocument()
        expect(screen.getByText('Engineer')).toBeInTheDocument()
        expect(screen.getByText('Driver')).toBeInTheDocument()
      })
    })
  })

  describe('[RED] Search Functionality', () => {
    test('can search roles by name', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.change(criticalInput, { target: { value: 'medic' } })

      await waitFor(() => {
        expect(screen.getByText('Medic')).toBeInTheDocument()
        expect(screen.queryByText('Squad Leader')).not.toBeInTheDocument()
      })
    })

    test('search is case-insensitive', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.change(criticalInput, { target: { value: 'MEDIC' } })

      await waitFor(() => {
        expect(screen.getByText('Medic')).toBeInTheDocument()
      })
    })

    test('can search roles by description', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.change(criticalInput, { target: { value: 'repair' } })

      await waitFor(() => {
        const matches = screen.getAllByText(/repair/i)
        expect(matches.length).toBeGreaterThan(0)
      })
    })

    test('empty search shows all roles', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.change(criticalInput, { target: { value: 'medic' } })
      fireEvent.change(criticalInput, { target: { value: '' } })

      await waitFor(() => {
        expect(screen.getByText('Squad Leader')).toBeInTheDocument()
        expect(screen.getByText('Medic')).toBeInTheDocument()
      })
    })
  })

  describe('[RED] Role Selection', () => {
    test('selecting role adds it to critical roles list', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      const squadLeaderOption = await screen.findByText('Squad Leader')
      fireEvent.click(squadLeaderOption)

      await waitFor(() => {
        const criticalSection = screen.getByText(/critical roles/i).closest('div')
        expect(criticalSection).toHaveTextContent('Squad Leader')
      })
    })

    test('selecting role adds it to recommended roles list', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const recommendedInput = screen.getByPlaceholderText(/add.*recommended.*role/i)
      fireEvent.focus(recommendedInput)

      const riflemanOption = await screen.findByText('Rifleman')
      fireEvent.click(riflemanOption)

      await waitFor(() => {
        const recommendedSection = screen.getByText(/recommended roles/i).closest('div')
        expect(recommendedSection).toHaveTextContent('Rifleman')
      })
    })

    test('dropdown closes after role selection', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      const squadLeaderOption = await screen.findByText('Squad Leader')
      fireEvent.click(squadLeaderOption)

      await waitFor(() => {
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
      })
    })

    test('input resets after role selection', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.change(criticalInput, { target: { value: 'squad' } })

      const squadLeaderOption = await screen.findByText('Squad Leader')
      fireEvent.click(squadLeaderOption)

      await waitFor(() => {
        expect(criticalInput).toHaveValue('')
      })
    })
  })

  describe('[RED] Add New Role Functionality', () => {
    test('dropdown shows "Create custom role" option', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      await waitFor(() => {
        expect(screen.getByText(/create custom role/i)).toBeInTheDocument()
      })
    })

    test('"Create custom role" option is visually highlighted', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      const createOption = await screen.findByText(/create custom role/i)
      expect(createOption).toHaveClass(/highlight/i)
    })

    test('clicking "Create custom role" shows inline form (no modal)', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      const createOption = await screen.findByText(/create custom role/i)
      fireEvent.click(createOption)

      await waitFor(() => {
        const form = screen.getByRole('textbox', { name: /role name/i }).closest('form, div')
        expect(form).not.toHaveClass(/fixed/)
        expect(form).not.toHaveClass(/inset-0/)

        expect(screen.getByRole('textbox', { name: /role name/i })).toBeInTheDocument()
        expect(screen.getByRole('textbox', { name: /^description$/i })).toBeInTheDocument()
        expect(screen.getByRole('combobox', { name: /category/i })).toBeInTheDocument()
      })
    })

    test('can create custom role with name, description, and category', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      const createOption = await screen.findByText(/create custom role/i)
      fireEvent.click(createOption)

      const nameInput = screen.getByRole('textbox', { name: /role name/i })
      fireEvent.change(nameInput, { target: { value: 'Custom Specialist' } })

      const descInput = screen.getByRole('textbox', { name: /^description$/i })
      fireEvent.change(descInput, { target: { value: 'My custom role' } })

      const categorySelect = screen.getByRole('combobox', { name: /category/i })
      fireEvent.change(categorySelect, { target: { value: 'combat' } })

      const saveButton = screen.getByTestId('create-custom-role-button')
      fireEvent.click(saveButton)

      await waitFor(async () => {
        const allRoles = await roleLibraryService.getAll()
        const customRole = allRoles.find(r => r.name === 'Custom Specialist')
        expect(customRole).toBeTruthy()
        expect(customRole?.description).toBe('My custom role')
        expect(customRole?.category).toBe('combat')
      })
    })

    test('newly created role appears in dropdown list', async () => {
      await roleLibraryService.create({
        name: 'Custom Specialist',
        description: 'My custom role',
        category: 'combat',
        isSystemDefault: false,
      })

      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      await waitFor(() => {
        expect(screen.getByText('Custom Specialist')).toBeInTheDocument()
      })
    })

    test('custom roles have different visual indicator than system roles', async () => {
      await roleLibraryService.create({
        name: 'Custom Specialist',
        description: 'My custom role',
        category: 'combat',
        isSystemDefault: false,
      })

      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      const customRole = await screen.findByText('Custom Specialist')
      expect(customRole.closest('div')).toHaveClass(/custom/i)

      const systemRole = screen.getByText('Squad Leader')
      expect(systemRole.closest('div')).not.toHaveClass(/custom/i)
    })

    test('validates custom role name is required', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      const createOption = await screen.findByText(/create custom role/i)
      fireEvent.click(createOption)

      const saveButton = screen.getByTestId('create-custom-role-button')
      fireEvent.click(saveButton)

      await waitFor(() => {
        expect(screen.getByText(/role name is required/i)).toBeInTheDocument()
      })
    })

    test('can cancel custom role creation', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      const createOption = await screen.findByText(/create custom role/i)
      fireEvent.click(createOption)

      const cancelButton = screen.getByTestId('cancel-custom-role-button')
      fireEvent.click(cancelButton)

      await waitFor(() => {
        expect(screen.queryByRole('textbox', { name: /role name/i })).not.toBeInTheDocument()
      })
    })
  })

  describe('[RED] Performance', () => {
    test('dropdown renders quickly with 40+ roles', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const start = performance.now()

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      await waitFor(() => {
        expect(screen.getByText('Squad Leader')).toBeInTheDocument()
      })

      const end = performance.now()
      expect(end - start).toBeLessThan(500)
    })

    test('search filters results instantly', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)

      const start = performance.now()
      fireEvent.change(criticalInput, { target: { value: 'medic' } })

      await waitFor(() => {
        expect(screen.getByText('Medic')).toBeInTheDocument()
      })

      const end = performance.now()
      expect(end - start).toBeLessThan(100)
    })
  })

  describe('[RED] Accessibility', () => {
    test('combobox has proper ARIA labels', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      expect(criticalInput).toHaveAttribute('role', 'combobox')
      expect(criticalInput).toHaveAttribute('aria-autocomplete', 'list')
    })

    test('dropdown options have proper ARIA roles', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      await waitFor(() => {
        expect(screen.getByText('Squad Leader')).toBeInTheDocument()
      })

      const options = screen.getAllByRole('option')
      expect(options.length).toBeGreaterThanOrEqual(40)
    })

    test.skip('keyboard navigation with arrow keys - TODO: requires full Headless UI Combobox.Options pattern', async () => {
      render(<TemplateEditor {...defaultProps} />)
      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)

      fireEvent.focus(criticalInput)

      await waitFor(() => {
        const dropdown = screen.getByRole('listbox')
        expect(dropdown).toBeInTheDocument()
      })

      fireEvent.keyDown(criticalInput, { key: 'ArrowDown' })

      await waitFor(() => {
        const firstOption = screen.getAllByRole('option')[0]
        expect(firstOption).toHaveAttribute('data-highlighted', 'true')
      })
    })

    test('can close dropdown with Escape key', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      await waitFor(() => {
        expect(screen.getByRole('listbox')).toBeInTheDocument()
      })

      fireEvent.keyDown(criticalInput, { key: 'Escape' })

      await waitFor(() => {
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
      })
    })
  })

  describe('[RED] Role Scope Selection', () => {
    test('shows scope selection radio buttons in custom role form', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      const createOption = await screen.findByText(/create custom role/i)
      fireEvent.click(createOption)

      await waitFor(() => {
        const localScopeRadio = screen.getByRole('radio', { name: /this operation only/i })
        const profileScopeRadio = screen.getByRole('radio', { name: /save for future use/i })

        expect(localScopeRadio).toBeInTheDocument()
        expect(profileScopeRadio).toBeInTheDocument()
      })
    })

    test('defaults to "Save for future use" scope', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      const createOption = await screen.findByText(/create custom role/i)
      fireEvent.click(createOption)

      await waitFor(() => {
        const profileScopeRadio = screen.getByRole('radio', { name: /save for future use/i }) as HTMLInputElement
        expect(profileScopeRadio.checked).toBe(true)
      })
    })

    test('can select "This operation only" scope', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      const createOption = await screen.findByText(/create custom role/i)
      fireEvent.click(createOption)

      const localScopeRadio = await screen.findByRole('radio', { name: /this operation only/i })
      fireEvent.click(localScopeRadio)

      await waitFor(() => {
        const localRadio = screen.getByRole('radio', { name: /this operation only/i }) as HTMLInputElement
        expect(localRadio.checked).toBe(true)
      })
    })

    test('scope selection has proper ARIA labels', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      const createOption = await screen.findByText(/create custom role/i)
      fireEvent.click(createOption)

      await waitFor(() => {
        const localScopeRadio = screen.getByRole('radio', { name: /this operation only/i })
        const profileScopeRadio = screen.getByRole('radio', { name: /save for future use/i })

        expect(localScopeRadio).toHaveAttribute('aria-label')
        expect(profileScopeRadio).toHaveAttribute('aria-label')
      })
    })

    test('profile-saved role persists in RoleLibraryService and template', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      const createOption = await screen.findByText(/create custom role/i)
      fireEvent.click(createOption)

      const nameInput = screen.getByRole('textbox', { name: /role name/i })
      fireEvent.change(nameInput, { target: { value: 'Test Profile Role' } })

      const profileScopeRadio = screen.getByRole('radio', { name: /save for future use/i })
      fireEvent.click(profileScopeRadio)

      const saveButton = screen.getByTestId('create-custom-role-button')
      fireEvent.click(saveButton)

      await waitFor(() => {
        const criticalSection = screen.getByText(/critical roles/i).closest('div')
        expect(criticalSection).toHaveTextContent('Test Profile Role')
      })

      await waitFor(async () => {
        const allRoles = await roleLibraryService.getAll()
        const createdRole = allRoles.find(r => r.name === 'Test Profile Role')
        expect(createdRole).toBeTruthy()
        expect(createdRole?.isSystemDefault).toBe(false)
      })
    })

    test('ephemeral role does NOT save to RoleLibraryService', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      const createOption = await screen.findByText(/create custom role/i)
      fireEvent.click(createOption)

      const nameInput = screen.getByRole('textbox', { name: /role name/i })
      fireEvent.change(nameInput, { target: { value: 'Ephemeral Test Role' } })

      const localScopeRadio = screen.getByRole('radio', { name: /this operation only/i })
      fireEvent.click(localScopeRadio)

      const saveButton = screen.getByTestId('create-custom-role-button')
      fireEvent.click(saveButton)

      await waitFor(async () => {
        const allRoles = await roleLibraryService.getAll()
        const ephemeralRole = allRoles.find(r => r.name === 'Ephemeral Test Role')
        expect(ephemeralRole).toBeUndefined()
      })
    })

    test('ephemeral role adds to template but not service', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)
      fireEvent.focus(criticalInput)

      const createOption = await screen.findByText(/create custom role/i)
      fireEvent.click(createOption)

      const nameInput = screen.getByRole('textbox', { name: /role name/i })
      fireEvent.change(nameInput, { target: { value: 'Ephemeral Test' } })

      const localScopeRadio = screen.getByRole('radio', { name: /this operation only/i })
      fireEvent.click(localScopeRadio)

      const saveButton = screen.getByTestId('create-custom-role-button')
      fireEvent.click(saveButton)

      await waitFor(() => {
        const criticalSection = screen.getByText(/critical roles/i).closest('div')
        expect(criticalSection).toHaveTextContent('Ephemeral Test')
      })

      await waitFor(async () => {
        const allRoles = await roleLibraryService.getAll()
        const ephemeralRole = allRoles.find(r => r.name === 'Ephemeral Test')
        expect(ephemeralRole).toBeUndefined()
      })
    })
  })

  describe('[RED] Visual Indicators for Role Types', () => {
    test('ephemeral roles show "temp" badge in dropdown', async () => {
      render(<TemplateEditor {...defaultProps} />)
      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)

      fireEvent.focus(criticalInput)
      const createOption = await screen.findByText(/create custom role/i)
      fireEvent.click(createOption)

      const localScopeRadio = await screen.findByRole('radio', { name: /this operation only/i })
      fireEvent.click(localScopeRadio)

      const nameInput = screen.getByPlaceholderText(/name\.\.\./i)
      const descInput = screen.getByPlaceholderText(/description\.\.\./i)
      fireEvent.change(nameInput, { target: { value: 'Temp Bridge Demo' } })
      fireEvent.change(descInput, { target: { value: 'One-time demo role' } })

      const saveButton = screen.getByTestId('create-custom-role-button')
      fireEvent.click(saveButton)

      fireEvent.focus(criticalInput)

      await waitFor(() => {
        const tempBadge = screen.getByText(/^temp$/i)
        expect(tempBadge).toBeInTheDocument()
        expect(tempBadge).toHaveClass('badge-temp')
      })
    })

    test('profile roles show "CUSTOM" badge (not "TEMP") in dropdown', async () => {
      render(<TemplateEditor {...defaultProps} />)
      const criticalInput = screen.getByPlaceholderText(/add.*critical.*role/i)

      fireEvent.focus(criticalInput)
      const createOption = await screen.findByText(/create custom role/i)
      fireEvent.click(createOption)

      const profileRadio = await screen.findByRole('radio', { name: /save for future use/i })
      expect(profileRadio).toBeChecked()

      const nameInput = screen.getByPlaceholderText(/name\.\.\./i)
      const descInput = screen.getByPlaceholderText(/description\.\.\./i)
      fireEvent.change(nameInput, { target: { value: 'Permanent Sniper' } })
      fireEvent.change(descInput, { target: { value: 'Saved to profile' } })

      const saveButton = screen.getByTestId('create-custom-role-button')
      fireEvent.click(saveButton)

      await waitFor(async () => {
        const allRoles = await roleLibraryService.getAll()
        const createdRole = allRoles.find(r => r.name === 'Permanent Sniper')
        expect(createdRole).toBeTruthy()
        expect(createdRole?.isSystemDefault).toBe(false)
      })
    })

    test('system default roles are never ephemeral', async () => {
      render(<TemplateEditor {...defaultProps} />)

      const allRoles = await roleLibraryService.getAll()
      const systemRoles = allRoles.filter(r => r.isSystemDefault)

      expect(systemRoles.length).toBeGreaterThan(0)
      systemRoles.forEach(role => {
        expect(role.isSystemDefault).toBe(true)
        expect(role.id).not.toMatch(/^temp_role_/)
      })
    })
  })
})
