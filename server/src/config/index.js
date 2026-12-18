const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

const isTest = process.env.NODE_ENV === 'test';

const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 4000,
  databaseUrl: isTest
    ? process.env.DATABASE_URL_TEST || process.env.DATABASE_URL
    : process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  timezone: process.env.APP_TIMEZONE || 'Asia/Kolkata',
};

if (!config.databaseUrl) {
  throw new Error('DATABASE_URL is not set. Copy .env.example to server/.env.');
}

module.exports = config;
