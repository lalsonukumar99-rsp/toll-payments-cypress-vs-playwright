import data from '../../shared/test-data.json';
import tollsPage from '../support/pages/TollsPage';

describe('Toll payments', () => {
  beforeEach(() => {
    cy.resetApp();
    cy.loginByApi();
  });

  it('TC-04 pays selected tolls and shows a receipt', () => {
    const { ids, total } = data.tolls.payTwo;
    cy.addCardByApi(data.cards.visa);
    tollsPage.visit().select(...ids).chooseCard('VISA ****4242');
    tollsPage.selectedCount().should('have.text', String(ids.length));
    tollsPage.selectedTotal().should('have.text', `$${total.toFixed(2)}`);

    cy.intercept('POST', '/api/tolls/pay').as('pay');
    tollsPage.pay();
    cy.wait('@pay').its('response.statusCode').should('eq', 201);

    cy.byTestId('receipt-number').invoke('text').should('match', /^RCPT-\d+$/);
    cy.byTestId('receipt-total').should('have.text', `$${total.toFixed(2)}`);
    cy.byTestId('receipt-card').should('have.text', 'VISA ****4242');
    cy.byTestId('receipt-items').should('have.text', ids.join(', '));
    tollsPage.rows().should('have.length', data.tolls.unpaidCount - ids.length);
  });

  it('TC-05 select all shows the full balance', () => {
    tollsPage.visit().selectAll();
    tollsPage.selectedCount().should('have.text', String(data.tolls.unpaidCount));
    tollsPage.selectedTotal().should('have.text', `$${data.tolls.unpaidTotal.toFixed(2)}`);
    cy.byTestId('pay-tolls').should('be.disabled'); // no card selected yet
  });

  it('TC-06 declined card shows an error and keeps the toll unpaid', () => {
    cy.addCardByApi(data.cards.declined);
    tollsPage.visit().select('T1001').chooseCard('VISA ****0002').pay();
    tollsPage.alert().should('have.text', 'Your card was declined');
    cy.byTestId('receipt').should('not.be.visible');
    tollsPage.rows().should('have.length', data.tolls.unpaidCount);
  });
});
