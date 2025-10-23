import React from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TemplateEditor } from '../TemplateEditor';
import type { SquadTemplate, TemplateRole } from '../types';

describe('TemplateEditor - Universal CMS Tool', () => {
  const mockOnSave = jest.fn();
  const mockOnCancel = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Admin Mode - System Default Templates', () => {
    test('renders in system-default mode for admins', () => {
      render(
        <TemplateEditor
          mode="system-default"
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      );

      expect(screen.getByText(/create system default template/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/template name/i)).toBeInTheDocument();
    });

    test('admin can create system default template with critical roles', async () => {
      const user = userEvent.setup();
      render(
        <TemplateEditor
          mode="system-default"
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      );

      await user.type(screen.getByLabelText(/template name/i), 'Infantry Assault');
      await user.type(screen.getByLabelText(/template description/i), 'Standard assault squad');

      await user.click(screen.getByText(/add critical role/i));

      const roleDialog = screen.getByRole('dialog');
      await user.type(within(roleDialog).getByLabelText(/role name/i), 'Squad Leader');
      await user.type(
        within(roleDialog).getByLabelText(/role description/i),
        'Leads the squad and coordinates with command'
      );
      await user.click(within(roleDialog).getByText(/save role/i));

      await user.click(screen.getByRole('button', { name: /^(save|publish)$/i }));

      expect(mockOnSave).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Infantry Assault',
          description: 'Standard assault squad',
          criticalRoles: expect.arrayContaining([
            expect.objectContaining({
              roleType: 'Squad Leader',
              description: 'Leads the squad and coordinates with command',
              priority: 'critical',
            }),
          ]),
          visibility: 'public',
          isSystemDefault: true,
        })
      );
    });

    test('system default templates are always public visibility', async () => {
      const user = userEvent.setup();
      render(
        <TemplateEditor
          mode="system-default"
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      );

      await user.type(screen.getByLabelText(/template name/i), 'Defense Template');
      await user.click(screen.getByRole('button', { name: /^(save|publish)$/i }));

      expect(mockOnSave).toHaveBeenCalledWith(
        expect.objectContaining({
          visibility: 'public',
          isSystemDefault: true,
        })
      );

      expect(screen.queryByLabelText(/visibility/i)).not.toBeInTheDocument();
    });
  });

  describe('Op Commander Mode - Custom Templates', () => {
    test('renders in custom mode for op commanders', () => {
      render(
        <TemplateEditor
          mode="custom"
          userContext={{
            userId: 'user-1',
            regimentId: 'regiment-1',
            isRegimentLeader: false,
          }}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      );

      expect(screen.getByText(/create custom template/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/visibility/i)).toBeInTheDocument();
    });

    test('op commander can create custom template', async () => {
      const user = userEvent.setup();
      render(
        <TemplateEditor
          mode="custom"
          userContext={{
            userId: 'user-1',
            regimentId: 'regiment-1',
            isRegimentLeader: false,
          }}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      );

      await user.type(screen.getByLabelText(/template name/i), 'My Custom Squad');
      await user.type(screen.getByLabelText(/template description/i), 'Specialized for night ops');

      await user.selectOptions(screen.getByLabelText(/visibility/i), 'private');

      await user.click(screen.getByRole('button', { name: /^(save|publish)$/i }));

      expect(mockOnSave).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'My Custom Squad',
          visibility: 'private',
          isSystemDefault: false,
          tenantId: 'regiment-1',
          createdBy: 'user-1',
        })
      );
    });

    test('regiment leader can share template with regiment', async () => {
      const user = userEvent.setup();
      render(
        <TemplateEditor
          mode="custom"
          userContext={{
            userId: 'user-1',
            regimentId: 'regiment-1',
            isRegimentLeader: true,
          }}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      );

      await user.type(screen.getByLabelText(/template name/i), 'Regiment Standard');
      await user.selectOptions(screen.getByLabelText(/visibility/i), 'regiment');

      await user.click(screen.getByRole('button', { name: /^(save|publish)$/i }));

      expect(mockOnSave).toHaveBeenCalledWith(
        expect.objectContaining({
          visibility: 'regiment',
        })
      );
    });

    test('non-regiment-leader cannot share with regiment', async () => {
      render(
        <TemplateEditor
          mode="custom"
          userContext={{
            userId: 'user-1',
            regimentId: 'regiment-1',
            isRegimentLeader: false,
          }}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      );

      const visibilityDropdown = screen.getByLabelText(/visibility/i);
      const options = within(visibilityDropdown).getAllByRole('option');

      expect(options.map(opt => opt.textContent)).not.toContain('Regiment');
    });
  });

  describe('Role Management - Critical, Recommended, Filler', () => {
    test('supports adding critical roles', async () => {
      const user = userEvent.setup();
      render(
        <TemplateEditor
          mode="custom"
          userContext={{ userId: 'user-1', regimentId: 'regiment-1', isRegimentLeader: false }}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      );

      await user.click(screen.getByText(/add critical role/i));

      const dialog = screen.getByRole('dialog');
      await user.type(within(dialog).getByLabelText(/role name/i), 'Medic');
      await user.type(within(dialog).getByLabelText(/role description/i), 'Provides medical support');

      expect(within(dialog).getByLabelText(/priority/i)).toHaveValue('critical');

      await user.click(within(dialog).getByText(/save role/i));

      expect(screen.getByText('Medic')).toBeInTheDocument();
      const roleCard = screen.getByText('Medic').closest('[data-testid="role-card"]');
      expect(within(roleCard!).getByTestId('role-priority')).toHaveTextContent('Critical');
    });

    test('supports adding recommended roles', async () => {
      const user = userEvent.setup();
      render(
        <TemplateEditor
          mode="custom"
          userContext={{ userId: 'user-1', regimentId: 'regiment-1', isRegimentLeader: false }}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      );

      await user.click(screen.getByText(/add recommended role/i));

      const dialog = screen.getByRole('dialog');
      await user.type(within(dialog).getByLabelText(/role name/i), 'Machine Gunner');
      expect(within(dialog).getByLabelText(/priority/i)).toHaveValue('recommended');

      await user.click(within(dialog).getByText(/save role/i));

      expect(screen.getByText('Machine Gunner')).toBeInTheDocument();
      const roleCard = screen.getByText('Machine Gunner').closest('[data-testid="role-card"]');
      expect(within(roleCard!).getByTestId('role-priority')).toHaveTextContent('Recommended');
    });

    test('supports unlimited filler role - no max slots', async () => {
      const user = userEvent.setup();
      render(
        <TemplateEditor
          mode="custom"
          userContext={{ userId: 'user-1', regimentId: 'regiment-1', isRegimentLeader: false }}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      );

      await user.type(screen.getByLabelText(/filler role name/i), 'Rifleman');
      await user.type(screen.getByLabelText(/filler role description/i), 'Standard infantry');

      expect(screen.queryByLabelText(/max slots/i)).not.toBeInTheDocument();

      expect(screen.getByTestId('filler-unlimited')).toHaveTextContent('Unlimited');

      await user.type(screen.getByLabelText(/template name/i), 'Test Template');
      await user.click(screen.getByRole('button', { name: /^(save|publish)$/i }));

      expect(mockOnSave).toHaveBeenCalledWith(
        expect.objectContaining({
          fillerRole: {
            roleType: 'Rifleman',
            description: 'Standard infantry',
          },
        })
      );
    });

    test('allows editing existing roles', async () => {
      const user = userEvent.setup();
      const existingTemplate: Partial<SquadTemplate> = {
        name: 'Existing Template',
        criticalRoles: [
          {
            id: 'role-1',
            roleType: 'Squad Leader',
            description: 'Old description',
            priority: 'critical',
          },
        ],
        recommendedRoles: [],
        fillerRole: {
          roleType: 'Infantry',
          description: 'Generic infantry',
        },
      };

      render(
        <TemplateEditor
          mode="custom"
          template={existingTemplate as SquadTemplate}
          userContext={{ userId: 'user-1', regimentId: 'regiment-1', isRegimentLeader: false }}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      );

      const roleCard = screen.getByText('Squad Leader').closest('[data-testid="role-card"]');
      await user.click(within(roleCard!).getByLabelText(/edit role/i));

      const dialog = screen.getByRole('dialog');
      const descriptionField = within(dialog).getByLabelText(/role description/i);
      await user.clear(descriptionField);
      await user.type(descriptionField, 'Updated description');

      await user.click(within(dialog).getByText(/save role/i));

      await user.click(screen.getByRole('button', { name: /^(save|publish)$/i }));

      expect(mockOnSave).toHaveBeenCalledWith(
        expect.objectContaining({
          criticalRoles: expect.arrayContaining([
            expect.objectContaining({
              roleType: 'Squad Leader',
              description: 'Updated description',
            }),
          ]),
        })
      );
    });

    test('allows removing roles', async () => {
      const user = userEvent.setup();
      const existingTemplate: Partial<SquadTemplate> = {
        name: 'Existing Template',
        criticalRoles: [
          {
            id: 'role-1',
            roleType: 'Squad Leader',
            description: 'Leads squad',
            priority: 'critical',
          },
          {
            id: 'role-2',
            roleType: 'Medic',
            description: 'Medical support',
            priority: 'critical',
          },
        ],
        recommendedRoles: [],
        fillerRole: { roleType: 'Infantry', description: 'Generic' },
      };

      render(
        <TemplateEditor
          mode="custom"
          template={existingTemplate as SquadTemplate}
          userContext={{ userId: 'user-1', regimentId: 'regiment-1', isRegimentLeader: false }}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      );

      const medicCard = screen.getByText('Medic').closest('[data-testid="role-card"]');
      await user.click(within(medicCard!).getByLabelText(/remove role/i));

      const confirmDialog = screen.getByRole('alertdialog');
      await user.click(within(confirmDialog).getByText(/confirm/i));

      expect(screen.queryByText('Medic')).not.toBeInTheDocument();
      expect(screen.getByText('Squad Leader')).toBeInTheDocument();
    });
  });

  describe('Squad Size Recommendations', () => {
    test('allows setting recommended min and optimal size (no max)', async () => {
      const user = userEvent.setup();
      render(
        <TemplateEditor
          mode="custom"
          userContext={{ userId: 'user-1', regimentId: 'regiment-1', isRegimentLeader: false }}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      );

      await user.type(screen.getByLabelText(/template name/i), 'Test Squad');

      await user.clear(screen.getByLabelText(/minimum size/i));
      await user.type(screen.getByLabelText(/minimum size/i), '5');

      await user.clear(screen.getByLabelText(/optimal size/i));
      await user.type(screen.getByLabelText(/optimal size/i), '8-12');

      expect(screen.queryByLabelText(/maximum size/i)).not.toBeInTheDocument();
      expect(screen.getByText('No maximum - Unlimited filler')).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: /^(save|publish)$/i }));

      expect(mockOnSave).toHaveBeenCalledWith(
        expect.objectContaining({
          recommendedMinSize: 5,
          recommendedOptimalSize: '8-12',
        })
      );
    });
  });

  describe('Validation', () => {
    test('requires template name', async () => {
      const user = userEvent.setup();
      render(
        <TemplateEditor
          mode="custom"
          userContext={{ userId: 'user-1', regimentId: 'regiment-1', isRegimentLeader: false }}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      );

      await user.click(screen.getByRole('button', { name: /^(save|publish)$/i }));

      expect(screen.getByText(/template name is required/i)).toBeInTheDocument();
      expect(mockOnSave).not.toHaveBeenCalled();
    });

    test('allows templates with no explicit roles (uses default filler)', async () => {
      const user = userEvent.setup();
      render(
        <TemplateEditor
          mode="custom"
          userContext={{ userId: 'user-1', regimentId: 'regiment-1', isRegimentLeader: false }}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      );

      await user.type(screen.getByLabelText(/template name/i), 'Minimal Template');

      await user.click(screen.getByRole('button', { name: /^(save|publish)$/i }));

      expect(mockOnSave).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Minimal Template',
          fillerRole: expect.objectContaining({
            roleType: 'Infantry',
          }),
        })
      );
    });
  });

  describe('Accessibility', () => {
    test('form is keyboard navigable', async () => {
      const user = userEvent.setup();
      render(
        <TemplateEditor
          mode="custom"
          userContext={{ userId: 'user-1', regimentId: 'regiment-1', isRegimentLeader: false }}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      );

      await user.tab();
      expect(screen.getByLabelText(/template name/i)).toHaveFocus();

      await user.tab();
      expect(screen.getByLabelText(/template description/i)).toHaveFocus();
    });

    test('role dialogs have proper ARIA labels', async () => {
      const user = userEvent.setup();
      render(
        <TemplateEditor
          mode="custom"
          userContext={{ userId: 'user-1', regimentId: 'regiment-1', isRegimentLeader: false }}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      );

      await user.click(screen.getByText(/add critical role/i));

      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAttribute('aria-labelledby', expect.stringContaining('role-dialog'));
    });
  });

  describe('Save States', () => {
    test('supports save as draft', async () => {
      const user = userEvent.setup();
      render(
        <TemplateEditor
          mode="custom"
          userContext={{ userId: 'user-1', regimentId: 'regiment-1', isRegimentLeader: false }}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      );

      await user.type(screen.getByLabelText(/template name/i), 'Draft Template');
      await user.click(screen.getByText(/save as draft/i));

      expect(mockOnSave).toHaveBeenCalledWith(
        expect.objectContaining({
          isDraft: true,
        })
      );
    });

    test('supports publish (final save)', async () => {
      const user = userEvent.setup();
      render(
        <TemplateEditor
          mode="custom"
          userContext={{ userId: 'user-1', regimentId: 'regiment-1', isRegimentLeader: false }}
          onSave={mockOnSave}
          onCancel={mockOnCancel}
        />
      );

      await user.type(screen.getByLabelText(/template name/i), 'Published Template');
      await user.click(screen.getByText(/^publish$/i));

      expect(mockOnSave).toHaveBeenCalledWith(
        expect.objectContaining({
          isDraft: false,
        })
      );
    });
  });
});
