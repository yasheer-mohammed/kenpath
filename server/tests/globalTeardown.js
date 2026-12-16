const { pool } = require('../src/db');

module.exports = async function globalTeardown() {
  await pool.end();
};
