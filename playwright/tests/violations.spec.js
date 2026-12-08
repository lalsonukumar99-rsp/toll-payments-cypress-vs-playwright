const { test, expect, data } = require('../fixtures');

const usd = (n) => `$${n.toFixed(2)}`;

test.describe('Violations', () => {
  test('TC-07 on-time violation has no late fee', async ({ violationsPage }) => {
    const v = data.violations.onTime;
    await violationsPage.goto();
    await violationsPage.lookup(v.number, v.plate);
    await expect(violationsPage.field('status')).toHaveText('OPEN');
    await expect(violationsPage.field('toll')).toHaveText(usd(v.toll));
    await expect(violationsPage.field('admin-fee')).toHaveText(usd(v.adminFee));
    await expect(violationsPage.field('late-row')).toBeHidden();
    await expect(violationsPage.field('total')).toHaveText(usd(v.total));
  });

  test('TC-08 overdue violation adds a $25 late fee', async ({ violationsPage }) => {
    const v = data.violations.overdue;
    await violationsPage.goto();
    await violationsPage.lookup(v.number, v.plate.toLowerCase()); // plate lookup is case-insensitive
    await expect(violationsPage.field('status')).toHaveText('OVERDUE');
    await expect(violationsPage.field('late-fee')).toHaveText(usd(v.lateFee));
    await expect(violationsPage.field('total')).toHaveText(usd(v.total));
  });

  test('TC-09 pays a violation and it then shows as PAID', async ({ api, violationsPage }) => {
    const v = data.violations.onTime;
    await api.addCard(data.cards.visa);
    await violationsPage.goto();
    await violationsPage.lookup(v.number, v.plate);
    await violationsPage.pay('VISA ****4242');
    await expect(violationsPage.alert).toHaveText('Violation paid');
    await expect(violationsPage.field('receipt-number')).toHaveText(/^RCPT-\d+$/);

    await violationsPage.lookup(v.number, v.plate);
    await expect(violationsPage.field('status')).toHaveText('PAID');
    await expect(violationsPage.paySection).toBeHidden();
  });

  test('TC-10 unknown number/plate combination is not found', async ({ violationsPage }) => {
    const v = data.violations.wrongPlate;
    await violationsPage.goto();
    await violationsPage.lookup(v.number, v.plate);
    await expect(violationsPage.alert).toHaveText('No violation found for that number and plate');
    await expect(violationsPage.details).toBeHidden();
  });
});
