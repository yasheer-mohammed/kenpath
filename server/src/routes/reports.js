const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { AppError, asyncHandler } = require('../utils/http');
const {
  todayInAppTimezone,
  isValidDateString,
  monthToDateRange,
  previousMonthRange,
  formatDisplayDate,
} = require('../utils/dates');
const { summarizeReadings } = require('../utils/stats');
const { readingsInRange } = require('../services/readingService');

const router = express.Router();

router.use(requireAuth);

function resolveSelectedDate(rawDate) {
  const date = rawDate || todayInAppTimezone();
  if (!isValidDateString(date)) {
    throw new AppError('Please enter a valid date.');
  }
  return date;
}

async function buildReport({ userId, from, to, includeReadings }) {
  const readings = await readingsInRange(userId, from, to);
  const stats = summarizeReadings(readings.map((reading) => reading.value));
  const label =
    from === to
      ? formatDisplayDate(from)
      : `${formatDisplayDate(from)} – ${formatDisplayDate(to)}`;

  return {
    from,
    to,
    label,
    ...stats,
    empty: stats.count === 0,
    ...(includeReadings ? { readings } : {}),
  };
}

router.get(
  '/daily',
  asyncHandler(async (req, res) => {
    const date = resolveSelectedDate(req.query.date);
    const report = await buildReport({
      userId: req.user.id,
      from: date,
      to: date,
      includeReadings: true,
    });
    res.json({ data: report });
  })
);

router.get(
  '/month-to-date',
  asyncHandler(async (req, res) => {
    const date = resolveSelectedDate(req.query.date);
    const range = monthToDateRange(date);
    const report = await buildReport({
      userId: req.user.id,
      from: range.from,
      to: range.to,
      includeReadings: false,
    });
    res.json({ data: report });
  })
);

router.get(
  '/monthly',
  asyncHandler(async (req, res) => {
    const date = resolveSelectedDate(req.query.date);
    const range = previousMonthRange(date);
    const report = await buildReport({
      userId: req.user.id,
      from: range.from,
      to: range.to,
      includeReadings: false,
    });
    res.json({ data: report });
  })
);

router.get(
  '/month-series',
  asyncHandler(async (req, res) => {
    const date = resolveSelectedDate(req.query.date);
    const range = monthToDateRange(date);
    const readings = await readingsInRange(req.user.id, range.from, range.to);

    const byDate = {};
    for (const reading of readings) {
      if (!byDate[reading.date]) {
        byDate[reading.date] = [];
      }
      byDate[reading.date].push(reading.value);
    }

    const series = Object.keys(byDate)
      .sort()
      .map((day) => {
        const values = byDate[day];
        const stats = summarizeReadings(values);
        return {
          date: day,
          label: formatDisplayDate(day),
          average: stats.average,
          highest: stats.highest,
          lowest: stats.lowest,
          count: stats.count,
        };
      });

    res.json({
      data: {
        from: range.from,
        to: range.to,
        series,
        empty: series.length === 0,
      },
    });
  })
);

module.exports = router;
