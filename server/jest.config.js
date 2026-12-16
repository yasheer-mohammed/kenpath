module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.js'],
  setupFiles: ['<rootDir>/tests/setupEnv.js'],
  globalTeardown: '<rootDir>/tests/globalTeardown.js',
  verbose: true,
};
