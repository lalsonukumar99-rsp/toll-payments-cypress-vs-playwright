# Cypress vs Playwright: notes from automating the same 18 scenarios

| Topic | Cypress | Playwright |
|---|---|---|
| **Auth shortcut** | `cy.request()` login + `onBeforeLoad` to inject the token | `request` fixture + `page.addInitScript()` |
| **Reusable setup** | Custom commands (`cy.loginByApi`, `cy.addCardByApi`) | Fixtures (`token`, `api`, page objects injected) |
| **Waiting on network** | `cy.intercept().as()` + `cy.wait('@alias')` | `page.waitForRequest()` / `waitForResponse()` |
| **Inspecting request bodies** | `interception.request.body` | `request.postDataJSON()` |
| **Assertions** | Chai, retried through the command chain | Web-first `expect(locator)`, auto-retrying |
| **Selectors** | `cy.get('[data-testid=…]')` via `cy.byTestId` | `getByTestId` (configured `testIdAttribute`) and `getByRole` |
| **Async style** | Command queue, no `async/await` | Native `async/await` |
| **Multi-tab / multi-origin** | Limited (`cy.origin` needed) | First-class (contexts, pages) |
| **Browsers** | Chrome, Edge, Firefox, Electron | Chromium, Firefox, **WebKit** |
| **Starting the app** | `start-server-and-test` | Built-in `webServer` config |
| **Debugging** | Time-travel runner, screenshots | Trace viewer, UI mode, video |
| **Reports** | Mochawesome HTML | Built-in HTML report |
| **Parallelism** | Cypress Cloud or CI matrix | Built-in workers and sharding |

**When I would pick which:**
- **Cypress**: front-end-heavy teams that want fast feedback in the interactive runner and component testing.
- **Playwright**: cross-browser coverage including Safari/WebKit, multi-tab or multi-domain flows, and large suites that need built-in parallelism.

Both suites share the same test data (`shared/test-data.json`) and scenario IDs (`scenarios/toll-payments.feature`), so a scenario can be traced across tools.
