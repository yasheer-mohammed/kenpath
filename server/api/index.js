const createApp = require('../src/app');

// Vercel serverless entry — Express handles /api/* routes.
module.exports = createApp();
