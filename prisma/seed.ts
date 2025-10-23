import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  // Create sample tenants first
  const tenant11e = await prisma.tenant.upsert({
    where: { discordGuildId: 'sample-discord-guild-11e' },
    update: {},
    create: {
      name: '11e Régiment de Marche',
      discordGuildId: 'sample-discord-guild-11e',
      faction: 'WARDEN',
      isActive: true,
    },
  })

  const tenant27th = await prisma.tenant.upsert({
    where: { discordGuildId: 'sample-discord-guild-27th' },
    update: {},
    create: {
      name: '27th Colonial Corps',
      discordGuildId: 'sample-discord-guild-27th',
      faction: 'COLONIAL',
      isActive: true,
    },
  })

  const tenantWARD = await prisma.tenant.upsert({
    where: { discordGuildId: 'sample-discord-guild-ward' },
    update: {},
    create: {
      name: 'Warden Regiment',
      discordGuildId: 'sample-discord-guild-ward',
      faction: 'WARDEN',
      isActive: true,
    },
  })

  console.log('✅ Created sample tenants')

  // Create sample regiments
  const regiment11e = await prisma.regiment.upsert({
    where: { tag: '11e' },
    update: {},
    create: {
      name: '11e Régiment de Marche',
      tag: '11e',
      discordGuildId: 'sample-discord-guild-11e',
      faction: 'WARDEN',
      memberCount: 500,
      verified: true,
      tenant: {
        connect: { id: tenant11e.id }
      },
    },
  })

  const regiment27th = await prisma.regiment.upsert({
    where: { tag: '27th' },
    update: {},
    create: {
      name: '27th Colonial Corps',
      tag: '27th',
      discordGuildId: 'sample-discord-guild-27th',
      faction: 'COLONIAL',
      memberCount: 300,
      verified: true,
      tenant: {
        connect: { id: tenant27th.id }
      },
    },
  })

  const regimentWARD = await prisma.regiment.upsert({
    where: { tag: 'WARD' },
    update: {},
    create: {
      name: 'Warden Regiment',
      tag: 'WARD',
      discordGuildId: 'sample-discord-guild-ward',
      faction: 'WARDEN',
      memberCount: 150,
      verified: true,
      tenant: {
        connect: { id: tenantWARD.id }
      },
    },
  })

  console.log('✅ Created sample regiments')

  // Create sample users
  const sampleUsers = [
    {
      discordId: 'sample-discord-id-1',
      ingameName: 'TankCommander',
      rank: 'Captain',
      regimentTag: '11e',
      regimentId: regiment11e.id,
      tenantId: tenant11e.id,
    },
    {
      discordId: 'sample-discord-id-2',
      ingameName: 'LogisticsMaster',
      rank: 'Lieutenant',
      regimentTag: '27th',
      regimentId: regiment27th.id,
      tenantId: tenant27th.id,
    },
    {
      discordId: 'sample-discord-id-3',
      ingameName: 'ArtilleryExpert',
      rank: 'Sergeant',
      regimentTag: 'WARD',
      regimentId: regimentWARD.id,
      tenantId: tenantWARD.id,
    },
    {
      discordId: 'sample-discord-id-4',
      ingameName: 'InfantryVet',
      rank: 'Corporal',
      regimentTag: '11e',
      regimentId: regiment11e.id,
      tenantId: tenant11e.id,
    },
    {
      discordId: 'sample-discord-id-5',
      ingameName: 'CombatMedic',
      rank: 'Private First Class',
      regimentTag: '27th',
      regimentId: regiment27th.id,
      tenantId: tenant27th.id,
    },
  ]

  const createdUsers = []
  for (const userData of sampleUsers) {
    const user = await prisma.user.upsert({
      where: { discordId: userData.discordId },
      update: {},
      create: userData,
    })
    createdUsers.push(user)
  }

  console.log('✅ Created sample users')

  // Create role experiences for users
  const roleExperiences = [
    { userId: createdUsers[0].id, roleType: 'TANKING', experienceLevel: 'EXPERT', operationsCompleted: 45, rating: 4.8 },
    { userId: createdUsers[0].id, roleType: 'INFANTRY', experienceLevel: 'ADVANCED', operationsCompleted: 25, rating: 4.2 },
    { userId: createdUsers[1].id, roleType: 'LOGISTICS', experienceLevel: 'EXPERT', operationsCompleted: 60, rating: 4.9 },
    { userId: createdUsers[1].id, roleType: 'ARTILLERY', experienceLevel: 'INTERMEDIATE', operationsCompleted: 8, rating: 3.8 },
    { userId: createdUsers[2].id, roleType: 'ARTILLERY', experienceLevel: 'EXPERT', operationsCompleted: 55, rating: 4.7 },
    { userId: createdUsers[3].id, roleType: 'INFANTRY', experienceLevel: 'ADVANCED', operationsCompleted: 32, rating: 4.4 },
    { userId: createdUsers[3].id, roleType: 'INFANTRY_MEDIC', experienceLevel: 'INTERMEDIATE', operationsCompleted: 12, rating: 4.0 },
    { userId: createdUsers[4].id, roleType: 'INFANTRY_MEDIC', experienceLevel: 'EXPERT', operationsCompleted: 40, rating: 4.6 },
  ]

  for (const experience of roleExperiences) {
    await prisma.userRoleExperience.upsert({
      where: {
        unique_user_role: {
          userId: experience.userId,
          roleType: experience.roleType as any,
        },
      },
      update: {},
      create: experience as any,
    })
  }

  console.log('✅ Created role experiences')

  // Create sample operations
  const sampleOperations = [
    {
      name: 'Operation Thunderstrike',
      description: 'Major assault on the eastern front requiring coordinated tank and artillery support.',
      scheduledAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
      durationHours: 4,
      maxParticipants: 50,
      status: 'OPEN' as const,
      createdBy: createdUsers[0].id,
      tenantId: tenant11e.id,
      roles: [
        { roleType: 'TANKING', minRequired: 8, maxCapacity: 12, experienceRequired: 'INTERMEDIATE' },
        { roleType: 'INFANTRY', minRequired: 15, maxCapacity: 20, experienceRequired: 'BEGINNER' },
        { roleType: 'INFANTRY_MEDIC', minRequired: 3, maxCapacity: 5, experienceRequired: 'INTERMEDIATE' },
        { roleType: 'ARTILLERY', minRequired: 6, maxCapacity: 8, experienceRequired: 'ADVANCED' },
        { roleType: 'LOGISTICS', minRequired: 4, maxCapacity: 6, experienceRequired: 'BEGINNER' },
      ],
    },
    {
      name: 'Operation Supply Run',
      description: 'Critical logistics operation to establish forward supply lines.',
      scheduledAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
      durationHours: 6,
      maxParticipants: 30,
      status: 'OPEN' as const,
      createdBy: createdUsers[1].id,
      tenantId: tenant27th.id,
      roles: [
        { roleType: 'LOGISTICS', minRequired: 12, maxCapacity: 15, experienceRequired: 'INTERMEDIATE' },
        { roleType: 'INFANTRY', minRequired: 8, maxCapacity: 10, experienceRequired: 'BEGINNER' },
        { roleType: 'TANKING', minRequired: 2, maxCapacity: 3, experienceRequired: 'ADVANCED' },
        { roleType: 'ARTILLERY', minRequired: 2, maxCapacity: 2, experienceRequired: 'EXPERT' },
      ],
    },
    {
      name: 'Operation Fortify',
      description: 'Defensive operation to strengthen border positions.',
      scheduledAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      durationHours: 8,
      maxParticipants: 40,
      status: 'DRAFT' as const,
      createdBy: createdUsers[2].id,
      tenantId: tenantWARD.id,
      roles: [
        { roleType: 'INFANTRY', minRequired: 20, maxCapacity: 25, experienceRequired: 'BEGINNER' },
        { roleType: 'ARTILLERY', minRequired: 8, maxCapacity: 10, experienceRequired: 'INTERMEDIATE' },
        { roleType: 'LOGISTICS', minRequired: 3, maxCapacity: 5, experienceRequired: 'BEGINNER' },
      ],
    },
  ]

  const createdOperations = []
  for (const operationData of sampleOperations) {
    const { roles, ...operation } = operationData
    const createdOperation = await prisma.operation.create({
      data: {
        ...operation,
        roles: {
          create: roles as any,
        },
      },
      include: {
        roles: true,
      },
    })
    createdOperations.push(createdOperation)
  }

  console.log('✅ Created sample operations')

  // Create sample signups
  const sampleSignups = [
    // Operation Thunderstrike signups
    { operationId: createdOperations[0].id, userId: createdUsers[1].id, primaryRole: 'LOGISTICS', secondaryRole: 'ARTILLERY', experienceLevel: 'EXPERT' },
    { operationId: createdOperations[0].id, userId: createdUsers[2].id, primaryRole: 'ARTILLERY', secondaryRole: 'TANKING', experienceLevel: 'EXPERT' },
    { operationId: createdOperations[0].id, userId: createdUsers[3].id, primaryRole: 'INFANTRY', secondaryRole: 'INFANTRY_MEDIC', experienceLevel: 'ADVANCED' },
    { operationId: createdOperations[0].id, userId: createdUsers[4].id, primaryRole: 'INFANTRY_MEDIC', secondaryRole: 'INFANTRY', experienceLevel: 'EXPERT' },

    // Operation Supply Run signups
    { operationId: createdOperations[1].id, userId: createdUsers[0].id, primaryRole: 'TANKING', secondaryRole: 'INFANTRY', experienceLevel: 'EXPERT' },
    { operationId: createdOperations[1].id, userId: createdUsers[2].id, primaryRole: 'ARTILLERY', secondaryRole: 'LOGISTICS', experienceLevel: 'EXPERT' },
    { operationId: createdOperations[1].id, userId: createdUsers[3].id, primaryRole: 'INFANTRY', secondaryRole: 'LOGISTICS', experienceLevel: 'ADVANCED' },
  ]

  for (const signup of sampleSignups) {
    await prisma.operationSignup.create({
      data: signup as any,
    })
  }

  console.log('✅ Created sample signups')

  // Create user analytics
  for (const user of createdUsers) {
    await prisma.userAnalytics.create({
      data: {
        userId: user.id,
        operationsSignedUp: Math.floor(Math.random() * 20) + 5,
        operationsAssigned: Math.floor(Math.random() * 15) + 3,
        operationsCompleted: Math.floor(Math.random() * 12) + 2,
        preferredRoles: ['TANKING', 'INFANTRY', 'LOGISTICS'],
        availabilityPattern: {
          monday: true,
          tuesday: true,
          wednesday: false,
          thursday: true,
          friday: true,
          saturday: true,
          sunday: true,
        },
      },
    })
  }

  console.log('✅ Created user analytics')

  console.log('🎉 Database seed completed successfully!')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error('❌ Seed failed:', e)
    await prisma.$disconnect()
    process.exit(1)
  })