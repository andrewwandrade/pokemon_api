import { prisma } from '@infrastructure/database/prisma/client';
import { resetDatabase } from './helpers/reset-database';

beforeEach(resetDatabase);
afterAll(() => prisma.$disconnect());

it('conecta no banco de teste e limpa as tabelas', async () => {
  const count = await prisma.trainer.count();
  expect(count).toBe(0);
});