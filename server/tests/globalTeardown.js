const { PrismaClient } = require('@prisma/client');

module.exports = async function globalTeardown() {
  const prisma = new PrismaClient();
  await prisma.$disconnect();
};
