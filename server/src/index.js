const createApp = require('./app');
const config = require('./config');
const migrate = require('./migrate');
const { pool } = require('./db');

async function start() {
  await migrate();
  const app = createApp();
  app.listen(config.port, () => {
    console.log(`Sweety API is running on http://localhost:${config.port}`);
  });
}

start().catch((error) => {
  console.error('Failed to start Sweety API:', error.message);
  pool.end();
  process.exit(1);
});
