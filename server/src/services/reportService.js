const {
  todayInAppTimezone,
  isValidDateString,
  monthToDateRange,
  previousMonthRange,
  formatDisplayDate,
} = require('../utils/dates');
const { summarizeReadings } = require('../utils/stats');
const { AppError } = require('../utils/http');
const { readingsInRange } = require('./readingService');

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

async function dailyReport(userId, rawDate) {
  const date = resolveSelectedDate(rawDate);
  return buildReport({
    userId,
    from: date,
    to: date,
    includeReadings: true,
  });
}

async function monthToDateReport(userId, rawDate) {
  const date = resolveSelectedDate(rawDate);
  const range = monthToDateRange(date);
  return buildReport({
    userId,
    from: range.from,
    to: range.to,
    includeReadings: false,
  });
}

async function monthlyReport(userId, rawDate) {
  const date = resolveSelectedDate(rawDate);
  const range = previousMonthRange(date);
  return buildReport({
    userId,
    from: range.from,
    to: range.to,
    includeReadings: false,
  });
}

async function monthSeries(userId, rawDate) {
  const date = resolveSelectedDate(rawDate);
  const range = monthToDateRange(date);
  const readings = await readingsInRange(userId, range.from, range.to);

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

  return {
    from: range.from,
    to: range.to,
    series,
    empty: series.length === 0,
  };
}

module.exports = {
  dailyReport,
  monthToDateReport,
  monthlyReport,
  monthSeries,
  resolveSelectedDate,
};
