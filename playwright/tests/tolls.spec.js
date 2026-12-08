const { test, expect, data } = require('../fixtures');

test.describe('Toll payments', () => {
  test('TC-04 pays selected tolls and shows a receipt', async ({ api, tollsPage, page }) => {
    const { ids, total } = data.tolls.payTwo;
    await api.addCard(data.cards.visa);
    await tollsPage.goto();
    await tollsPage.select(...ids);
    await tollsPage.chooseCard('VISA ****4242');
    await expect(tollsPage.selectedCount).toHaveText(String(ids.length));
    await expect(tollsPage.selectedTotal).toHaveText(`$${total.toFixed(2)}`);

    const payResponse = page.waitForResponse('**/api/tolls/pay');
    await tollsPage.pay();
    expect((await payResponse).status()).toBe(201);

    await expect(page.getByTestId('receipt-number')).toHaveText(/^RCPT-\d+$/);
    await expect(page.getByTestId('receipt-total')).toHaveText(`$${total.toFixed(2)}`);
    await expect(page.getByTestId('receipt-card')).toHaveText('VISA ****4242');
    await expect(page.getByTestId('receipt-items')).toHaveText(ids.join(', '));
    await expect(tollsPage.rows).toHaveCount(data.tolls.unpaidCount - ids.length);
  });

  test('TC-05 select all shows the full balance', async ({ tollsPage }) => {
    await tollsPage.goto();
    await tollsPage.selectAll();
    await expect(tollsPage.selectedCount).toHaveText(String(data.tolls.unpaidCount));
    await expect(tollsPage.selectedTotal).toHaveText(`$${data.tolls.unpaidTotal.toFixed(2)}`);
    await expect(tollsPage.payButton).toBeDisabled(); // no card selected yet
  });

  test('TC-06 declined card shows an error and keeps the toll unpaid', async ({ api, tollsPage }) => {
    await api.addCard(data.cards.declined);
    await tollsPage.goto();
    await tollsPage.select('T1001');
    await tollsPage.chooseCard('VISA ****0002');
    await tollsPage.pay();
    await expect(tollsPage.alert).toHaveText('Your card was declined');
    await expect(tollsPage.receipt).toBeHidden();
    await expect(tollsPage.rows).toHaveCount(data.tolls.unpaidCount);
  });
});
