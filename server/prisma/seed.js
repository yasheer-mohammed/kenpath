const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const prisma = new PrismaClient();

const DEMO_EMAIL = 'demo@sweety.com';
const DEMO_PASSWORD = 'Demo@123';
const DEMO_NAME = 'Demo Patient';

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

function todayInAppTimezone() {
  const timezone = process.env.APP_TIMEZONE || 'Asia/Kolkata';
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function toDateOnly(dateString) {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function buildSampleReadings(today) {
  const readings = [];
  const slots = ['morning_fasting', 'after_breakfast', 'after_lunch', 'after_dinner'];
  const currentMonthStart = startOfMonth(today);
  const prevMonthStart = previousMonthStart(today);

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

  readings.push(
    { date: today, slot: 'morning_fasting', value: 98 },
    { date: today, slot: 'after_breakfast', value: 142 }
  );

  return readings;
}

async function seed() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const user = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: {
      name: DEMO_NAME,
      password: passwordHash,
      role: 'PATIENT',
    },
    create: {
      name: DEMO_NAME,
      email: DEMO_EMAIL,
      password: passwordHash,
      role: 'PATIENT',
    },
  });

  await prisma.reading.deleteMany({ where: { userId: user.id } });

  const today = todayInAppTimezone();
  const readings = buildSampleReadings(today);

  await prisma.reading.createMany({
    data: readings.map((reading) => ({
      userId: user.id,
      readingDate: toDateOnly(reading.date),
      timeSlot: reading.slot,
      value: reading.value,
    })),
    skipDuplicates: true,
  });

  console.log('Seed complete.');
  console.log(`Demo login: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
  console.log(`Created ${readings.length} sample readings for ${today}.`);
}

seed()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
