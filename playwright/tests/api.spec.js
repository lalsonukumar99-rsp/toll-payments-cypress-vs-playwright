const { test, expect, data } = require('../fixtures');

test.describe('API', () => {
  test('TC-11 card APIs never expose or accept raw card numbers', async ({ api }) => {
    const { visa } = data.cards;
    const tok = await api.call('POST', '/api/cards/tokenize', visa);
    expect(tok.status()).toBe(201);
    expect(Object.keys(await tok.json()).sort()).toEqual(['brand', 'last4', 'token']);

    const raw = await api.call('POST', '/api/cards', { number: visa.number, cvv: visa.cvv });
    expect(raw.status()).toBe(400);
    expect((await raw.json()).error).toBe('PAN_NOT_ALLOWED');

    await api.addCard(data.cards.mastercard);
    const cards = await (await api.call('GET', '/api/cards')).json();
    expect(JSON.stringify(cards)).not.toContain('5555555555554444');
    expect(cards[0]).toMatchObject({ brand: 'MASTERCARD', last4: '4444' });
  });

  test('TC-12 a toll cannot be paid twice', async ({ api }) => {
    const cardToken = await api.addCard(data.cards.visa);
    expect((await api.call('POST', '/api/tolls/pay', { tollIds: ['T1001'], cardToken })).status()).toBe(201);
    const again = await api.call('POST', '/api/tolls/pay', { tollIds: ['T1001'], cardToken });
    expect(again.status()).toBe(409);
    expect((await again.json()).error).toBe('ALREADY_PAID');
  });
});
