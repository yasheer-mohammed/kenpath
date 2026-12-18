const {
  app,
  request,
  resetDatabase,
  registerUser,
  authHeader,
} = require('./helpers');
const { previousMonthRange, monthToDateRange } = require('../src/utils/dates');
const { summarizeReadings } = require('../src/utils/stats');

let token;

beforeAll(async () => {
  await resetDatabase();
});

beforeEach(async () => {
  await resetDatabase();
  const { response } = await registerUser();
  token = response.body.token;
});

async function add(date, slot, value) {
  const response = await request(app)
    .post('/api/readings')
    .set(authHeader(token))
    .send({ date, slot, value });
  expect(response.status).toBe(201);
}

describe('report date ranges', () => {
  test('uses the selected date, month-to-date and previous month', () => {
    expect(monthToDateRange('2026-10-15')).toEqual({
      from: '2026-10-01',
      to: '2026-10-15',
    });
    expect(previousMonthRange('2026-10-15')).toEqual({
      from: '2026-09-01',
      to: '2026-09-30',
    });
  });

  test('rounds the average to 1 decimal place', () => {
    expect(summarizeReadings([100, 101, 102])).toEqual({
      count: 3,
      highest: 102,
      lowest: 100,
      average: 101,
    });
    expect(summarizeReadings([100, 101]).average).toBe(100.5);
  });
});

describe('GET /api/reports', () => {
  test('returns an empty state when there are no readings', async () => {
    const response = await request(app)
      .get('/api/reports/daily?date=2026-10-15')
      .set(authHeader(token));

    expect(response.status).toBe(200);
    expect(response.body.data.empty).toBe(true);
    expect(response.body.data.count).toBe(0);
    expect(response.body.data.highest).toBeNull();
    expect(response.body.data.readings).toEqual([]);
  });

  test('summarises daily, month-to-date and previous-month readings', async () => {
    await add('2026-09-02', 'morning_fasting', 90);
    await add('2026-09-30', 'after_dinner', 150);
    await add('2026-10-01', 'morning_fasting', 100);
    await add('2026-10-15', 'morning_fasting', 110);
    await add('2026-10-15', 'after_lunch', 140);
    await add('2026-10-16', 'morning_fasting', 200);

    const daily = await request(app)
      .get('/api/reports/daily?date=2026-10-15')
      .set(authHeader(token));
    expect(daily.body.data.label).toBe('15 Oct 2026');
    expect(daily.body.data.count).toBe(2);
    expect(daily.body.data.highest).toBe(140);
    expect(daily.body.data.lowest).toBe(110);
    expect(daily.body.data.average).toBe(125);
    expect(daily.body.data.readings).toHaveLength(2);

    const monthToDate = await request(app)
      .get('/api/reports/month-to-date?date=2026-10-15')
      .set(authHeader(token));
    expect(monthToDate.body.data.label).toBe('1 Oct 2026 – 15 Oct 2026');
    expect(monthToDate.body.data.count).toBe(3);
    expect(monthToDate.body.data.highest).toBe(140);
    expect(monthToDate.body.data.lowest).toBe(100);
    expect(monthToDate.body.data.average).toBe(116.7);

    const monthly = await request(app)
      .get('/api/reports/monthly?date=2026-10-15')
      .set(authHeader(token));
    expect(monthly.body.data.label).toBe('1 Sep 2026 – 30 Sep 2026');
    expect(monthly.body.data.count).toBe(2);
    expect(monthly.body.data.highest).toBe(150);
    expect(monthly.body.data.lowest).toBe(90);
    expect(monthly.body.data.average).toBe(120);
  });

  test("prevents access to another user's reports", async () => {
    await add('2026-10-15', 'morning_fasting', 110);

    const other = await registerUser({ email: 'report-other@example.com', name: 'Other' });
    const response = await request(app)
      .get('/api/reports/daily?date=2026-10-15')
      .set(authHeader(other.response.body.token));

    expect(response.status).toBe(200);
    expect(response.body.data.empty).toBe(true);
    expect(response.body.data.count).toBe(0);
  });
});
