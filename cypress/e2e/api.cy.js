import data from '../../shared/test-data.json';

describe('API', () => {
  beforeEach(() => {
    cy.resetApp();
    cy.loginByApi();
  });

  it('TC-11 card APIs never expose or accept raw card numbers', () => {
    const { visa } = data.cards;
    cy.apiCall('POST', '/api/cards/tokenize', visa).then(({ status, body }) => {
      expect(status).to.eq(201);
      expect(body).to.have.all.keys('token', 'brand', 'last4');
    });
    cy.apiCall('POST', '/api/cards', { number: visa.number, cvv: visa.cvv }).then(({ status, body }) => {
      expect(status).to.eq(400);
      expect(body.error).to.eq('PAN_NOT_ALLOWED');
    });
    cy.addCardByApi(data.cards.mastercard);
    cy.apiCall('GET', '/api/cards').its('body').then((cards) => {
      expect(JSON.stringify(cards)).not.to.contain('5555555555554444');
      expect(cards[0]).to.include({ brand: 'MASTERCARD', last4: '4444' });
    });
  });

  it('TC-12 a toll cannot be paid twice', () => {
    cy.addCardByApi(data.cards.visa).then((cardToken) => {
      cy.apiCall('POST', '/api/tolls/pay', { tollIds: ['T1001'], cardToken }).its('status').should('eq', 201);
      cy.apiCall('POST', '/api/tolls/pay', { tollIds: ['T1001'], cardToken }).then(({ status, body }) => {
        expect(status).to.eq(409);
        expect(body.error).to.eq('ALREADY_PAID');
      });
    });
  });
});
