const readingService = require('../services/readingService');
const { validateReadingInput } = require('../validators/readingValidator');
const { todayInAppTimezone, isValidDateString } = require('../utils/dates');
const { AppError, asyncHandler } = require('../utils/http');

const list = asyncHandler(async (req, res) => {
  const { page, limit, date } = req.query;
  if (date && !isValidDateString(date)) {
    throw new AppError('Please enter a valid date.');
  }

  const result = await readingService.listReadings(req.user.id, { page, limit, date });
  res.json(result);
});

const getById = asyncHandler(async (req, res) => {
  const reading = await readingService.getReading(req.user.id, req.params.id);
  res.json({ data: reading });
});

const create = asyncHandler(async (req, res) => {
  const parsed = validateReadingInput(req.body || {}, { today: todayInAppTimezone() });
  if (parsed.error) {
    throw new AppError(parsed.error);
  }

  const reading = await readingService.createReading(req.user.id, parsed.value);
  res.status(201).json({ data: reading });
});

const update = asyncHandler(async (req, res) => {
  const parsed = validateReadingInput(req.body || {}, { today: todayInAppTimezone() });
  if (parsed.error) {
    throw new AppError(parsed.error);
  }

  const reading = await readingService.updateReading(req.user.id, req.params.id, parsed.value);
  res.json({ data: reading });
});

const remove = asyncHandler(async (req, res) => {
  await readingService.deleteReading(req.user.id, req.params.id);
  res.status(204).send();
});

module.exports = { list, getById, create, update, remove };
