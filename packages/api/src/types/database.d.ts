// Type declarations for @dealdrop/database
declare module '@dealdrop/database' {
  import { PrismaClient } from '@prisma/client';
  export const prisma: PrismaClient;
  export const db: PrismaClient;
  export * from '@prisma/client';
}























