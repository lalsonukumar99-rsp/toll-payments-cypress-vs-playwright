class ViolationsPage {
  visit() { cy.visitAsUser('/violations.html'); return this; }

  lookup(number, plate) {
    cy.byTestId('violation-number').clear();
    cy.byTestId('violation-number').type(number);
    cy.byTestId('plate').clear();
    cy.byTestId('plate').type(plate);
    cy.byTestId('lookup').click();
    return this;
  }

  pay(cardLabel) {
    cy.byTestId('card-select').select(cardLabel);
    cy.byTestId('pay-violation').click();
    return this;
  }

  field(name) { return cy.byTestId(`v-${name}`); }
  alert() { return cy.byTestId('alert'); }
}
export default new ViolationsPage();
