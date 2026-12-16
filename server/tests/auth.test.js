const { app, request, resetDatabase, registerUser, authHeader } = require('./helpers');
const { query } = require('../src/db');

beforeAll(async () => {
  await resetDatabase();
});

beforeEach(async () => {
  await resetDatabase();
});

describe('POST /api/auth/register', () => {
  test('creates a user and never stores a plain-text password', async () => {
    const { response, payload } = await registerUser();

    expect(response.status).toBe(201);
    expect(response.body.token).toBeTruthy();
    expect(response.body.user).toEqual({
      id: 1,
      name: payload.name,
      email: payload.email,
    });

    const stored = await query('SELECT password_hash FROM users WHERE email = $1', [payload.email]);
    expect(stored.rows[0].password_hash).not.toBe(payload.password);
    expect(stored.rows[0].password_hash.startsWith('$2')).toBe(true);
  });

  test('rejects a duplicate email', async () => {
    await registerUser();
    const { response } = await registerUser();

    expect(response.status).toBe(400);
    expect(response.body.error).toBe('An account with this email already exists.');
  });
});

describe('POST /api/auth/login', () => {
  test('logs in with the correct password', async () => {
    const { payload } = await registerUser();

    const response = await request(app).post('/api/auth/login').send({
      email: payload.email,
      password: payload.password,
    });

    expect(response.status).toBe(200);
    expect(response.body.token).toBeTruthy();
    expect(response.body.user.email).toBe(payload.email);
  });

  test('rejects a wrong password', async () => {
    const { payload } = await registerUser();

    const response = await request(app).post('/api/auth/login').send({
      email: payload.email,
      password: 'wrong-password',
    });

    expect(response.status).toBe(401);
    expect(response.body.error).toBe('Email or password is incorrect.');
  });
});

describe('GET /api/auth/me', () => {
  test('returns the logged-in user', async () => {
    const { response } = await registerUser();

    const me = await request(app).get('/api/auth/me').set(authHeader(response.body.token));

    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe('asha@example.com');
  });
});
