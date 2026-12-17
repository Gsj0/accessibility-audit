# Accessibility audit with Playwright and axe: Swag Labs

An accessibility audit of [Swag Labs](https://www.saucedemo.com), the demo storefront Sauce Labs publishes for testing practice, run the way a tester would do it on a real product: an automated scan for the rules a machine can check, and manual keyboard and structure checks for the ones it cannot.

**Environment:** Swag Labs is Sauce Labs' own practice site. Sauce Labs' terms: https://saucelabs.com/doc/terms-of-service

**Last run: 14 checks, 9 passing, 5 expected failures, 36.7s** on 17 December 2026, Playwright 1.66 and axe-core through `@axe-core/playwright`, Chrome.

## What it found

Six automated violations, and five manual findings. The short version:

| ID | Finding | WCAG | Severity |
| --- | --- | --- | --- |
| A11Y-01 | The cart control is an `<a>` with no `href`: not in the tab order, not activatable with Enter or Space. A keyboard user cannot reach the cart at all. | 2.1.1 (A) | High |
| A11Y-02 | The login inputs show no visible focus indicator; focused and unfocused screenshots are identical. | 2.4.7 (AA) | High |
| A11Y-03 | No page has an `h1`. | 1.3.1 (A), 2.4.6 (AA) | Medium |
| A11Y-04 | No skip link, and the login page has no landmarks. | 2.4.1 (A) | Medium |
| A11Y-05 | The cart count badge is not a live region, so adding an item is silent to a screen reader. | 4.1.3 (AA) | Medium |

The full write-up, with evidence for each finding and the list of what passed, is in [`audit/report.md`](audit/report.md). The criteria-by-criteria checklist is in [`audit/wcag-checklist.md`](audit/wcag-checklist.md).

## What is in the repository

| File | What it holds |
| --- | --- |
| `tests/axe.spec.js` | axe-core scan of five pages with the WCAG 2.0/2.1/2.2 A/AA and best-practice rules. Writes `results/axe-summary.json` and `.csv` |
| `tests/keyboard.spec.js` | Nine manual checks: tab order, focus visibility, alert role, cart keyboard access, keyboard-only checkout, reflow at 320 px, headings, skip link, live region |
| `audit/report.md` | The audit: scope, method, automated results, findings with evidence, what passed, limits |
| `audit/wcag-checklist.md` | The checklist a tester works through, with a status for every row and "not tested" where the audit did not cover it |
| `results/axe-summary.json` | The real output of the last scan |
| `.github/workflows/accessibility.yml` | Runs both suites on every push and uploads the axe results |

## How to run it

```bash
npm ci
npx playwright install chromium
npx playwright test
```

The axe scan prints a per-page violation list and writes the JSON and CSV summaries. The keyboard suite runs against the same five pages.

## Design notes

- **The audit does not fail the build on a violation.** A red build would only say "the site is imperfect". The scan records every violation with its page, rule, impact and affected nodes, and the report is built from that. The manual findings are different: they are marked `test.fail()`, so the suite stays green while a gap is open and turns red the day it is fixed.
- **Focus visibility is checked by pixels, not by reading CSS.** Two screenshots, one before focus and one after, must differ. That is a crude check and it is the right kind of crude: if nothing on screen changes, a keyboard user has nothing to see.
- **The keyboard checks activate controls with Enter and type into fields with the keyboard.** Where a control cannot be activated at all, the test records that as the finding rather than working around it.
- **"Not tested" is a result.** The checklist has more "not tested" rows than pass rows, because the audit is one browser and no screen reader. Writing "pass" for something nobody ran is how an accessibility report becomes fiction.

## Limits

- No screen reader was used. NVDA, JAWS and VoiceOver would confirm or correct the live-region finding and catch things no DOM check can.
- One browser, desktop viewport, plus a 320 px reflow check. No Safari, Firefox or mobile browser.
- axe covers a minority of WCAG criteria. The manual list is where the rest of the value sits, and it is deliberately short enough to be finished.
- No cognitive, content or consistent-help review.

## Links

- X post: https://x.com/usifZcs/status/2133492241779814466
- Write-up: https://dev.to/usifz/the-cart-nobody-could-reach-an-accessibility-audit-of-a-demo-storefront-pn
- Repository: https://github.com/Gsj0/accessibility-audit
- Tags: #QA #Accessibility #A11y #Testing
