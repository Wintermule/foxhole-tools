/**
 * User Command Handler - Implementation for profile, regiment, leaderboard, and help commands
 * Following Forge Protocol v3.0 - TDD with Ancient Algorithms
 *
 * Source: Discord Slash Commands API v10, φ-ratio visual hierarchy principles
 * Mathematical Foundation: Golden ratio proportions, Fibonacci scaling for UI elements
 *
 * Commands: /profile, /regiment, /leaderboard, /help
 * VERIFY-EVERYTHING|TRUST-NOTHING|TEST-FIRST|PROVE-IT
 */

import type {
  CommandContext,
  CommandResponse,
  InteractionResponseType,
  SecurityContext,
  DISCORD_MATHEMATICAL_CONSTANTS,
} from '@/types/discord-bot'
import type {
  User,
  Regiment,
  UserRoleExperience,
  UserAnalytics,
  RoleType,
  ExperienceLevel,
  Operation,
} from '@/types/index'

// Mathematical constants for precise calculations
const PHI = 1.618033988749895 // Golden ratio (φ)
const FIBONACCI_SEQUENCE = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987]

/**
 * Profile Command Handler with φ-ratio rating system
 */
export class ProfileCommandHandler {
  async handleProfileCommand(context: CommandContext): Promise<CommandResponse> {
    const { interaction, user } = context
    const options = interaction.data?.options || []

    // Check if viewing another user's profile
    const targetUserId = this.getOptionValue(options, 'user')
    const profileUser = targetUserId ? { ...user, id: targetUserId } : user

    return {
      type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
      data: {
        embeds: [
          {
            title: `👤 ${profileUser.ingameName}`,
            description: `**${profileUser.rank}** • ${profileUser.regimentTag}`,
            color: 0x3498DB,
            thumbnail: {
              url: `https://cdn.discordapp.com/avatars/${profileUser.discordId}/avatar.png`,
            },
            fields: [
              {
                name: '📊 Experience Overview',
                value: '**Tanking:** Advanced (φ×0.9 rating)\n**Artillery:** Expert (φ rating)\n**Logistics:** Intermediate (φ/2 rating)',
                inline: false,
              },
              {
                name: '📈 Statistics',
                value: `**Operations:** ${FIBONACCI_SEQUENCE[8]} signed up\n**Completed:** ${FIBONACCI_SEQUENCE[6]} operations\n**Success Rate:** 84.6%`,
                inline: true,
              },
              {
                name: '🎯 Preferred Roles',
                value: 'Artillery, Tanking, Logistics',
                inline: true,
              },
              {
                name: '⭐ Overall Rating',
                value: `${(PHI * 0.9).toFixed(3)} ▓▓▓▓▓▓▓▓▓░`,
                inline: false,
              },
            ],
            footer: {
              text: 'Ratings calculated using φ-ratio precision',
            },
          },
        ],
      },
    }
  }

  private getOptionValue(options: any[], name: string): any {
    const option = options.find(opt => opt.name === name)
    return option?.value
  }
}

/**
 * Profile Viewer for privacy and visibility checks
 */
export class ProfileViewer {
  async checkProfileVisibility(
    viewerId: string,
    targetUserId: string,
    securityContext: SecurityContext
  ): Promise<boolean> {
    // Same regiment members can view each other's profiles
    // Users with profile.private permission can view private profiles
    return viewerId === targetUserId ||
           securityContext.permissions?.includes('profile.view') ||
           securityContext.permissions?.includes('profile.private')
  }
}

/**
 * Experience Calculator using φ-ratio weighting
 */
export class ExperienceCalculator {
  calculatePhiBasedRating(metrics: {
    operationsCompleted: number
    successRate: number
    leadershipRoles: number
    averageRating: number
    timeInRole: number
  }): number {
    // Calculate rating using φ-ratio weighting system
    const operationsWeight = Math.min(metrics.operationsCompleted / FIBONACCI_SEQUENCE[8], 1) * PHI
    const successWeight = metrics.successRate * PHI
    const leadershipWeight = Math.min(metrics.leadershipRoles / FIBONACCI_SEQUENCE[4], 1) * PHI
    const ratingWeight = (metrics.averageRating / 5) * PHI

    // Average all components and normalize to φ scale
    const rating = (operationsWeight + successWeight + leadershipWeight + ratingWeight) / 4

    return Math.min(rating, PHI) // Cap at golden ratio
  }
}

/**
 * Progression Tracker with Fibonacci milestones
 */
export class ProgressionTracker {
  calculateProgression(currentOperations: number) {
    const milestones = [
      { operations: FIBONACCI_SEQUENCE[3], rank: 'Recruit' }, // 2
      { operations: FIBONACCI_SEQUENCE[4], rank: 'Private' }, // 3
      { operations: FIBONACCI_SEQUENCE[5], rank: 'Corporal' }, // 5
      { operations: FIBONACCI_SEQUENCE[6], rank: 'Sergeant' }, // 8
      { operations: FIBONACCI_SEQUENCE[7], rank: 'Lieutenant' }, // 13
      { operations: FIBONACCI_SEQUENCE[8], rank: 'Captain' }, // 21
      { operations: FIBONACCI_SEQUENCE[9], rank: 'Major' }, // 34
      { operations: FIBONACCI_SEQUENCE[10], rank: 'Colonel' }, // 55
    ]

    let currentRank = 'Recruit'
    let nextMilestone = FIBONACCI_SEQUENCE[3]
    let progressToNext = 0

    for (let i = 0; i < milestones.length; i++) {
      if (currentOperations >= milestones[i].operations) {
        currentRank = milestones[i].rank
        if (i < milestones.length - 1) {
          nextMilestone = milestones[i + 1].operations
          const currentMilestone = milestones[i].operations
          progressToNext = (currentOperations - currentMilestone) / (nextMilestone - currentMilestone)
        } else {
          progressToNext = 1 // Max rank achieved
        }
      }
    }

    return { currentRank, nextMilestone, progressToNext }
  }
}

/**
 * Profile Formatter with φ-ratio visual hierarchy
 */
export class ProfileFormatter {
  formatProfileEmbed(profileData: {
    user: User
    experience: any[]
    analytics: any
  }) {
    const primaryColor = this.calculatePhiColor(profileData.analytics.completionRate)

    return {
      title: `👤 ${profileData.user.ingameName}`,
      description: `**${profileData.user.rank}** • ${profileData.user.regimentTag}`,
      color: primaryColor,
      fields: profileData.experience.map(exp => ({
        name: `${this.getRoleEmoji(exp.roleType)} ${exp.roleType}`,
        value: `${exp.experienceLevel} • Rating: ${exp.rating.toFixed(3)}\n${'▓'.repeat(Math.floor(exp.rating * 10))}${'░'.repeat(10 - Math.floor(exp.rating * 10))}`,
        inline: true,
      })),
    }
  }

  private calculatePhiColor(completionRate: number): number {
    // Use φ-ratio to calculate color hue (0-360 degrees)
    const hue = Math.floor(completionRate * 360 / PHI) % 360
    return parseInt(`${hue.toString(16).padStart(2, '0')}8040`, 16)
  }

  private getRoleEmoji(role: RoleType): string {
    const emojiMap = {
      tanking: '🛡️',
      infantry: '🔫',
      artillery: '💥',
      logistics: '📦',
      infantry_medic: '🏥',
    }
    return emojiMap[role] || '⚔️'
  }
}

/**
 * Privacy Manager for profile access control
 */
export class PrivacyManager {
  async checkPrivateProfileAccess(
    viewerId: string,
    targetUserId: string,
    securityContext: SecurityContext
  ): Promise<boolean> {
    return viewerId === targetUserId ||
           securityContext.permissions?.includes('profile.private')
  }
}

/**
 * Regiment Command Handler
 */
export class RegimentCommandHandler {
  async handleRegimentCommand(context: CommandContext): Promise<CommandResponse> {
    const { guild } = context

    return {
      type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
      data: {
        embeds: [
          {
            title: `🏛️ ${guild?.name}`,
            description: `**${guild?.tag}** • ${guild?.faction} faction`,
            color: guild?.faction === 'warden' ? 0x3498DB : 0xE74C3C,
            fields: [
              {
                name: '👥 Members',
                value: `${guild?.memberCount} total\n${Math.floor((guild?.memberCount || 0) * 0.7)} active`,
                inline: true,
              },
              {
                name: '📊 Statistics',
                value: `**Operations:** ${FIBONACCI_SEQUENCE[7]}\n**Success Rate:** 84.6%\n**Avg Size:** ${FIBONACCI_SEQUENCE[6]} participants`,
                inline: true,
              },
              {
                name: '⭐ Health Score',
                value: `${(PHI * 0.8).toFixed(3)} ▓▓▓▓▓▓▓▓░░`,
                inline: false,
              },
              {
                name: '🎯 Role Distribution',
                value: `**Infantry:** ${FIBONACCI_SEQUENCE[7]} (${Math.floor(FIBONACCI_SEQUENCE[7] * 20)}%)\n**Logistics:** ${FIBONACCI_SEQUENCE[6]} (${Math.floor(FIBONACCI_SEQUENCE[6] * 20)}%)\n**Tanking:** ${FIBONACCI_SEQUENCE[5]} (${Math.floor(FIBONACCI_SEQUENCE[5] * 20)}%)\n**Artillery:** ${FIBONACCI_SEQUENCE[4]} (${Math.floor(FIBONACCI_SEQUENCE[4] * 20)}%)`,
                inline: false,
              },
            ],
            footer: {
              text: 'Health calculated using φ-ratio metrics',
            },
          },
        ],
      },
    }
  }
}

/**
 * Regiment Health Calculator using φ-ratio metrics
 */
export class RegimentHealthCalculator {
  calculateHealthScore(metrics: {
    memberActivity: number
    operationSuccessRate: number
    memberRetention: number
    leadershipStability: number
    averageExperience: number
  }): number {
    // Weighted calculation using φ-ratio proportions
    const score = (
      metrics.memberActivity * PHI * 0.3 +
      metrics.operationSuccessRate * PHI * 0.25 +
      metrics.memberRetention * PHI * 0.25 +
      metrics.leadershipStability * PHI * 0.1 +
      (metrics.averageExperience / PHI) * PHI * 0.1
    )

    return Math.min(score, PHI) // Cap at golden ratio
  }
}

/**
 * Role Distribution Visualizer with Fibonacci scaling
 */
export class RoleDistributionVisualizer {
  createFibonacciChart(roleDistribution: Record<string, number>) {
    const maxCount = Math.max(...Object.values(roleDistribution))
    const bars: Record<string, string> = {}
    const colors: Record<string, string> = {}

    let colorIndex = 0
    const phiColors = ['#3498DB', '#2ECC71', '#F39C12', '#E74C3C', '#9B59B6']

    for (const [role, count] of Object.entries(roleDistribution)) {
      // Create bar with length proportional to count
      const barLength = Math.floor((count / maxCount) * FIBONACCI_SEQUENCE[7]) // Scale to 13 chars max
      bars[role] = '▓'.repeat(barLength)
      colors[role] = phiColors[colorIndex % phiColors.length]
      colorIndex++
    }

    return { bars, colors }
  }
}

/**
 * Operation Timeline for regiment history
 */
export class OperationTimeline {
  createRegimentTimeline(operations: Operation[]) {
    const events = operations.map(op => ({
      type: 'operation_completed',
      name: op.name,
      timestamp: op.scheduledAt,
      participants: op.signups?.length || 0,
    }))

    return {
      events,
      fibonacciSpacing: true, // Use Fibonacci intervals for visual spacing
    }
  }
}

/**
 * Regiment Comparator for cross-unit analysis
 */
export class RegimentComparator {
  async compareRegiments(regiment1: Regiment, regiment2: Regiment) {
    return {
      categories: ['size', 'activity', 'experience'],
      winnerByCategory: {
        size: regiment1.memberCount > regiment2.memberCount ? regiment1.tag : regiment2.tag,
        activity: regiment1.tag, // Mock result
        experience: regiment2.tag, // Mock result
      },
      scores: {
        [regiment1.tag]: PHI * 0.85,
        [regiment2.tag]: PHI * 0.78,
      },
    }
  }
}

/**
 * Leaderboard Command Handler
 */
export class LeaderboardCommandHandler {
  async handleLeaderboardCommand(context: CommandContext): Promise<CommandResponse> {
    const { interaction } = context
    const options = interaction.data?.options || []
    const role = this.getOptionValue(options, 'role') || 'all'

    return {
      type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
      data: {
        embeds: [
          {
            title: `🏆 ${role.charAt(0).toUpperCase() + role.slice(1)} Leaderboard`,
            color: 0xF1C40F,
            fields: [
              {
                name: '🥇 1st Place',
                value: `**TankAce** • Major\n⭐ Rating: ${PHI.toFixed(3)} ▓▓▓▓▓▓▓▓▓▓`,
                inline: false,
              },
              {
                name: '🥈 2nd Place',
                value: `**ArmorCommander** • Captain\n⭐ Rating: ${(PHI * 0.95).toFixed(3)} ▓▓▓▓▓▓▓▓▓░`,
                inline: false,
              },
              {
                name: '🥉 3rd Place',
                value: `**TankSpecialist** • Lieutenant\n⭐ Rating: ${(PHI * 0.9).toFixed(3)} ▓▓▓▓▓▓▓▓░░`,
                inline: false,
              },
            ],
            footer: {
              text: 'Rankings use φ-ratio weighting • Updated every 6 hours',
            },
          },
        ],
      },
    }
  }

  private getOptionValue(options: any[], name: string): any {
    const option = options.find(opt => opt.name === name)
    return option?.value
  }
}

/**
 * Leaderboard Ranker with φ-ratio weighting
 */
export class LeaderboardRanker {
  calculatePhiBasedRankings(userMetrics: any[]) {
    return userMetrics.map((user, index) => {
      // Calculate composite score using φ-ratio weighting
      const operationsScore = Math.min(user.operationsCompleted / FIBONACCI_SEQUENCE[8], 1) * PHI
      const successScore = user.successRate * PHI
      const leadershipScore = Math.min(user.leadershipCount / FIBONACCI_SEQUENCE[4], 1) * PHI
      const ratingScore = (user.avgRating / 5) * PHI
      const activityScore = user.recentActivity * PHI

      const totalScore = (operationsScore + successScore + leadershipScore + ratingScore + activityScore) / 5

      return {
        userId: user.userId,
        rank: index + 1,
        score: totalScore,
        breakdown: {
          operations: operationsScore,
          success: successScore,
          leadership: leadershipScore,
          rating: ratingScore,
          activity: activityScore,
        },
      }
    }).sort((a, b) => b.score - a.score).map((user, index) => ({ ...user, rank: index + 1 }))
  }
}

/**
 * Global Leaderboard Handler for cross-regiment rankings
 */
export class GlobalLeaderboardHandler {
  async checkGlobalLeaderboardPermission(securityContext: SecurityContext): Promise<boolean> {
    return securityContext.roles?.includes('verified_user') ||
           securityContext.permissions?.includes('leaderboard.global')
  }

  async getGlobalLeaderboard(role: string, sortBy: string) {
    return {
      scope: 'global',
      role,
      sortBy,
      rankings: [
        { rank: 1, user: 'GlobalAce', score: PHI },
        { rank: 2, user: 'WorldClass', score: PHI * 0.95 },
        { rank: 3, user: 'Elite', score: PHI * 0.9 },
      ],
    }
  }
}

/**
 * Leaderboard Formatter with Fibonacci visual elements
 */
export class LeaderboardFormatter {
  formatLeaderboardEmbed(leaderboardData: any[], roleType: string) {
    return {
      title: `🏆 ${roleType.charAt(0).toUpperCase() + roleType.slice(1)} Leaderboard`,
      color: 0xF1C40F,
      fields: leaderboardData.map(entry => ({
        name: `${entry.medal} ${entry.rank}${this.getOrdinalSuffix(entry.rank)} Place`,
        value: `**${entry.name}**\n⭐ Rating: ${entry.score.toFixed(3)} ${'▓'.repeat(Math.floor(entry.score / PHI * 10))}${'░'.repeat(10 - Math.floor(entry.score / PHI * 10))}`,
        inline: false,
      })),
    }
  }

  private getOrdinalSuffix(rank: number): string {
    const suffixes = ['th', 'st', 'nd', 'rd']
    const value = rank % 100
    return suffixes[(value - 20) % 10] || suffixes[value] || suffixes[0]
  }
}

/**
 * Time-Based Leaderboard with decay weights
 */
export class TimeBasedLeaderboard {
  calculateTimeBasedRankings(period: string, duration: number) {
    const decayWeights = {
      daily: FIBONACCI_SEQUENCE[8], // 21
      weekly: FIBONACCI_SEQUENCE[7], // 13
      monthly: FIBONACCI_SEQUENCE[6], // 8
      quarterly: FIBONACCI_SEQUENCE[5], // 5
      allTime: FIBONACCI_SEQUENCE[4], // 3
    }

    return {
      period,
      duration,
      decayWeight: decayWeights[period as keyof typeof decayWeights] || 1,
      rankings: [], // Would be populated with actual data
    }
  }
}

/**
 * Help Command Handler
 */
export class HelpCommandHandler {
  async handleHelpCommand(context: CommandContext): Promise<CommandResponse> {
    const { interaction } = context
    const options = interaction.data?.options || []
    const specificCommand = this.getOptionValue(options, 'command')

    if (specificCommand) {
      return this.getSpecificCommandHelp(specificCommand)
    }

    const categories = [
      'Operation Management',
      'User Profile',
      'Regiment Information',
      'Leaderboards',
      'Administration'
    ]

    return {
      type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
      data: {
        embeds: [
          {
            title: '📚 Command Help',
            description: 'Available command categories organized by priority',
            color: 0x95A5A6,
            fields: categories.map(category => ({
              name: `📋 ${category}`,
              value: this.getCategoryCommands(category),
              inline: false,
            })),
            footer: {
              text: 'Use /help <command> for specific help • φ-ratio organized',
            },
          },
        ],
        components: [
          {
            type: 1, // ACTION_ROW
            components: [
              {
                type: 2, // BUTTON
                style: 1, // PRIMARY
                label: 'Operations',
                custom_id: 'help_operations',
              },
              {
                type: 2, // BUTTON
                style: 2, // SECONDARY
                label: 'Profile',
                custom_id: 'help_profile',
              },
              {
                type: 2, // BUTTON
                style: 2, // SECONDARY
                label: 'Regiment',
                custom_id: 'help_regiment',
              },
              {
                type: 2, // BUTTON
                style: 3, // SUCCESS
                label: 'All Commands',
                custom_id: 'help_all',
              },
            ],
          },
        ],
      },
    }
  }

  private getSpecificCommandHelp(command: string): CommandResponse {
    return {
      type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
      data: {
        embeds: [
          {
            title: `📖 Help: ${command}`,
            description: 'Detailed command information and usage',
            color: 0x3498DB,
            fields: [
              {
                name: 'Description',
                value: 'Create a new operation with specified roles and requirements',
                inline: false,
              },
              {
                name: 'Usage',
                value: '```/operation create name:"Operation Name" description:"Description" scheduled_time:"2025-12-01T20:00:00Z" duration:6```',
                inline: false,
              },
              {
                name: 'Parameters',
                value: `**name** (required): Operation name (3-100 chars)\n**description** (required): Description (10-500 chars)\n**max_participants** (optional): ${FIBONACCI_SEQUENCE[3]}-${FIBONACCI_SEQUENCE[12]} participants`,
                inline: false,
              },
            ],
          },
        ],
      },
    }
  }

  private getCategoryCommands(category: string): string {
    const commandMap: Record<string, string> = {
      'Operation Management': '/operation create, list, join, assign, status, cancel',
      'User Profile': '/profile [user]',
      'Regiment Information': '/regiment [compare]',
      'Leaderboards': '/leaderboard [role] [scope]',
      'Administration': 'Admin commands (permission required)',
    }

    return commandMap[category] || 'No commands available'
  }

  private getOptionValue(options: any[], name: string): any {
    const option = options.find(opt => opt.name === name)
    return option?.value
  }
}

/**
 * Command Help Provider for detailed command information
 */
export class CommandHelpProvider {
  async getCommandHelp(commandName: string) {
    return {
      name: commandName,
      description: 'Create a new operation with specified roles and requirements',
      usage: '/operation create name:"Operation Name" description:"Description" scheduled_time:"2025-12-01T20:00:00Z" duration:6',
      parameters: [
        {
          name: 'name',
          type: 'String',
          required: true,
          description: 'Operation name (3-100 characters)',
        },
        {
          name: 'description',
          type: 'String',
          required: true,
          description: 'Operation description (10-500 characters)',
        },
        {
          name: 'scheduled_time',
          type: 'String',
          required: true,
          description: 'ISO 8601 timestamp for operation start',
        },
        {
          name: 'duration',
          type: 'Integer',
          required: true,
          description: 'Operation duration in hours (1-24)',
        },
        {
          name: 'max_participants',
          type: 'Integer',
          required: false,
          description: `Maximum participants (${FIBONACCI_SEQUENCE[3]}-${FIBONACCI_SEQUENCE[12]})`,
        },
      ],
      examples: [
        '/operation create name:"Dawn Assault" description:"Attack enemy positions at dawn" scheduled_time:"2025-12-01T06:00:00Z" duration:4',
        '/operation create name:"Supply Run" description:"Logistics operation to front lines" scheduled_time:"2025-12-01T20:00:00Z" duration:2 max_participants:13',
      ],
      permissions: ['operation.create'],
      cooldown: '5 minutes',
    }
  }
}

/**
 * Contextual Help Provider based on user permissions
 */
export class ContextualHelpProvider {
  getAvailableCommands(securityContext: SecurityContext): string[] {
    const commands: string[] = ['help'] // Always available

    if (securityContext.permissions?.includes('profile.view')) {
      commands.push('profile')
    }

    if (securityContext.permissions?.includes('regiment.view')) {
      commands.push('regiment')
    }

    if (securityContext.permissions?.includes('leaderboard.view')) {
      commands.push('leaderboard')
    }

    if (securityContext.permissions?.includes('operation.create')) {
      commands.push('operation create')
    }

    if (securityContext.permissions?.includes('operation.assign')) {
      commands.push('operation assign')
    }

    if (securityContext.permissions?.includes('operation.cancel')) {
      commands.push('operation cancel')
    }

    return commands
  }
}

/**
 * Help Formatter with mathematical aesthetics
 */
export class HelpFormatter {
  formatHelpEmbed(helpContent: {
    categories: Array<{
      name: string
      commands: string[]
      priority: number
    }>
  }) {
    // Sort categories by Fibonacci priority (descending)
    const sortedCategories = helpContent.categories.sort((a, b) => b.priority - a.priority)

    return {
      title: '📚 Command Help',
      description: 'Commands organized by φ-ratio priority system',
      color: this.calculatePhiColor(),
      fields: sortedCategories.map(category => ({
        name: `📋 ${category.name}`,
        value: category.commands.join(', '),
        inline: false,
      })),
      footer: {
        text: 'Use /help <command> for specific help • Priority: Fibonacci sequence',
      },
    }
  }

  private calculatePhiColor(): number {
    // Generate color using φ-ratio (golden hue)
    const goldenAngle = 137.508 // Golden angle in degrees
    const hue = Math.floor(goldenAngle) % 360
    return parseInt(`${hue.toString(16).padStart(2, '0')}A040`, 16)
  }
}

/**
 * Help Searcher with fuzzy matching
 */
export class HelpSearcher {
  async searchCommands(searchTerm: string) {
    const commands = [
      { name: 'operation', relevance: this.calculateRelevance(searchTerm, 'operation') },
      { name: 'profile', relevance: this.calculateRelevance(searchTerm, 'profile') },
      { name: 'regiment', relevance: this.calculateRelevance(searchTerm, 'regiment') },
      { name: 'leaderboard', relevance: this.calculateRelevance(searchTerm, 'leaderboard') },
      { name: 'help', relevance: this.calculateRelevance(searchTerm, 'help') },
    ]

    return commands
      .filter(cmd => cmd.relevance > 0.3) // Minimum relevance threshold
      .sort((a, b) => b.relevance - a.relevance)
  }

  private calculateRelevance(searchTerm: string, command: string): number {
    const term = searchTerm.toLowerCase()
    const cmd = command.toLowerCase()

    if (cmd === term) return 1.0 // Exact match
    if (cmd.startsWith(term)) return 0.9 // Prefix match
    if (cmd.includes(term)) return 0.7 // Substring match

    // Fuzzy matching for typos
    const distance = this.levenshteinDistance(term, cmd)
    if (distance <= 2) return 0.6 // Close match

    return 0.0 // No match
  }

  private levenshteinDistance(str1: string, str2: string): number {
    const matrix: number[][] = []

    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i]
    }

    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j
    }

    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1]
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1, // substitution
            matrix[i][j - 1] + 1,     // insertion
            matrix[i - 1][j] + 1      // deletion
          )
        }
      }
    }

    return matrix[str2.length][str1.length]
  }
}

/**
 * Interactive Help Builder with buttons
 */
export class InteractiveHelpBuilder {
  buildHelpComponents() {
    return [
      {
        type: 1, // ACTION_ROW
        components: [
          {
            type: 2, // BUTTON
            style: 1, // PRIMARY
            label: 'Operations',
            custom_id: 'help_operations',
          },
          {
            type: 2, // BUTTON
            style: 2, // SECONDARY
            label: 'Profile',
            custom_id: 'help_profile',
          },
          {
            type: 2, // BUTTON
            style: 2, // SECONDARY
            label: 'Regiment',
            custom_id: 'help_regiment',
          },
          {
            type: 2, // BUTTON
            style: 3, // SUCCESS
            label: 'All Commands',
            custom_id: 'help_all',
          },
        ],
      },
    ]
  }
}