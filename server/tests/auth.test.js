const { app, request, resetDatabase, registerUser, authHeader, prisma } = require('./helpers');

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
    expect(response.body.user.name).toBe(payload.name);
    expect(response.body.user.email).toBe(payload.email);
    expect(response.body.user.role).toBe('PATIENT');
    expect(response.body.user.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    );

    const stored = await prisma.user.findUnique({ where: { email: payload.email } });
    expect(stored.password).not.toBe(payload.password);
    expect(stored.password.startsWith('$2')).toBe(true);
    expect(stored.role).toBe('PATIENT');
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
    expect(me.body.user.role).toBe('PATIENT');
  });
});
