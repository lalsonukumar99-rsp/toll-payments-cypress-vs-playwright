const { test, expect, data } = require('../fixtures');

test.describe('Payment cards', () => {
  test.beforeEach(async ({ cardsPage }) => {
    await cardsPage.goto();
  });

  test('TC-02 card is tokenized before it is saved (no card number in the save request)', async ({ cardsPage, page }) => {
    const { visa } = data.cards;
    const tokenizeReq = page.waitForRequest('**/api/cards/tokenize');
    const saveReq = page.waitForRequest((r) => r.url().endsWith('/api/cards') && r.method() === 'POST');

    await cardsPage.addCard(visa);

    const tokenize = await tokenizeReq;
    expect(tokenize.postDataJSON().number).toBe(visa.number);
    const tokenizeBody = await (await tokenize.response()).json();
    expect(Object.keys(tokenizeBody).sort()).toEqual(['brand', 'last4', 'token']);
    expect(tokenizeBody.token).toMatch(/^tok_[a-f0-9]{24}$/);

    const save = await saveReq;
    expect(Object.keys(save.postDataJSON())).toEqual(['token']);
    expect(save.postData()).not.toContain(visa.number.replace(/\s/g, ''));

    await expect(cardsPage.alert).toHaveText(`VISA card ending ${visa.last4} saved`);
    await expect(cardsPage.savedCards).toHaveCount(1);
    await expect(cardsPage.savedCards.first()).toContainText(`VISA ****${visa.last4}`);
    await expect(cardsPage.number).toHaveValue('');
  });

  for (const { case: name, card, field, error } of data.invalidCards) {
    test(`TC-03 validation: ${name}`, async ({ cardsPage }) => {
      await cardsPage.addCard(card);
      await expect(cardsPage.fieldError(field)).toHaveText(error);
      await expect(cardsPage.noCards).toBeVisible();
    });
  }

  test('TC-03b detects Mastercard and Amex brands', async ({ cardsPage }) => {
    await cardsPage.addCard(data.cards.mastercard);
    await expect(cardsPage.alert).toContainText('MASTERCARD');
    await cardsPage.addCard(data.cards.amex);
    await expect(cardsPage.alert).toContainText('AMEX');
    await expect(cardsPage.savedCards).toHaveCount(2);
  });
});
