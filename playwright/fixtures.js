/* global window */
const base = require('@playwright/test');
const data = require('../shared/test-data.json');
const { CardsPage } = require('./pages/CardsPage');
const { TollsPage } = require('./pages/TollsPage');
const { ViolationsPage } = require('./pages/ViolationsPage');

/**
 * Fixtures mirror the Cypress custom commands:
 *  resetApp + loginByApi  -> `token` fixture (auto-resets data)
 *  visitAsUser            -> `page` with the token injected via addInitScript
 *  apiCall / addCardByApi -> `api` fixture
 */
const test = base.test.extend({
  token: async ({ request }, use) => {
    await request.post('/api/test/reset');
    const res = await request.post('/api/auth/login', { data: { email: data.user.email, password: data.user.password } });
    await use((await res.json()).token);
  },

  page: async ({ page, token }, use) => {
    await page.addInitScript((t) => window.localStorage.setItem('token', t), token);
    await use(page);
  },

  api: async ({ request, token }, use) => {
    const headers = { Authorization: `Bearer ${token}` };
    await use({
      call: (method, url, body) => request.fetch(url, { method, data: body, headers }),
      async addCard(card) {
        const tok = await request.post('/api/cards/tokenize', { data: card, headers });
        base.expect(tok.status()).toBe(201);
        const { token: cardToken } = await tok.json();
        const saved = await request.post('/api/cards', { data: { token: cardToken }, headers });
        base.expect(saved.status()).toBe(201);
        return cardToken;
      },
    });
  },

  cardsPage: async ({ page }, use) => use(new CardsPage(page)),
  tollsPage: async ({ page }, use) => use(new TollsPage(page)),
  violationsPage: async ({ page }, use) => use(new ViolationsPage(page)),
});

module.exports = { test, expect: base.expect, data };
