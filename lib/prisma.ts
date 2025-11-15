import { PrismaClient } from './generated/prisma'

declare global {
  // Allow a global Prisma singleton in development to avoid exhausting connections
  // when using hot-reload / dev server.
  var prisma: PrismaClient | undefined
}

const prismaClient = global.prisma || new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
})

if (process.env.NODE_ENV !== 'production') global.prisma = prismaClient

export { prismaClient as prisma }
