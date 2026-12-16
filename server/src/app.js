const express = require('express');
const cors = require('cors');
const config = require('./config');
const authRoutes = require('./routes/auth');
const readingRoutes = require('./routes/readings');
const reportRoutes = require('./routes/reports');
const errorHandler = require('./middleware/errorHandler');

function createApp() {
  const app = express();

  app.use(
    cors({
      origin: config.clientOrigin,
    })
  );
  app.use(express.json());

  app.get('/api/health', (req, res) => {
    res.json({ ok: true, name: 'Sweety' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/readings', readingRoutes);
  app.use('/api/reports', reportRoutes);

  app.use((req, res) => {
    res.status(404).json({ error: 'That page was not found.' });
  });

  app.use(errorHandler);
  return app;
}

module.exports = createApp;
