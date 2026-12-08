const path = require('node:path');
const crypto = require('node:crypto');
const express = require('express');
const store = require('./store');
const pay = require('./payments');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

const round2 = (n) => Math.round(n * 100) / 100;
const today = () => new Date().toISOString().slice(0, 10);

function auth(req, res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const userId = store.state.sessions.get(token);
  if (!userId) return res.status(401).json({ error: 'UNAUTHORIZED' });
  req.user = store.state.users.find((u) => u.id === userId);
  return next();
}

function violationView(v) {
  const lateFee = v.status === 'OPEN' && v.dueDate < today() ? store.LATE_FEE : 0;
  return { ...v, lateFee, total: round2(v.toll + v.adminFee + lateFee), overdue: lateFee > 0 };
}

/** Simulated payment gateway: declines the test card ending 0002 */
function charge(cardToken, amount, userId) {
  const card = store.state.tokens.get(cardToken);
  if (!card || card.userId !== userId) return { ok: false, status: 400, error: 'INVALID_CARD_TOKEN', message: 'Card not found' };
  if (card.last4 === pay.DECLINE_CARD_LAST4) return { ok: false, status: 402, error: 'CARD_DECLINED', message: 'Your card was declined' };
  store.state.seq += 1;
  return { ok: true, receiptNo: `RCPT-${store.state.seq}`, amount: round2(amount), card: `${card.brand} ****${card.last4}` };
}

// ---------- auth ----------
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  const user = store.state.users.find((u) => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ error: 'INVALID_CREDENTIALS', message: 'Invalid email or password' });
  const token = crypto.randomBytes(16).toString('hex');
  store.state.sessions.set(token, user.id);
  return res.json({ token, user: { name: user.name, email: user.email, plates: user.plates } });
});

// ---------- card vault ----------
/** Tokenization: the only endpoint that ever receives the full card number. Nothing sensitive is stored. */
app.post('/api/cards/tokenize', auth, (req, res) => {
  const { number = '', expiry, cvv, nameOnCard } = req.body || {};
  const pan = String(number).replace(/\s+/g, '');
  const brand = pay.cardBrand(pan);
  const errors = {};
  if (!pay.luhnValid(pan) || brand === 'UNKNOWN') errors.number = 'Enter a valid card number';
  if (!pay.expiryValid(expiry)) errors.expiry = 'Card is expired or date is invalid';
  if (!pay.cvvValid(cvv, brand)) errors.cvv = brand === 'AMEX' ? 'CVV must be 4 digits' : 'CVV must be 3 digits';
  if (!nameOnCard || String(nameOnCard).trim().length < 2) errors.nameOnCard = 'Enter the name on the card';
  if (Object.keys(errors).length) return res.status(422).json({ error: 'VALIDATION', fields: errors });
  const token = `tok_${crypto.randomBytes(12).toString('hex')}`;
  store.state.tokens.set(token, { brand, last4: pan.slice(-4), expiry, userId: req.user.id });
  return res.status(201).json({ token, brand, last4: pan.slice(-4) });
});

app.post('/api/cards', auth, (req, res) => {
  const { token, nickname } = req.body || {};
  if (req.body && (req.body.number || req.body.cvv)) return res.status(400).json({ error: 'PAN_NOT_ALLOWED', message: 'Send a token, never raw card data' });
  const vaulted = store.state.tokens.get(token);
  if (!vaulted || vaulted.userId !== req.user.id) return res.status(400).json({ error: 'INVALID_CARD_TOKEN', message: 'Card not found' });
  if (store.state.cards.some((c) => c.token === token)) return res.status(409).json({ error: 'DUPLICATE_CARD' });
  const card = { id: store.state.cards.length + 1, token, nickname: nickname || vaulted.brand, brand: vaulted.brand, last4: vaulted.last4, expiry: vaulted.expiry, userId: req.user.id };
  store.state.cards.push(card);
  const { userId, ...view } = card; // eslint-disable-line no-unused-vars
  return res.status(201).json(view);
});

app.get('/api/cards', auth, (req, res) => {
  res.json(store.state.cards.filter((c) => c.userId === req.user.id).map(({ userId, ...c }) => c)); // eslint-disable-line no-unused-vars
});

// ---------- tolls ----------
app.get('/api/tolls', auth, (req, res) => {
  const { status } = req.query;
  const rows = store.state.tolls
    .filter((t) => req.user.plates.includes(t.plate))
    .filter((t) => !status || t.status === String(status).toUpperCase())
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  res.json(rows);
});

app.post('/api/tolls/pay', auth, (req, res) => {
  const { tollIds = [], cardToken } = req.body || {};
  if (!Array.isArray(tollIds) || tollIds.length === 0) return res.status(422).json({ error: 'VALIDATION', message: 'Select at least one toll' });
  const tolls = tollIds.map((id) => store.state.tolls.find((t) => t.id === id && req.user.plates.includes(t.plate)));
  if (tolls.some((t) => !t)) return res.status(404).json({ error: 'TOLL_NOT_FOUND' });
  if (tolls.some((t) => t.status !== 'UNPAID')) return res.status(409).json({ error: 'ALREADY_PAID', message: 'One or more tolls are already paid' });
  const total = round2(tolls.reduce((s, t) => s + t.amount, 0));
  const result = charge(cardToken, total, req.user.id);
  if (!result.ok) return res.status(result.status).json({ error: result.error, message: result.message });
  tolls.forEach((t) => { t.status = 'PAID'; t.receiptNo = result.receiptNo; });
  const receipt = { receiptNo: result.receiptNo, type: 'TOLL', items: tollIds, total, card: result.card, paidAt: new Date().toISOString() };
  store.state.receipts.push(receipt);
  return res.status(201).json(receipt);
});

// ---------- violations ----------
app.post('/api/violations/lookup', (req, res) => {
  const { violationNumber, plate } = req.body || {};
  const v = store.state.violations.find((x) => x.number === String(violationNumber || '').trim().toUpperCase()
    && x.plate === String(plate || '').replace(/\s+/g, '').toUpperCase());
  if (!v) return res.status(404).json({ error: 'NOT_FOUND', message: 'No violation found for that number and plate' });
  return res.json(violationView(v));
});

app.post('/api/violations/:number/pay', auth, (req, res) => {
  const v = store.state.violations.find((x) => x.number === req.params.number);
  if (!v) return res.status(404).json({ error: 'NOT_FOUND' });
  if (v.status === 'PAID') return res.status(409).json({ error: 'ALREADY_PAID', message: 'This violation has already been paid' });
  const view = violationView(v);
  const result = charge(req.body && req.body.cardToken, view.total, req.user.id);
  if (!result.ok) return res.status(result.status).json({ error: result.error, message: result.message });
  v.status = 'PAID';
  const receipt = { receiptNo: result.receiptNo, type: 'VIOLATION', items: [v.number], total: view.total, card: result.card, paidAt: new Date().toISOString() };
  store.state.receipts.push(receipt);
  return res.status(201).json(receipt);
});

app.get('/api/receipts', auth, (req, res) => res.json(store.state.receipts));

if (process.env.NODE_ENV !== 'production') {
  app.post('/api/test/reset', (req, res) => { store.reset(); res.json({ reset: true }); });
}
app.get('/api/health', (req, res) => res.json({ status: 'UP' }));

const PORT = process.env.PORT || 4000;
if (require.main === module) app.listen(PORT, () => console.log(`TollPay demo on http://localhost:${PORT}`));
module.exports = app;
