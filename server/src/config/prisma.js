const { PrismaClient } = require('@prisma/client');
const config = require('./index');

const globalForPrisma = global;

const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    datasources: {
      db: {
        url: config.databaseUrl,
      },
    },
  });

// Reuse the client across warm serverless invocations (Vercel).
globalForPrisma.prisma = prisma;

module.exports = prisma;
