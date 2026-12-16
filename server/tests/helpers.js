const request = require('supertest');
const createApp = require('../src/app');
const migrate = require('../src/migrate');
const { pool, query } = require('../src/db');

const app = createApp();

async function resetDatabase() {
  await migrate();
  await query('TRUNCATE readings, users RESTART IDENTITY CASCADE');
}

async function closeDatabase() {
  await pool.end();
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
  resetDatabase,
  closeDatabase,
  registerUser,
  authHeader,
};
