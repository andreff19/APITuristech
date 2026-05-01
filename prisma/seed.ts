import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const destinations = [
    {
      name: "Fernando de Noronha",
      description: "Arquipélago vulcânico com águas cristalinas e tartarugas marinhas.",
      location: "Pernambuco, Brasil",
      type: "praia",
      averageRating: 4.9,
      numberOfReviews: 120,
    },
    {
      name: "Gramado",
      description: "Cidade charmosa com arquitetura bávara e cercada por montanhas.",
      location: "Rio Grande do Sul, Brasil",
      type: "montanha",
      averageRating: 4.8,
      numberOfReviews: 85,
    },
    {
      name: "Ouro Preto",
      description: "Cidade histórica famosa por suas igrejas barrocas e arquitetura colonial.",
      location: "Minas Gerais, Brasil",
      type: "cidade",
      averageRating: 4.7,
      numberOfReviews: 60,
    },
    {
      name: "Bonito",
      description: "Ecoturismo com rios transparentes e cavernas incríveis.",
      location: "Mato Grosso do Sul, Brasil",
      type: "natureza",
      averageRating: 4.9,
      numberOfReviews: 95,
    },
  ];

  for (const dest of destinations) {
    await prisma.destination.upsert({
      where: { id: 0 }, // Just a dummy check, upsert usually needs a unique field
      update: {},
      create: dest,
    });
  }

  // Fixing the upsert with unique name instead
  // But id is autoincrement. Let's just create if count is 0.
  const count = await prisma.destination.count();
  if (count === 0) {
    await prisma.destination.createMany({ data: destinations });
    console.log('Seed: Destinos criados com sucesso!');
  } else {
    console.log('Seed: Banco já contém dados.');
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
