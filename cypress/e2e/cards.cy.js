import data from '../../shared/test-data.json';
import cardsPage from '../support/pages/CardsPage';

describe('Payment cards', () => {
  beforeEach(() => {
    cy.resetApp();
    cy.loginByApi();
    cardsPage.visit();
  });

  it('TC-02 card is tokenized before it is saved (no card number in the save request)', () => {
    const { visa } = data.cards;
    cy.intercept('POST', '/api/cards/tokenize').as('tokenize');
    cy.intercept('POST', '/api/cards').as('saveCard');

    cardsPage.addCard(visa);

    cy.wait('@tokenize').then(({ request, response }) => {
      expect(request.body.number).to.eq(visa.number);
      expect(response.body).to.have.all.keys('token', 'brand', 'last4');
      expect(response.body.token).to.match(/^tok_[a-f0-9]{24}$/);
    });
    cy.wait('@saveCard').then(({ request }) => {
      expect(Object.keys(request.body)).to.deep.eq(['token']);
      expect(JSON.stringify(request.body)).not.to.contain(visa.number.replace(/\s/g, ''));
    });
    cardsPage.alert().should('have.text', `VISA card ending ${visa.last4} saved`);
    cardsPage.savedCards().should('have.length', 1).first().should('contain.text', `VISA ****${visa.last4}`);
    cy.byTestId('card-number').should('have.value', '');
  });

  data.invalidCards.forEach(({ case: name, card, field, error }) => {
    it(`TC-03 validation: ${name}`, () => {
      cardsPage.addCard(card);
      cardsPage.fieldError(field).should('have.text', error);
      cy.byTestId('no-cards').should('be.visible');
    });
  });

  it('TC-03b detects Mastercard and Amex brands', () => {
    cardsPage.addCard(data.cards.mastercard);
    cardsPage.alert().should('contain.text', 'MASTERCARD');
    cardsPage.addCard(data.cards.amex);
    cardsPage.alert().should('contain.text', 'AMEX');
    cardsPage.savedCards().should('have.length', 2);
  });
});
