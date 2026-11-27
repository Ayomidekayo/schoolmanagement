import { seedAcademicTemplates } from '../../../../prisma/academic-template.seed.js'
import { prisma } from './prisma.js'

async function main() {
  await seedAcademicTemplates()

  console.log('Database seed completed.')
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
