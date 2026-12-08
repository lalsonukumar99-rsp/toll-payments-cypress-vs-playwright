# Toll Payments: Cypress vs Playwright (JavaScript)

[![E2E](https://github.com/lalsonukumar99-rsp/toll-payments-cypress-vs-playwright/actions/workflows/e2e.yml/badge.svg)](https://github.com/lalsonukumar99-rsp/toll-payments-cypress-vs-playwright/actions/workflows/e2e.yml)

The **same 18 business scenarios automated twice**, in **Cypress** and in **Playwright**, against a bundled tolling-payments demo app. The two suites share test data and scenario IDs, so each test can be compared line for line across tools.

The app (`app/`) models a toll-road account:
- **Unpaid tolls**: select one or many, see the running total, pay with a saved card, get a receipt
- **Card vault with tokenization**: the card number goes only to `/cards/tokenize`, and the app saves just a token, brand and last 4 digits (Luhn check, brand detection, expiry and CVV rules)
- **Violations**: look up by violation number + plate, $5 admin fee, **$25 late fee when overdue**, pay online
- **Gateway simulation**: test card `4000 0000 0000 0002` is always declined

## Scenarios (both tools)

| ID | Scenario | Cypress | Playwright |
|---|---|---|---|
| TC-01 / 01b | Sign in · wrong password | `auth.cy.js` | `auth.spec.js` |
| TC-02 | **Card is tokenized; the save request carries only a token** (network inspection) | `cards.cy.js` | `cards.spec.js` |
| TC-03 / 03b | Card validation (Luhn, expiry, Amex CVV, name), data-driven · brand detection | `cards.cy.js` | `cards.spec.js` |
| TC-04 | Pay selected tolls → receipt, totals, remaining tolls | `tolls.cy.js` | `tolls.spec.js` |
| TC-05 | Select all → full balance; pay disabled without a card | `tolls.cy.js` | `tolls.spec.js` |
| TC-06 | Declined card → error, toll stays unpaid | `tolls.cy.js` | `tolls.spec.js` |
| TC-07 / 08 | On-time vs **overdue** violation fee calculation | `violations.cy.js` | `violations.spec.js` |
| TC-09 / 10 | Pay a violation → PAID · not found | `violations.cy.js` | `violations.spec.js` |
| TC-11 | API: raw card numbers never returned or accepted | `api.cy.js` | `api.spec.js` |
| TC-12 | API: a toll can't be paid twice (409) | `api.cy.js` | `api.spec.js` |

Gherkin descriptions of every scenario are in [`scenarios/toll-payments.feature`](scenarios/toll-payments.feature).
A side-by-side comparison of the two approaches is in [**COMPARISON.md**](COMPARISON.md).

## Structure

```
├── app/                    # demo TollPay app (Express, in-memory store)
├── shared/test-data.json   # ONE data set used by both tools
├── scenarios/*.feature     # BDD scenarios with TC IDs
├── cypress/
│   ├── e2e/*.cy.js
│   └── support/            # custom commands + page objects
├── playwright/
│   ├── tests/*.spec.js
│   ├── pages/              # page objects
│   └── fixtures.js         # token, api, page-object fixtures
├── cypress.config.js
├── playwright.config.js    # starts the app automatically (webServer)
└── .github/workflows/e2e.yml  # lint → Cypress (Chrome+Firefox) ‖ Playwright (Chromium+Firefox)
```

## Run

```bash
git clone https://github.com/lalsonukumar99-rsp/toll-payments-cypress-vs-playwright.git
cd toll-payments-cypress-vs-playwright
npm install
npx playwright install

npm run test:cypress      # Cypress (starts the app for you)
npm run test:playwright   # Playwright (starts the app for you)
npm test                  # both

npm run start:app         # explore the app: http://localhost:4000  (driver@toll.demo / Toll@123)
```

## Same test, two tools

**Cypress**
```js
cy.intercept('POST', '/api/cards').as('saveCard');
cardsPage.addCard(visa);
cy.wait('@saveCard').then(({ request }) => {
  expect(Object.keys(request.body)).to.deep.eq(['token']);
});
```

**Playwright**
```js
const saveReq = page.waitForRequest((r) => r.url().endsWith('/api/cards') && r.method() === 'POST');
await cardsPage.addCard(visa);
expect(Object.keys((await saveReq).postDataJSON())).toEqual(['token']);
```

## Author

**Sonu Kumar**, Senior QA Automation Engineer / SDET
[LinkedIn](https://linkedin.com/in/sonu-kumar-qa-automation) · [GitHub](https://github.com/lalsonukumar99-rsp)
