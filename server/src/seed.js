const bcrypt = require('bcrypt');
const { pool, query } = require('./db');
const migrate = require('./migrate');
const { todayInAppTimezone } = require('./utils/dates');

const DEMO_EMAIL = 'xavier.j@example.org';
const DEMO_PASSWORD = 'password123';

function addDays(dateString, days) {
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return date.toISOString().slice(0, 10);
}

function startOfMonth(dateString) {
  return `${dateString.slice(0, 7)}-01`;
}

function previousMonthStart(dateString) {
  const [year, month] = dateString.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 2, 1));
  return date.toISOString().slice(0, 10);
}

function buildSampleReadings(today) {
  const readings = [];
  const slots = ['morning_fasting', 'after_breakfast', 'after_lunch', 'after_dinner'];
  const currentMonthStart = startOfMonth(today);
  const prevMonthStart = previousMonthStart(today);

  // Previous month: a full month of mixed readings for the monthly report.
  for (let i = 0; i < 28; i += 1) {
    const date = addDays(prevMonthStart, i);
    if (!date.startsWith(prevMonthStart.slice(0, 7))) {
      break;
    }
    const daySlots = i % 5 === 0 ? slots : slots.slice(0, 2 + (i % 3));
    daySlots.forEach((slot, index) => {
      readings.push({
        date,
        slot,
        value: 90 + ((i * 7 + index * 11) % 80),
      });
    });
  }

  // Current month up to yesterday.
  let cursor = currentMonthStart;
  while (cursor < today) {
    const dayNumber = Number(cursor.slice(8, 10));
    const daySlots = dayNumber % 4 === 0 ? slots : slots.slice(0, 3);
    daySlots.forEach((slot, index) => {
      readings.push({
        date: cursor,
        slot,
        value: 85 + ((dayNumber * 5 + index * 13) % 90),
      });
    });
    cursor = addDays(cursor, 1);
  }

  // Today: two readings so the demo user can still add more.
  readings.push(
    { date: today, slot: 'morning_fasting', value: 98 },
    { date: today, slot: 'after_breakfast', value: 142 }
  );

  return readings;
}

async function seed() {
  await migrate();

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  await query('DELETE FROM users WHERE email = $1', [DEMO_EMAIL]);

  const userResult = await query(
    `
      INSERT INTO users (name, email, password_hash)
      VALUES ($1, $2, $3)
      RETURNING id
    `,
    ['Demo Patient', DEMO_EMAIL, passwordHash]
  );

  const userId = userResult.rows[0].id;
  const today = todayInAppTimezone();
  const readings = buildSampleReadings(today);

  for (const reading of readings) {
    await query(
      `
        INSERT INTO readings (user_id, reading_date, slot, value)
        VALUES ($1, $2, $3, $4)
      `,
      [userId, reading.date, reading.slot, reading.value]
    );
  }

  console.log('Seed complete.');
  console.log(`Demo login: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
  console.log(`Created ${readings.length} sample readings for ${today}.`);
}

if (require.main === module) {
  seed()
    .then(() => pool.end())
    .catch((error) => {
      console.error('Seed failed:', error.message);
      pool.end();
      process.exit(1);
    });
}

module.exports = seed;
