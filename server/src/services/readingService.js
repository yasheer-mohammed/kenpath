const { Prisma } = require('@prisma/client');
const prisma = require('../config/prisma');
const { AppError } = require('../utils/http');
const { slotLabel, SLOT_ORDER } = require('../utils/slots');
const { toDateOnly, formatDateOnly } = require('../utils/dates');

function mapReading(row) {
  return {
    id: row.id,
    date: formatDateOnly(row.readingDate),
    slot: row.timeSlot,
    timeSlot: row.timeSlot,
    slotLabel: slotLabel(row.timeSlot),
    value: row.value,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function isUuid(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    String(value || '')
  );
}

function duplicateSlotError(slot) {
  return new AppError(`You already have an ${slotLabel(slot)} reading for this date.`);
}

async function assertDayRules(tx, { userId, date, slot, excludeId = null }) {
  const readingDate = toDateOnly(date);

  const count = await tx.reading.count({
    where: {
      userId,
      readingDate,
      ...(excludeId ? { NOT: { id: excludeId } } : {}),
    },
  });

  if (count >= 4) {
    throw new AppError('You can add only 4 readings per day.');
  }

  const existingSlot = await tx.reading.findFirst({
    where: {
      userId,
      readingDate,
      timeSlot: slot,
      ...(excludeId ? { NOT: { id: excludeId } } : {}),
    },
    select: { id: true },
  });

  if (existingSlot) {
    throw duplicateSlotError(slot);
  }
}

async function listReadings(userId, { page = 1, limit = 20, date } = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
  const skip = (safePage - 1) * safeLimit;

  const where = {
    userId,
    ...(date ? { readingDate: toDateOnly(date) } : {}),
  };

  const [total, rows] = await Promise.all([
    prisma.reading.count({ where }),
    prisma.reading.findMany({
      where,
      orderBy: [{ readingDate: 'desc' }, { timeSlot: 'asc' }],
      skip,
      take: safeLimit,
    }),
  ]);

  const data = rows
    .map(mapReading)
    .sort((a, b) => {
      if (a.date !== b.date) {
        return a.date < b.date ? 1 : -1;
      }
      return (SLOT_ORDER[a.slot] || 99) - (SLOT_ORDER[b.slot] || 99);
    });

  return {
    data,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
}

async function getReading(userId, id) {
  if (!isUuid(id)) {
    throw new AppError('Reading not found.', 404);
  }

  const reading = await prisma.reading.findFirst({
    where: { id, userId },
  });

  if (!reading) {
    throw new AppError('Reading not found.', 404);
  }

  return mapReading(reading);
}

async function createReading(userId, input) {
  try {
    const reading = await prisma.$transaction(async (tx) => {
      // Serialize writes per user so the 4-per-day check is concurrency-safe.
      await tx.$queryRaw`SELECT id FROM users WHERE id = ${userId}::uuid FOR UPDATE`;
      await assertDayRules(tx, {
        userId,
        date: input.date,
        slot: input.slot,
      });

      return tx.reading.create({
        data: {
          userId,
          readingDate: toDateOnly(input.date),
          timeSlot: input.slot,
          value: input.value,
        },
      });
    });

    return mapReading(reading);
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw duplicateSlotError(input.slot);
    }
    throw error;
  }
}

async function updateReading(userId, id, input) {
  if (!isUuid(id)) {
    throw new AppError('Reading not found.', 404);
  }

  try {
    const reading = await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM users WHERE id = ${userId}::uuid FOR UPDATE`;

      const existing = await tx.reading.findFirst({
        where: { id, userId },
      });
      if (!existing) {
        throw new AppError('Reading not found.', 404);
      }

      await assertDayRules(tx, {
        userId,
        date: input.date,
        slot: input.slot,
        excludeId: id,
      });

      return tx.reading.update({
        where: { id },
        data: {
          readingDate: toDateOnly(input.date),
          timeSlot: input.slot,
          value: input.value,
        },
      });
    });

    return mapReading(reading);
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw duplicateSlotError(input.slot);
    }
    throw error;
  }
}

async function deleteReading(userId, id) {
  if (!isUuid(id)) {
    throw new AppError('Reading not found.', 404);
  }

  const result = await prisma.reading.deleteMany({
    where: { id, userId },
  });

  if (result.count === 0) {
    throw new AppError('Reading not found.', 404);
  }
}

async function readingsInRange(userId, from, to) {
  const rows = await prisma.reading.findMany({
    where: {
      userId,
      readingDate: {
        gte: toDateOnly(from),
        lte: toDateOnly(to),
      },
    },
    orderBy: [{ readingDate: 'asc' }, { timeSlot: 'asc' }],
  });

  return rows
    .map(mapReading)
    .sort((a, b) => {
      if (a.date !== b.date) {
        return a.date < b.date ? -1 : 1;
      }
      return (SLOT_ORDER[a.slot] || 99) - (SLOT_ORDER[b.slot] || 99);
    });
}

module.exports = {
  listReadings,
  getReading,
  createReading,
  updateReading,
  deleteReading,
  readingsInRange,
  mapReading,
};
