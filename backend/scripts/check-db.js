const { PrismaClient } = require('../../node_modules/@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://postgres:postgres@127.0.0.1:5433/bank_candidates?schema=public',
    },
  },
});

async function main() {
  const result = await prisma.$queryRawUnsafe('SELECT 1');
  const vacancies = await prisma.vacancy.findMany({
    orderBy: { id: 'asc' },
    select: { title: true },
  });
  const candidateCount = await prisma.candidate.count();

  console.log('DB_OK');
  console.log(JSON.stringify(result));
  console.log(`VACANCIES=${vacancies.map((vacancy) => vacancy.title).join(', ')}`);
  console.log(`CANDIDATES=${candidateCount}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
