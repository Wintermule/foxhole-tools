/**
 * AutoAssignPreview Component Tests
 *
 * TDD: RED phase - Writing tests before implementation
 * Tests the preview modal that shows proposed auto-assignments
 * with reasoning, warnings, and accept/reject functionality
 */

import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import { AutoAssignPreview } from '../AutoAssignPreview'
import type { Participant, Squad } from '../SquadManagementTab'

describe('AutoAssignPreview', () => {
  // Mock data
  const mockParticipants: Participant[] = [
    {
      id: 'p1',
      discordName: 'GhostWolf#1234',
      status: 'confirmed',
      role: 'Squad Leader',
      preferredRoles: ['Squad Leader', 'Infantry', 'Medic'],
      experience: 850,
      foxholeRank: 'Captain',
      commendCount: 450,
      isSquadLeader: false,
      voiceStatus: 'connected',
    },
    {
      id: 'p2',
      discordName: 'IronEagle#5678',
      status: 'confirmed',
      role: 'Medic',
      preferredRoles: ['Medic', 'Infantry'],
      experience: 320,
      foxholeRank: 'Sergeant',
      commendCount: 75,
      isSquadLeader: false,
      voiceStatus: 'disconnected',
    },
    {
      id: 'p3',
      discordName: 'StormBlade#9012',
      status: 'confirmed',
      role: 'Infantry',
      preferredRoles: ['Infantry'],
      experience: 150,
      foxholeRank: 'Private',
      commendCount: 5,
      isSquadLeader: false,
      voiceStatus: 'disconnected',
    },
  ]

  const mockSquads: Squad[] = [
    {
      id: 1,
      name: 'Alpha Squad',
      slots: [
        { id: 's1', participantId: null, role: 'Squad Leader', isCritical: true },
        { id: 's2', participantId: null, role: 'Medic', isCritical: true },
        { id: 's3', participantId: null, role: 'Infantry', isCritical: false },
      ],
      fillerSlots: [],
    },
    {
      id: 2,
      name: 'Bravo Squad',
      slots: [
        { id: 's4', participantId: null, role: 'Squad Leader', isCritical: true },
        { id: 's5', participantId: null, role: 'Anti-Tank', isCritical: true },
      ],
      fillerSlots: [],
    },
  ]

  const mockAssignments = [
    {
      participant: mockParticipants[0],
      squad: mockSquads[0],
      slot: mockSquads[0].slots[0],
      score: 95,
      reasoning: [
        'Primary role match (Squad Leader)',
        'High rank (Captain - 450 commends)',
        'High experience (850)',
        'Critical slot priority',
      ],
    },
    {
      participant: mockParticipants[1],
      squad: mockSquads[0],
      slot: mockSquads[0].slots[1],
      score: 88,
      reasoning: [
        'Primary role match (Medic)',
        'Mid rank (Sergeant - 75 commends)',
        'Critical slot priority',
      ],
    },
    {
      participant: mockParticipants[2],
      squad: mockSquads[0],
      slot: mockSquads[0].slots[2],
      score: 45,
      reasoning: [
        'Primary role match (Infantry)',
        'Low rank (Private - 5 commends)',
        'Non-critical slot',
      ],
    },
  ]

  const mockWarnings = [
    '1 critical slot remains unfilled (Bravo Squad Leader)',
    '1 Anti-Tank position not filled - operation capability reduced',
  ]

  const defaultProps = {
    isOpen: true,
    assignments: mockAssignments,
    warnings: mockWarnings,
    onAccept: jest.fn(),
    onReject: jest.fn(),
    onEdit: jest.fn(),
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Modal Display', () => {
    it('should render the modal when isOpen is true', () => {
      render(<AutoAssignPreview {...defaultProps} />)
      expect(screen.getByRole('dialog')).toBeInTheDocument()
      expect(screen.getByText('Auto-Assign Preview')).toBeInTheDocument()
    })

    it('should not render when isOpen is false', () => {
      render(<AutoAssignPreview {...defaultProps} isOpen={false} />)
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('should display assignment statistics', () => {
      render(<AutoAssignPreview {...defaultProps} />)
      expect(screen.getByText(/3 participants will be assigned/)).toBeInTheDocument()
      expect(screen.getByText(/2 critical slots filled/)).toBeInTheDocument()
    })
  })

  describe('Assignment Display', () => {
    it('should display all proposed assignments', () => {
      render(<AutoAssignPreview {...defaultProps} />)

      expect(screen.getByText('GhostWolf#1234')).toBeInTheDocument()
      expect(screen.getByText('→ Alpha Squad: Squad Leader')).toBeInTheDocument()
      expect(screen.getByText('Score: 95')).toBeInTheDocument()

      expect(screen.getByText('IronEagle#5678')).toBeInTheDocument()
      expect(screen.getByText('→ Alpha Squad: Medic')).toBeInTheDocument()

      expect(screen.getByText('StormBlade#9012')).toBeInTheDocument()
    })

    it('should display reasoning for each assignment', () => {
      render(<AutoAssignPreview {...defaultProps} />)

      expect(screen.getByText(/Primary role match \(Squad Leader\)/)).toBeInTheDocument()
      expect(screen.getByText(/High rank \(Captain - 450 commends\)/)).toBeInTheDocument()
      expect(screen.getByText(/High experience \(850\)/)).toBeInTheDocument()
    })

    it('should show rank badges for each participant', () => {
      render(<AutoAssignPreview {...defaultProps} />)

      expect(screen.getByText('⭐⭐⭐⭐⭐')).toBeInTheDocument() // Captain
      expect(screen.getByText('⭐⭐⭐')).toBeInTheDocument() // Sergeant
      expect(screen.getByText('⭐')).toBeInTheDocument() // Private
    })

    it('should highlight high-scoring assignments', () => {
      render(<AutoAssignPreview {...defaultProps} />)

      const highScoreAssignment = screen.getByTestId('assignment-p1')
      expect(highScoreAssignment).toHaveClass('high-score')

      const lowScoreAssignment = screen.getByTestId('assignment-p3')
      expect(lowScoreAssignment).toHaveClass('low-score')
    })
  })

  describe('Warnings Display', () => {
    it('should display all warnings prominently', () => {
      render(<AutoAssignPreview {...defaultProps} />)

      const warningSection = screen.getByTestId('warnings-section')
      expect(warningSection).toHaveClass('warning-banner')

      expect(screen.getByText(/1 critical slot remains unfilled/)).toBeInTheDocument()
      expect(screen.getByText(/Anti-Tank position not filled/)).toBeInTheDocument()
    })

    it('should show warning icon for each warning', () => {
      render(<AutoAssignPreview {...defaultProps} />)

      const warningIcons = screen.getAllByText('⚠️')
      expect(warningIcons).toHaveLength(2)
    })

    it('should not show warnings section if no warnings', () => {
      render(<AutoAssignPreview {...defaultProps} warnings={[]} />)
      expect(screen.queryByTestId('warnings-section')).not.toBeInTheDocument()
    })
  })

  describe('User Actions', () => {
    it('should call onAccept when Accept button is clicked', async () => {
      render(<AutoAssignPreview {...defaultProps} />)

      const acceptButton = screen.getByRole('button', { name: /Accept & Apply/i })
      fireEvent.click(acceptButton)

      await waitFor(() => {
        expect(defaultProps.onAccept).toHaveBeenCalledTimes(1)
        expect(defaultProps.onAccept).toHaveBeenCalledWith(mockAssignments)
      })
    })

    it('should call onReject when Cancel button is clicked', async () => {
      render(<AutoAssignPreview {...defaultProps} />)

      const cancelButton = screen.getByRole('button', { name: /Cancel/i })
      fireEvent.click(cancelButton)

      await waitFor(() => {
        expect(defaultProps.onReject).toHaveBeenCalledTimes(1)
      })
    })

    it('should call onEdit when Edit button is clicked', async () => {
      render(<AutoAssignPreview {...defaultProps} />)

      const editButton = screen.getByRole('button', { name: /Edit Manually/i })
      fireEvent.click(editButton)

      await waitFor(() => {
        expect(defaultProps.onEdit).toHaveBeenCalledTimes(1)
        expect(defaultProps.onEdit).toHaveBeenCalledWith(mockAssignments)
      })
    })

    it('should close modal on Escape key press', async () => {
      render(<AutoAssignPreview {...defaultProps} />)

      fireEvent.keyDown(document, { key: 'Escape' })

      await waitFor(() => {
        expect(defaultProps.onReject).toHaveBeenCalledTimes(1)
      })
    })
  })

  describe('Visual Scoring', () => {
    it('should color-code assignments by score', () => {
      render(<AutoAssignPreview {...defaultProps} />)

      const assignments = screen.getAllByTestId(/^assignment-/)

      // Score 95 - green
      expect(assignments[0]).toHaveStyle({ borderColor: 'rgb(34, 197, 94)' })

      // Score 88 - green
      expect(assignments[1]).toHaveStyle({ borderColor: 'rgb(34, 197, 94)' })

      // Score 45 - yellow
      expect(assignments[2]).toHaveStyle({ borderColor: 'rgb(250, 204, 21)' })
    })

    it('should show confidence percentage for each assignment', () => {
      render(<AutoAssignPreview {...defaultProps} />)

      expect(screen.getByText('95% confidence')).toBeInTheDocument()
      expect(screen.getByText('88% confidence')).toBeInTheDocument()
      expect(screen.getByText('45% confidence')).toBeInTheDocument()
    })
  })

  describe('Accessibility', () => {
    it('should have proper ARIA attributes', () => {
      render(<AutoAssignPreview {...defaultProps} />)

      const dialog = screen.getByRole('dialog')
      expect(dialog).toHaveAttribute('aria-labelledby', 'auto-assign-preview-title')
      expect(dialog).toHaveAttribute('aria-describedby', 'auto-assign-preview-description')
    })

    it('should focus on Accept button when modal opens', () => {
      render(<AutoAssignPreview {...defaultProps} />)

      const acceptButton = screen.getByRole('button', { name: /Accept & Apply/i })
      expect(acceptButton).toHaveFocus()
    })

    it('should trap focus within modal', () => {
      render(<AutoAssignPreview {...defaultProps} />)

      const buttons = screen.getAllByRole('button')
      const firstButton = buttons[0]
      const lastButton = buttons[buttons.length - 1]

      // Tab from last element should go to first
      lastButton.focus()
      fireEvent.keyDown(document, { key: 'Tab' })
      expect(firstButton).toHaveFocus()
    })
  })

  describe('Empty State', () => {
    it('should handle empty assignments gracefully', () => {
      render(<AutoAssignPreview {...defaultProps} assignments={[]} />)

      expect(screen.getByText('No assignments to preview')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /Cancel/i })).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: /Accept/i })).not.toBeInTheDocument()
    })
  })

  describe('Performance', () => {
    it('should handle large assignment lists efficiently', () => {
      const largeAssignments = Array.from({ length: 50 }, (_, i) => ({
        ...mockAssignments[0],
        participant: { ...mockParticipants[0], id: `p${i}`, discordName: `User${i}#0000` },
      }))

      const { container } = render(
        <AutoAssignPreview {...defaultProps} assignments={largeAssignments} />
      )

      // Should use virtualization for large lists
      expect(container.querySelector('[data-virtualized]')).toBeInTheDocument()
    })
  })
})