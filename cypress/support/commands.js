import data from '../../shared/test-data.json';

// Token of the current test's session (Cypress 16 removed Cypress.env for runtime values)
let authToken = null;

Cypress.Commands.add('byTestId', (id, options) => cy.get(`[data-testid="${id}"]`, options));

Cypress.Commands.add('resetApp', () => cy.request('POST', '/api/test/reset'));

/** Logs in through the API and stores the token for later visits/API calls */
Cypress.Commands.add('loginByApi', (email = data.user.email, password = data.user.password) =>
  cy.request('POST', '/api/auth/login', { email, password }).its('body.token').then((token) => {
    authToken = token;
    return token;
  }));

/** Visits a page already signed in (token injected before the app scripts run) */
Cypress.Commands.add('visitAsUser', (path) =>
  cy.visit(path, { onBeforeLoad: (win) => win.localStorage.setItem('token', authToken) }));

Cypress.Commands.add('apiCall', (method, url, body) =>
  cy.request({ method, url, body, headers: { Authorization: `Bearer ${authToken}` }, failOnStatusCode: false }));

/** Tokenize + save a card through the API; yields the vault token */
Cypress.Commands.add('addCardByApi', (card) =>
  cy.apiCall('POST', '/api/cards/tokenize', card).then((tok) => {
    expect(tok.status).to.eq(201);
    return cy.apiCall('POST', '/api/cards', { token: tok.body.token }).then((saved) => {
      expect(saved.status).to.eq(201);
      return tok.body.token;
    });
  }));
