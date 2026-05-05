import { PrismaClient } from '@prisma/client';
import { env } from './env.js';

// single Prisma instance, with logging in dev
export const prisma = new PrismaClient({
  log: env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
});
