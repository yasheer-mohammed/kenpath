const {
  app,
  request,
  resetDatabase,
  registerUser,
  authHeader,
} = require('./helpers');

let token;

beforeAll(async () => {
  await resetDatabase();
});

beforeEach(async () => {
  await resetDatabase();
  const { response } = await registerUser();
  token = response.body.token;
});

function createReading(body, userToken = token) {
  return request(app).post('/api/readings').set(authHeader(userToken)).send(body);
}

describe('readings validation', () => {
  test('requires a glucose value', async () => {
    const response = await createReading({
      date: '2026-10-15',
      slot: 'after_lunch',
    });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Please enter a glucose value.');
  });

  test('rejects values outside 40 to 600 and non-integers', async () => {
    const tooLow = await createReading({ date: '2026-10-15', slot: 'after_lunch', value: 39 });
    const tooHigh = await createReading({ date: '2026-10-15', slot: 'after_lunch', value: 601 });
    const decimal = await createReading({ date: '2026-10-15', slot: 'after_lunch', value: 110.5 });

    expect(tooLow.body.error).toBe('Value must be between 40 and 600 mg/dl.');
    expect(tooHigh.body.error).toBe('Value must be between 40 and 600 mg/dl.');
    expect(decimal.body.error).toBe('Value must be between 40 and 600 mg/dl.');
  });

  test('rejects a future date', async () => {
    const response = await createReading({
      date: '2099-01-01',
      slot: 'morning_fasting',
      value: 110,
    });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Date cannot be in the future.');
  });

  test('allows only one reading per slot per day', async () => {
    await createReading({ date: '2026-10-15', slot: 'after_lunch', value: 140 });
    const duplicate = await createReading({ date: '2026-10-15', slot: 'after_lunch', value: 150 });

    expect(duplicate.status).toBe(400);
    expect(duplicate.body.error).toBe('You already have an After lunch reading for this date.');
  });

  test('allows only 4 readings per day', async () => {
    const slots = ['morning_fasting', 'after_breakfast', 'after_lunch', 'after_dinner'];
    for (const slot of slots) {
      const created = await createReading({ date: '2026-10-15', slot, value: 120 });
      expect(created.status).toBe(201);
    }

    const fifth = await createReading({
      date: '2026-10-15',
      slot: 'after_lunch',
      value: 130,
    });

    expect(fifth.status).toBe(400);
    expect(fifth.body.error).toBe('You can add only 4 readings per day.');
  });
});

describe('readings CRUD and ownership', () => {
  test('creates, lists, edits and deletes a reading', async () => {
    const created = await createReading({
      date: '2026-10-15',
      slot: 'morning_fasting',
      value: 102,
    });
    expect(created.status).toBe(201);

    const listed = await request(app)
      .get('/api/readings?page=1&limit=20')
      .set(authHeader(token));
    expect(listed.status).toBe(200);
    expect(listed.body.data).toHaveLength(1);
    expect(listed.body.pagination.total).toBe(1);

    const fetched = await request(app)
      .get(`/api/readings/${created.body.data.id}`)
      .set(authHeader(token));
    expect(fetched.status).toBe(200);
    expect(fetched.body.data.value).toBe(102);

    const updated = await request(app)
      .put(`/api/readings/${created.body.data.id}`)
      .set(authHeader(token))
      .send({ date: '2026-10-15', slot: 'morning_fasting', value: 108 });
    expect(updated.status).toBe(200);
    expect(updated.body.data.value).toBe(108);

    const deleted = await request(app)
      .delete(`/api/readings/${created.body.data.id}`)
      .set(authHeader(token));
    expect(deleted.status).toBe(204);

    const afterDelete = await request(app).get('/api/readings').set(authHeader(token));
    expect(afterDelete.body.data).toHaveLength(0);
  });

  test("hides another user's readings", async () => {
    const created = await createReading({
      date: '2026-10-15',
      slot: 'after_dinner',
      value: 130,
    });

    const other = await registerUser({ email: 'other@example.com', name: 'Other User' });
    const otherToken = other.response.body.token;

    const list = await request(app).get('/api/readings').set(authHeader(otherToken));
    expect(list.body.data).toHaveLength(0);

    const peek = await request(app)
      .get(`/api/readings/${created.body.data.id}`)
      .set(authHeader(otherToken));
    expect(peek.status).toBe(404);

    const steal = await request(app)
      .delete(`/api/readings/${created.body.data.id}`)
      .set(authHeader(otherToken));
    expect(steal.status).toBe(404);

    const otherReport = await request(app)
      .get('/api/reports/daily?date=2026-10-15')
      .set(authHeader(otherToken));
    expect(otherReport.body.data.count).toBe(0);
    expect(otherReport.body.data.empty).toBe(true);
  });
});

describe('moving a reading onto a full day', () => {
  test('blocks moving a reading onto a day that already has 4 readings', async () => {
    const slots = ['morning_fasting', 'after_breakfast', 'after_lunch', 'after_dinner'];
    for (const slot of slots) {
      await createReading({ date: '2026-10-15', slot, value: 120 });
    }

    const extra = await createReading({
      date: '2026-10-16',
      slot: 'morning_fasting',
      value: 99,
    });

    const moved = await request(app)
      .put(`/api/readings/${extra.body.data.id}`)
      .set(authHeader(token))
      .send({ date: '2026-10-15', slot: 'after_dinner', value: 99 });

    expect(moved.status).toBe(400);
    expect(moved.body.error).toBe('You can add only 4 readings per day.');
  });
});
