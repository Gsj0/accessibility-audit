# Accessibility audit: Swag Labs

**Target:** [Swag Labs](https://www.saucedemo.com), the demo storefront Sauce Labs publishes for testing practice. Sauce Labs' terms: https://saucelabs.com/doc/terms-of-service

**Date:** 17 December 2026. **Standard:** WCAG 2.2 level AA. **Tools:** axe-core through `@axe-core/playwright`, Playwright 1.66, Chrome, plus manual keyboard and structure checks.

## Scope

Five pages of the standard user journey: login, inventory, cart, checkout information, checkout overview. One browser, desktop viewport, plus a 320 px reflow check. No screen reader was used, which is the main limit of this audit and is stated again at the end.

## What was run

- `tests/axe.spec.js`: axe-core on each of the five pages with the WCAG 2.0, 2.1, 2.2 A/AA and best-practice rule sets. Results in `results/axe-summary.json` and `results/axe-summary.csv`.
- `tests/keyboard.spec.js`: nine checks axe cannot make: tab order, focus visibility, error announcement, keyboard operability of the cart, a keyboard-only checkout, reflow at 320 px, heading structure, skip link, and whether the cart count is announced.

Both suites are written so that the site's real gaps are marked `test.fail()`. The run is green while a finding is open and turns red the day the site fixes it.

## Automated results

Six violations over five pages, six affected nodes.

| Page | Rule | Impact | Nodes |
| --- | --- | --- | --- |
| login | `page-has-heading-one` | moderate | 1 |
| login | `region` | moderate | 1 |
| inventory | `page-has-heading-one` | moderate | 1 |
| cart | `page-has-heading-one` | moderate | 1 |
| checkout-step-one | `page-has-heading-one` | moderate | 1 |
| checkout-step-two | `page-has-heading-one` | moderate | 1 |

That is a short list, and it is worth saying plainly: axe found very little. The site has real labels, a passing contrast result, and sane form markup. The interesting findings came from the manual checks.

## Manual findings

| ID | Finding | WCAG | Severity | Evidence |
| --- | --- | --- | --- | --- |
| A11Y-01 | The cart control is an `<a>` with no `href`, so it is not in the tab order and cannot be activated with Enter or Space. A keyboard user cannot reach the cart, which blocks checkout entirely. | 2.1.1 Keyboard (A) | High | Tab chain from the sort dropdown goes product link, add button, product link, add button and never reaches the cart. Enter and Space on the focused control change nothing. |
| A11Y-02 | The login inputs have no visible focus indicator. Focused and unfocused screenshots are byte-identical. | 2.4.7 Focus Visible (AA) | High | `getComputedStyle` is unchanged on focus: `outline-style: none`, same border colour. Screenshot comparison returns the same image. |
| A11Y-03 | No page has a level-one heading. | 1.3.1 Info and Relationships (A), 2.4.6 Headings and Labels (AA) | Medium | `document.querySelectorAll('h1').length` is 0 on every page; axe reports `page-has-heading-one` five times. |
| A11Y-04 | No skip link, and the login page has no landmarks at all. | 2.4.1 Bypass Blocks (A) | Medium | Zero `<a>` elements on login; zero `main`, `nav`, `header` or `footer` elements. axe reports `region` once. |
| A11Y-05 | The cart count badge is not a live region, so adding an item is silent to a screen reader. The cart link does carry an `aria-label` that updates, which is the only reason a user hears anything on returning to it. | 4.1.3 Status Messages (AA) | Medium | Badge element has no `role` and no `aria-live`; the link's label changes to "Cart, 1 items". |

## What passed

- Tab order on the login form: username, password, submit, in that order.
- A failed login is announced: the error is an `h3` with `role="alert"`.
- Form fields have accessible names (axe `label` rules pass on every page).
- Colour contrast passes on all five pages at the tested viewport.
- Reflow at 320 px: no horizontal scrolling on login or inventory (`scrollWidth` equals `innerWidth`).
- The rest of the checkout flow is keyboard operable once you are past the cart: fields accept typing, Continue and Finish activate with Enter.

## What this audit does not cover

- **No screen reader.** NVDA, JAWS and VoiceOver were not run. A live-region finding like A11Y-05 is exactly the kind that a real screen reader session confirms or corrects.
- **One browser, one viewport class.** No Safari, no Firefox, no mobile browser.
- **Automated rules only where axe has rules.** axe covers roughly a third of WCAG success criteria; the manual list above is where the rest of the value sits.
- **No cognitive or content review.** Plain language, error recovery and consistent help were not assessed.

## Reproducing it

```bash
npm ci
npx playwright install chromium
npx playwright test
```

The run writes `results/axe-summary.json` and `results/axe-summary.csv`, and prints a per-page violation list.
