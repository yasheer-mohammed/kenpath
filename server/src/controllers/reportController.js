const reportService = require('../services/reportService');
const { asyncHandler } = require('../utils/http');

const daily = asyncHandler(async (req, res) => {
  const data = await reportService.dailyReport(req.user.id, req.query.date);
  res.json({ data });
});

const monthToDate = asyncHandler(async (req, res) => {
  const data = await reportService.monthToDateReport(req.user.id, req.query.date);
  res.json({ data });
});

const monthly = asyncHandler(async (req, res) => {
  const data = await reportService.monthlyReport(req.user.id, req.query.date);
  res.json({ data });
});

const monthSeries = asyncHandler(async (req, res) => {
  const data = await reportService.monthSeries(req.user.id, req.query.date);
  res.json({ data });
});

module.exports = { daily, monthToDate, monthly, monthSeries };
