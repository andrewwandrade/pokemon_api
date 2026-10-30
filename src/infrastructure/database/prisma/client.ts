import { PrismaClient } from '@prisma/client';
import { env } from '@main/config/env';

export const prisma = new PrismaClient({
  log:
    env.NODE_ENV === 'development'
      ? ['query', 'error', 'warn']
      : ['error'],
});
