const express = require('express');
const cors = require('cors');
const config = require('./config');
const authRoutes = require('./routes/authRoutes');
const readingRoutes = require('./routes/readingRoutes');
const reportRoutes = require('./routes/reportRoutes');
const errorHandler = require('./middleware/errorHandler');

function createApp() {
  const app = express();

  const allowedOrigins = new Set(
    [config.clientUrl, 'http://localhost:5173', 'https://localhost', 'capacitor://localhost']
      .filter(Boolean)
      .flatMap((value) => value.split(',').map((part) => part.trim()))
  );

  app.use(
    cors({
      origin(origin, callback) {
        // Allow non-browser clients (curl, mobile WebView without Origin) and configured web/Android origins.
        if (!origin || allowedOrigins.has(origin)) {
          return callback(null, true);
        }
        return callback(null, false);
      },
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
