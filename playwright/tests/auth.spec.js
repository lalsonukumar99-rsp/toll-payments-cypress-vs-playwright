const { test, expect } = require('@playwright/test');
const data = require('../../shared/test-data.json');

test.describe('Auth', () => {
  test.beforeEach(async ({ page, request }) => {
    await request.post('/api/test/reset');
    await page.goto('/index.html');
  });

  test('TC-01 driver signs in and lands on unpaid tolls', async ({ page }) => {
    await page.getByTestId('email').fill(data.user.email);
    await page.getByTestId('password').fill(data.user.password);
    await page.getByTestId('login-submit').click();
    await expect(page).toHaveURL(/\/tolls\.html$/);
    await expect(page.getByTestId('toll-row')).toHaveCount(data.tolls.unpaidCount);
  });

  test('TC-01b wrong password shows an error', async ({ page }) => {
    await page.getByTestId('email').fill(data.user.email);
    await page.getByTestId('password').fill('wrong');
    await page.getByTestId('login-submit').click();
    await expect(page.getByTestId('alert')).toHaveText('Invalid email or password');
  });
});
