const request = require('supertest');
const { PrismaClient } = require('@prisma/client');
const createApp = require('../src/app');
const config = require('../src/config');

const app = createApp();

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: config.databaseUrl,
    },
  },
});

async function resetDatabase() {
  await prisma.$executeRawUnsafe('TRUNCATE TABLE readings, users RESTART IDENTITY CASCADE');
}

async function closeDatabase() {
  await prisma.$disconnect();
}

async function registerUser(overrides = {}) {
  const payload = {
    name: 'Asha Kumar',
    email: 'asha@example.com',
    password: 'secret1',
    ...overrides,
  };

  const response = await request(app).post('/api/auth/register').send(payload);
  return { response, payload };
}

function authHeader(token) {
  return { Authorization: `Bearer ${token}` };
}

module.exports = {
  app,
  request,
  prisma,
  resetDatabase,
  closeDatabase,
  registerUser,
  authHeader,
};
