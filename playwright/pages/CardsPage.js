class CardsPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.name = page.getByTestId('card-name');
    this.number = page.getByTestId('card-number');
    this.expiry = page.getByTestId('card-expiry');
    this.cvv = page.getByTestId('card-cvv');
    this.save = page.getByTestId('save-card');
    this.savedCards = page.getByTestId('saved-card');
    this.noCards = page.getByTestId('no-cards');
    this.alert = page.getByTestId('alert');
  }

  async goto() { await this.page.goto('/cards.html'); }

  async addCard({ nameOnCard, number, expiry, cvv }) {
    if (nameOnCard) await this.name.fill(nameOnCard);
    if (number) await this.number.fill(number);
    if (expiry) await this.expiry.fill(expiry);
    if (cvv) await this.cvv.fill(cvv);
    await this.save.click();
  }

  fieldError(field) { return this.page.getByTestId(`error-${field}`); }
}
module.exports = { CardsPage };
