/** Card helpers used by the tokenization service */
function luhnValid(pan) {
  if (!/^\d{13,19}$/.test(pan)) return false;
  let sum = 0;
  let double = false;
  for (let i = pan.length - 1; i >= 0; i -= 1) {
    let d = Number(pan[i]);
    if (double) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
    double = !double;
  }
  return sum % 10 === 0;
}

function cardBrand(pan) {
  if (/^4/.test(pan)) return 'VISA';
  if (/^5[1-5]/.test(pan)) return 'MASTERCARD';
  if (/^3[47]/.test(pan)) return 'AMEX';
  return 'UNKNOWN';
}

/** "MM/YY" must be a real month and not in the past */
function expiryValid(exp, now = new Date()) {
  const m = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(exp || '');
  if (!m) return false;
  const month = Number(m[1]);
  const year = 2000 + Number(m[2]);
  const nowYear = now.getUTCFullYear();
  const nowMonth = now.getUTCMonth() + 1;
  return year > nowYear || (year === nowYear && month >= nowMonth);
}

const cvvValid = (cvv, brand) => (brand === 'AMEX' ? /^\d{4}$/ : /^\d{3}$/).test(cvv || '');

/** Test card that always declines (same convention as Stripe test cards) */
const DECLINE_CARD_LAST4 = '0002';

module.exports = { luhnValid, cardBrand, expiryValid, cvvValid, DECLINE_CARD_LAST4 };
