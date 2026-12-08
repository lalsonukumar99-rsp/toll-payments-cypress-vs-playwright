class CardsPage {
  visit() { cy.visitAsUser('/cards.html'); return this; }

  addCard({ nameOnCard, number, expiry, cvv }) {
    if (nameOnCard) cy.byTestId('card-name').type(nameOnCard);
    if (number) cy.byTestId('card-number').type(number);
    if (expiry) cy.byTestId('card-expiry').type(expiry);
    if (cvv) cy.byTestId('card-cvv').type(cvv, { log: false });
    cy.byTestId('save-card').click();
    return this;
  }

  savedCards() { return cy.byTestId('saved-card'); }
  fieldError(field) { return cy.byTestId(`error-${field}`); }
  alert() { return cy.byTestId('alert'); }
}
export default new CardsPage();
