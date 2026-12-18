const config = require('../config');

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function todayInAppTimezone() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: config.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function isValidDateString(value) {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/** Convert YYYY-MM-DD to a Date at UTC midnight for Prisma @db.Date. */
function toDateOnly(dateString) {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

/** Format a Prisma Date / DateTime as YYYY-MM-DD without timezone shift. */
function formatDateOnly(value) {
  if (typeof value === 'string') {
    return value.slice(0, 10);
  }
  return value.toISOString().slice(0, 10);
}

function monthToDateRange(dateString) {
  const [year, month] = dateString.split('-');
  return {
    from: `${year}-${month}-01`,
    to: dateString,
  };
}

function previousMonthRange(dateString) {
  const [year, month] = dateString.split('-').map(Number);
  const previous = new Date(Date.UTC(year, month - 2, 1));
  const prevYear = previous.getUTCFullYear();
  const prevMonthIndex = previous.getUTCMonth();
  const lastDay = new Date(Date.UTC(prevYear, prevMonthIndex + 1, 0)).getUTCDate();
  const mm = String(prevMonthIndex + 1).padStart(2, '0');

  return {
    from: `${prevYear}-${mm}-01`,
    to: `${prevYear}-${mm}-${String(lastDay).padStart(2, '0')}`,
  };
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatDisplayDate(dateString) {
  const [year, month, day] = dateString.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

module.exports = {
  DATE_PATTERN,
  todayInAppTimezone,
  isValidDateString,
  toDateOnly,
  formatDateOnly,
  monthToDateRange,
  previousMonthRange,
  formatDisplayDate,
};
