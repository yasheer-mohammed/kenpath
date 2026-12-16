const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { AppError, asyncHandler } = require('../utils/http');
const { validateReadingInput } = require('../validators/reading');
const { todayInAppTimezone, isValidDateString } = require('../utils/dates');
const readingService = require('../services/readingService');

const router = express.Router();

router.use(requireAuth);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { page, limit, date } = req.query;
    if (date && !isValidDateString(date)) {
      throw new AppError('Please enter a valid date.');
    }

    const result = await readingService.listReadings(req.user.id, { page, limit, date });
    res.json(result);
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const reading = await readingService.getReading(req.user.id, Number(req.params.id));
    res.json({ data: reading });
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const parsed = validateReadingInput(req.body || {}, { today: todayInAppTimezone() });
    if (parsed.error) {
      throw new AppError(parsed.error);
    }

    const reading = await readingService.createReading(req.user.id, parsed.value);
    res.status(201).json({ data: reading });
  })
);

router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const parsed = validateReadingInput(req.body || {}, { today: todayInAppTimezone() });
    if (parsed.error) {
      throw new AppError(parsed.error);
    }

    const reading = await readingService.updateReading(
      req.user.id,
      Number(req.params.id),
      parsed.value
    );
    res.json({ data: reading });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await readingService.deleteReading(req.user.id, Number(req.params.id));
    res.status(204).send();
  })
);

module.exports = router;
