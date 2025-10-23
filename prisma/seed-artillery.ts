import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const artilleryPresets = [
  {
    name: '120mm Light Artillery',
    minRange: 100,
    maxRange: 300,
    affectedByWind: true,
    notes: 'Huber Lariat 120mm (Warden) and similar field pieces'
  },
  {
    name: 'Artillery Garrison T1',
    minRange: 25,
    maxRange: 175,
    affectedByWind: true,
    notes: 'Tier 1 emplaced artillery garrison'
  },
  {
    name: 'Artillery Garrison T2/T3',
    minRange: 25,
    maxRange: 600,
    affectedByWind: true,
    notes: 'Tier 2 and Tier 3 emplaced artillery garrison'
  },
  {
    name: 'Storm Cannon',
    minRange: 400,
    maxRange: 1000,
    affectedByWind: true,
    notes: 'Can fire cross-region. 300mm shells. Cannot fire into Rapid Decay Zone.'
  },
  {
    name: '150mm Howitzer',
    minRange: 100,
    maxRange: 350,
    affectedByWind: true,
    notes: 'Late-game artillery with natural inaccuracy increasing with range'
  },
  {
    name: 'Field Artillery',
    minRange: 80,
    maxRange: 250,
    affectedByWind: true,
    notes: 'Standard field artillery piece'
  }
]

async function main() {
  console.log('🎯 Seeding artillery presets...')

  for (const preset of artilleryPresets) {
    const created = await prisma.artilleryPreset.upsert({
      where: { id: preset.name.toLowerCase().replace(/\s+/g, '-') },
      update: preset,
      create: {
        id: preset.name.toLowerCase().replace(/\s+/g, '-'),
        ...preset
      }
    })
    console.log(`✅ Created/Updated: ${created.name} (${created.minRange}-${created.maxRange}m)`)
  }

  console.log('✅ Artillery presets seeded successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding artillery presets:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
