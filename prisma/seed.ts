import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!password) {
    throw new Error('Defina SEED_ADMIN_PASSWORD no .env antes de rodar o seed.');
  }

  await prisma.trainer.upsert({
    where: { email: 'admin@pokemon.com' },
    update: {},
    create: {
      name: 'Admin',
      email: 'admin@pokemon.com',
      passwordHash: await bcrypt.hash(password, 12),
      role: 'ADMIN',
    },
  });

  console.log('Admin criado (ou já existia).');
}

main().catch((e) => { 
    console.error(e); 
    process.exit(1); 
}).finally(() => prisma.$disconnect());