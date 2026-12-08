class TollsPage {
  visit() {
    cy.intercept('GET', '/api/tolls*').as('tolls');
    cy.visitAsUser('/tolls.html');
    cy.wait('@tolls');
    return this;
  }

  rows() { return cy.byTestId('toll-row'); }
  select(...ids) { ids.forEach((id) => cy.get(`[data-testid="toll-checkbox"][value="${id}"]`).check()); return this; }
  selectAll() { cy.byTestId('select-all').check(); return this; }
  chooseCard(label) { cy.byTestId('card-select').select(label); return this; }
  pay() { cy.byTestId('pay-tolls').click(); return this; }
  selectedTotal() { return cy.byTestId('selected-total'); }
  selectedCount() { return cy.byTestId('selected-count'); }
  alert() { return cy.byTestId('alert'); }
}
export default new TollsPage();
