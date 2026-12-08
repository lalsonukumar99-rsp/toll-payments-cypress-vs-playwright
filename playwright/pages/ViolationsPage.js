class ViolationsPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.numberInput = page.getByTestId('violation-number');
    this.plateInput = page.getByTestId('plate');
    this.lookupButton = page.getByTestId('lookup');
    this.details = page.getByTestId('violation-details');
    this.paySection = page.getByTestId('pay-section');
    this.alert = page.getByTestId('alert');
  }

  async goto() { await this.page.goto('/violations.html'); }

  async lookup(number, plate) {
    await this.numberInput.fill(number);
    await this.plateInput.fill(plate);
    await this.lookupButton.click();
  }

  async pay(cardLabel) {
    await this.page.getByTestId('card-select').selectOption({ label: cardLabel });
    await this.page.getByTestId('pay-violation').click();
  }

  field(name) { return this.page.getByTestId(`v-${name}`); }
}
module.exports = { ViolationsPage };
