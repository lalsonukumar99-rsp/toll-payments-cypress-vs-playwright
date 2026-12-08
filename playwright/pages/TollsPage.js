class TollsPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.rows = page.getByTestId('toll-row');
    this.selectAllBox = page.getByTestId('select-all');
    this.cardSelect = page.getByTestId('card-select');
    this.payButton = page.getByTestId('pay-tolls');
    this.selectedCount = page.getByTestId('selected-count');
    this.selectedTotal = page.getByTestId('selected-total');
    this.alert = page.getByTestId('alert');
    this.receipt = page.getByTestId('receipt');
  }

  async goto() {
    const loaded = this.page.waitForResponse((r) => r.url().includes('/api/tolls'));
    await this.page.goto('/tolls.html');
    await loaded;
  }

  async select(...ids) {
    for (const id of ids) await this.page.getByRole('checkbox', { name: `Select ${id}` }).check();
  }

  async selectAll() { await this.selectAllBox.check(); }
  async chooseCard(label) { await this.cardSelect.selectOption({ label }); }
  async pay() { await this.payButton.click(); }
}
module.exports = { TollsPage };
