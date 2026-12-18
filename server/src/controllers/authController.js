const authService = require('../services/authService');
const { validateRegister, validateLogin } = require('../validators/authValidator');
const { AppError, asyncHandler } = require('../utils/http');

const register = asyncHandler(async (req, res) => {
  const parsed = validateRegister(req.body || {});
  if (parsed.error) {
    throw new AppError(parsed.error);
  }

  const result = await authService.register(parsed.value);
  res.status(201).json(result);
});

const login = asyncHandler(async (req, res) => {
  const parsed = validateLogin(req.body || {});
  if (parsed.error) {
    throw new AppError(parsed.error);
  }

  const result = await authService.login(parsed.value);
  res.json(result);
});

const me = asyncHandler(async (req, res) => {
  const result = await authService.getMe(req.user.id);
  res.json(result);
});

module.exports = { register, login, me };
