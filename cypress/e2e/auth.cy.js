import data from '../../shared/test-data.json';

describe('Auth', () => {
  beforeEach(() => {
    cy.resetApp();
    cy.visit('/index.html');
  });

  it('TC-01 driver signs in and lands on unpaid tolls', () => {
    cy.byTestId('email').type(data.user.email);
    cy.byTestId('password').type(data.user.password, { log: false });
    cy.byTestId('login-submit').click();
    cy.location('pathname').should('eq', '/tolls.html');
    cy.byTestId('toll-row').should('have.length', data.tolls.unpaidCount);
  });

  it('TC-01b wrong password shows an error', () => {
    cy.byTestId('email').type(data.user.email);
    cy.byTestId('password').type('wrong');
    cy.byTestId('login-submit').click();
    cy.byTestId('alert').should('have.text', 'Invalid email or password');
  });
});
