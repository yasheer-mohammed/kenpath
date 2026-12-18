const createApp = require('./app');
const config = require('./config');

const app = createApp();

app.listen(config.port, '0.0.0.0', () => {
  console.log(`Sweety API listening on http://0.0.0.0:${config.port}`);
});

