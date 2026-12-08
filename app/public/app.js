/* Shared helpers for the TollPay demo UI */
const Api = {
  token: () => localStorage.getItem('token'),
  async call(method, url, body) {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${Api.token()}` },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 401 && !url.includes('/auth/login')) { location.href = '/index.html'; return null; }
    return { status: res.status, ok: res.ok, data: await res.json() };
  },
};
const $ = (s) => document.querySelector(s);
const usd = (n) => `$${Number(n).toFixed(2)}`;
function requireLogin() { if (!Api.token()) location.href = '/index.html'; }
function showAlert(type, msg) { const el = $('[data-testid=alert]'); el.className = `alert ${type}`; el.textContent = msg; }
function clearErrors() {
  document.querySelectorAll('.field-error').forEach((e) => { e.textContent = ''; });
  const a = $('[data-testid=alert]'); if (a) a.className = 'alert hidden';
}
function showFieldErrors(fields = {}) {
  Object.entries(fields).forEach(([k, v]) => { const el = $(`[data-testid=error-${k}]`); if (el) el.textContent = v; });
}
async function loadCardOptions(select) {
  const res = await Api.call('GET', '/api/cards');
  select.innerHTML = '<option value="">Select a card</option>' + res.data
    .map((c) => `<option value="${c.token}">${c.brand} ****${c.last4}</option>`).join('');
  return res.data;
}
function renderHeader(active) {
  const link = (href, id, text) => `<a href="${href}" data-testid="nav-${id}" class="${active === id ? 'active' : ''}">${text}</a>`;
  document.body.insertAdjacentHTML('afterbegin', `
    <header><h1>TollPay <small style="opacity:.7">demo</small></h1>
      <nav>${link('/tolls.html', 'tolls', 'My tolls')}${link('/cards.html', 'cards', 'Payment cards')}${link('/violations.html', 'violations', 'Pay a violation')}
        <button class="secondary" style="margin:0;padding:6px 12px" data-testid="logout" onclick="localStorage.clear();location.href='/index.html'">Log out</button>
      </nav></header>`);
}
