const { query } = require('../db');
const { AppError } = require('../utils/http');
const { slotLabel } = require('../utils/slots');

function mapReading(row) {
  return {
    id: row.id,
    date: row.reading_date,
    slot: row.slot,
    slotLabel: slotLabel(row.slot),
    value: row.value,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function countReadingsOnDate(userId, date, excludeId = null) {
  const params = [userId, date];
  let sql = `
    SELECT COUNT(*)::int AS count
    FROM readings
    WHERE user_id = $1 AND reading_date = $2
  `;

  if (excludeId) {
    params.push(excludeId);
    sql += ' AND id <> $3';
  }

  const result = await query(sql, params);
  return result.rows[0].count;
}

async function findSlotOnDate(userId, date, slot, excludeId = null) {
  const params = [userId, date, slot];
  let sql = `
    SELECT id
    FROM readings
    WHERE user_id = $1 AND reading_date = $2 AND slot = $3
  `;

  if (excludeId) {
    params.push(excludeId);
    sql += ' AND id <> $4';
  }

  const result = await query(sql, params);
  return result.rows[0] || null;
}

async function assertDayRules({ userId, date, slot, excludeId = null }) {
  const count = await countReadingsOnDate(userId, date, excludeId);
  if (count >= 4) {
    throw new AppError('You can add only 4 readings per day.');
  }

  const existingSlot = await findSlotOnDate(userId, date, slot, excludeId);
  if (existingSlot) {
    throw new AppError(`You already have an ${slotLabel(slot)} reading for this date.`);
  }
}

async function listReadings(userId, { page = 1, limit = 20, date } = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
  const offset = (safePage - 1) * safeLimit;

  const filters = ['user_id = $1'];
  const params = [userId];

  if (date) {
    params.push(date);
    filters.push(`reading_date = $${params.length}`);
  }

  const where = filters.join(' AND ');

  const countResult = await query(
    `SELECT COUNT(*)::int AS total FROM readings WHERE ${where}`,
    params
  );

  params.push(safeLimit, offset);
  const listResult = await query(
    `
      SELECT id, reading_date::text AS reading_date, slot, value, created_at, updated_at
      FROM readings
      WHERE ${where}
      ORDER BY reading_date DESC,
        CASE slot
          WHEN 'morning_fasting' THEN 1
          WHEN 'after_breakfast' THEN 2
          WHEN 'after_lunch' THEN 3
          WHEN 'after_dinner' THEN 4
        END ASC
      LIMIT $${params.length - 1} OFFSET $${params.length}
    `,
    params
  );

  const total = countResult.rows[0].total;

  return {
    data: listResult.rows.map(mapReading),
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
}

async function getReading(userId, id) {
  const result = await query(
    `
      SELECT id, reading_date::text AS reading_date, slot, value, created_at, updated_at
      FROM readings
      WHERE id = $1 AND user_id = $2
    `,
    [id, userId]
  );

  if (!result.rows[0]) {
    throw new AppError('Reading not found.', 404);
  }

  return mapReading(result.rows[0]);
}

async function createReading(userId, input) {
  await assertDayRules({ userId, date: input.date, slot: input.slot });

  try {
    const result = await query(
      `
        INSERT INTO readings (user_id, reading_date, slot, value)
        VALUES ($1, $2, $3, $4)
        RETURNING id, reading_date::text AS reading_date, slot, value, created_at, updated_at
      `,
      [userId, input.date, input.slot, input.value]
    );
    return mapReading(result.rows[0]);
  } catch (error) {
    if (error.code === '23505') {
      throw new AppError(`You already have an ${slotLabel(input.slot)} reading for this date.`);
    }
    throw error;
  }
}

async function updateReading(userId, id, input) {
  await getReading(userId, id);
  await assertDayRules({
    userId,
    date: input.date,
    slot: input.slot,
    excludeId: id,
  });

  try {
    const result = await query(
      `
        UPDATE readings
        SET reading_date = $1, slot = $2, value = $3, updated_at = NOW()
        WHERE id = $4 AND user_id = $5
        RETURNING id, reading_date::text AS reading_date, slot, value, created_at, updated_at
      `,
      [input.date, input.slot, input.value, id, userId]
    );
    return mapReading(result.rows[0]);
  } catch (error) {
    if (error.code === '23505') {
      throw new AppError(`You already have an ${slotLabel(input.slot)} reading for this date.`);
    }
    throw error;
  }
}

async function deleteReading(userId, id) {
  const result = await query(
    'DELETE FROM readings WHERE id = $1 AND user_id = $2 RETURNING id',
    [id, userId]
  );

  if (!result.rows[0]) {
    throw new AppError('Reading not found.', 404);
  }
}

async function readingsInRange(userId, from, to) {
  const result = await query(
    `
      SELECT id, reading_date::text AS reading_date, slot, value, created_at, updated_at
      FROM readings
      WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3
      ORDER BY reading_date ASC,
        CASE slot
          WHEN 'morning_fasting' THEN 1
          WHEN 'after_breakfast' THEN 2
          WHEN 'after_lunch' THEN 3
          WHEN 'after_dinner' THEN 4
        END ASC
    `,
    [userId, from, to]
  );

  return result.rows.map(mapReading);
}

module.exports = {
  listReadings,
  getReading,
  createReading,
  updateReading,
  deleteReading,
  readingsInRange,
};
