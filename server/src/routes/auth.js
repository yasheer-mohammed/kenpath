const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { query } = require('../db');
const config = require('../config');
const { AppError, asyncHandler } = require('../utils/http');
const { validateRegister, validateLogin } = require('../validators/auth');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
const SALT_ROUNDS = 10;

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const parsed = validateRegister(req.body || {});
    if (parsed.error) {
      throw new AppError(parsed.error);
    }

    const { name, email, password } = parsed.value;
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    try {
      const result = await query(
        `
          INSERT INTO users (name, email, password_hash)
          VALUES ($1, $2, $3)
          RETURNING id, name, email
        `,
        [name, email, passwordHash]
      );

      const user = result.rows[0];
      res.status(201).json({
        token: signToken(user),
        user: publicUser(user),
      });
    } catch (error) {
      if (error.code === '23505') {
        throw new AppError('An account with this email already exists.');
      }
      throw error;
    }
  })
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const parsed = validateLogin(req.body || {});
    if (parsed.error) {
      throw new AppError(parsed.error);
    }

    const { email, password } = parsed.value;
    const result = await query(
      'SELECT id, name, email, password_hash FROM users WHERE email = $1',
      [email]
    );
    const user = result.rows[0];

    if (!user) {
      throw new AppError('Email or password is incorrect.', 401);
    }

    const matches = await bcrypt.compare(password, user.password_hash);
    if (!matches) {
      throw new AppError('Email or password is incorrect.', 401);
    }

    res.json({
      token: signToken(user),
      user: publicUser(user),
    });
  })
);

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const result = await query('SELECT id, name, email FROM users WHERE id = $1', [req.user.id]);
    if (!result.rows[0]) {
      throw new AppError('Please log in to continue.', 401);
    }
    res.json({ user: publicUser(result.rows[0]) });
  })
);

module.exports = router;
