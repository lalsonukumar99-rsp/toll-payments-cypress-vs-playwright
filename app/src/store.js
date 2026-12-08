/** In-memory data store, reset before every test via POST /api/test/reset */
const daysFromNow = (n) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

let state;

function reset() {
  state = {
    users: [{ id: 1, email: 'driver@toll.demo', password: 'Toll@123', name: 'Demo Driver', plates: ['7ABC123', '8XYZ789'] }],
    sessions: new Map(),
    tokens: new Map(), // token -> { brand, last4, exp, userId }
    cards: [],
    tolls: [
      { id: 'T1001', plate: '7ABC123', plaza: 'Golden Gate Bridge', date: daysFromNow(-6), amount: 8.75, status: 'UNPAID' },
      { id: 'T1002', plate: '7ABC123', plaza: 'Bay Bridge', date: daysFromNow(-5), amount: 7.0, status: 'UNPAID' },
      { id: 'T1003', plate: '8XYZ789', plaza: 'SR-73 Catalina View', date: daysFromNow(-4), amount: 4.65, status: 'UNPAID' },
      { id: 'T1004', plate: '8XYZ789', plaza: 'I-405 Express Lanes', date: daysFromNow(-2), amount: 12.4, status: 'UNPAID' },
      { id: 'T1005', plate: '7ABC123', plaza: 'Carquinez Bridge', date: daysFromNow(-1), amount: 7.0, status: 'UNPAID' },
      { id: 'T0999', plate: '7ABC123', plaza: 'Bay Bridge', date: daysFromNow(-20), amount: 7.0, status: 'PAID' },
    ],
    violations: [
      { number: 'V-2026-0001', plate: '7ABC123', plaza: 'Golden Gate Bridge', toll: 8.75, adminFee: 5.0, dueDate: daysFromNow(14), status: 'OPEN' },
      { number: 'V-2026-0002', plate: '8XYZ789', plaza: 'SR-91 Express', toll: 6.1, adminFee: 5.0, dueDate: daysFromNow(-3), status: 'OPEN' },
      { number: 'V-2026-0003', plate: '7ABC123', plaza: 'Bay Bridge', toll: 7.0, adminFee: 5.0, dueDate: daysFromNow(5), status: 'PAID' },
    ],
    receipts: [],
    seq: 1000,
  };
}

reset();

module.exports = { get state() { return state; }, reset, LATE_FEE: 25 };
