import data from '../../shared/test-data.json';
import violationsPage from '../support/pages/ViolationsPage';

const usd = (n) => `$${n.toFixed(2)}`;

describe('Violations', () => {
  beforeEach(() => {
    cy.resetApp();
    cy.loginByApi();
  });

  it('TC-07 on-time violation has no late fee', () => {
    const v = data.violations.onTime;
    violationsPage.visit().lookup(v.number, v.plate);
    violationsPage.field('status').should('have.text', 'OPEN');
    violationsPage.field('toll').should('have.text', usd(v.toll));
    violationsPage.field('admin-fee').should('have.text', usd(v.adminFee));
    violationsPage.field('late-row').should('not.be.visible');
    violationsPage.field('total').should('have.text', usd(v.total));
  });

  it('TC-08 overdue violation adds a $25 late fee', () => {
    const v = data.violations.overdue;
    violationsPage.visit().lookup(v.number, v.plate.toLowerCase()); // plate lookup is case-insensitive
    violationsPage.field('status').should('have.text', 'OVERDUE');
    violationsPage.field('late-fee').should('have.text', usd(v.lateFee));
    violationsPage.field('total').should('have.text', usd(v.total));
  });

  it('TC-09 pays a violation and it then shows as PAID', () => {
    const v = data.violations.onTime;
    cy.addCardByApi(data.cards.visa);
    violationsPage.visit().lookup(v.number, v.plate).pay('VISA ****4242');
    violationsPage.alert().should('have.text', 'Violation paid');
    violationsPage.field('receipt-number').invoke('text').should('match', /^RCPT-\d+$/);

    violationsPage.lookup(v.number, v.plate);
    violationsPage.field('status').should('have.text', 'PAID');
    cy.byTestId('pay-section').should('not.be.visible');
  });

  it('TC-10 unknown number/plate combination is not found', () => {
    const v = data.violations.wrongPlate;
    violationsPage.visit().lookup(v.number, v.plate);
    violationsPage.alert().should('have.text', 'No violation found for that number and plate');
    cy.byTestId('violation-details').should('not.be.visible');
  });
});
