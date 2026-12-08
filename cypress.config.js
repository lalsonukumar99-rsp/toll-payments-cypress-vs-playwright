const { defineConfig } = require('cypress');

module.exports = defineConfig({
  reporter: 'cypress-mochawesome-reporter',
  reporterOptions: { reportDir: 'cypress/reports', charts: true, embeddedScreenshots: true, inlineAssets: true },
  retries: { runMode: 1, openMode: 0 },
  video: false,
  e2e: {
    baseUrl: process.env.BASE_URL || 'http://localhost:4000',
    specPattern: 'cypress/e2e/**/*.cy.js',
    setupNodeEvents(on) {
      require('cypress-mochawesome-reporter/plugin')(on);
    },
  },
});
