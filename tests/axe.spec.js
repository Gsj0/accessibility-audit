// Automated accessibility scan of the Swag Labs demo storefront.
//
// This is an audit, not a gate: the test does not fail when it finds a
// violation. It records every violation axe-core reports, with the page, the
// rule, the impact and the affected nodes, and writes a summary the report is
// built from. A failing build would only tell you the site is imperfect, which
// is already known; the value is the list.
const fs = require('fs');
const path = require('path');
const { test } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

const OUT_DIR = path.join(__dirname, '..', 'results');
const PASSWORD = 'secret_sauce';

const PAGES = [
  { name: 'login', path: '/' },
  { name: 'inventory', path: '/inventory.html', signedIn: true },
  { name: 'cart', path: '/cart.html', signedIn: true, withItem: true },
  { name: 'checkout-step-one', path: '/checkout-step-one.html', signedIn: true, withItem: true },
  { name: 'checkout-step-two', path: '/checkout-step-two.html', signedIn: true, withItem: true, fillCheckout: true },
];

const collected = [];

async function signIn(page) {
  await page.goto('/');
  await page.locator('[data-test="username"]').fill('standard_user');
  await page.locator('[data-test="password"]').fill(PASSWORD);
  await page.locator('[data-test="login-button"]').click();
  await page.waitForURL('**/inventory.html');
}

async function prepare(page, spec) {
  if (spec.signedIn) {
    await signIn(page);
  }
  if (spec.withItem) {
    await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  }
  if (spec.fillCheckout) {
    await page.goto('/checkout-step-one.html');
    await page.locator('[data-test="firstName"]').fill('Usif');
    await page.locator('[data-test="lastName"]').fill('Zac');
    await page.locator('[data-test="postalCode"]').fill('12511');
    await page.locator('[data-test="continue"]').click();
    await page.waitForURL('**/checkout-step-two.html');
    return;
  }
  await page.goto(spec.path);
}

for (const spec of PAGES) {
  test(`axe scan: ${spec.name}`, async ({ page }) => {
    await prepare(page, spec);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();

    collected.push({
      page: spec.name,
      url: page.url(),
      violations: results.violations.map((violation) => ({
        id: violation.id,
        impact: violation.impact,
        help: violation.help,
        wcag: violation.tags.filter((tag) => tag.startsWith('wcag')),
        nodes: violation.nodes.map((node) => ({
          target: node.target.join(' '),
          html: node.html.slice(0, 200),
          failureSummary: (node.failureSummary || '').replace(/\n/g, ' ').slice(0, 300),
        })),
      })),
      passes: results.passes.length,
      incomplete: results.incomplete.length,
    });
  });
}

test.afterAll(async () => {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const summary = {
    target: 'https://www.saucedemo.com',
    scannedAt: new Date().toISOString(),
    axeTags: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
    pages: collected,
    totals: {
      pages: collected.length,
      violations: collected.reduce((sum, page) => sum + page.violations.length, 0),
      nodes: collected.reduce(
        (sum, page) => sum + page.violations.reduce((n, violation) => n + violation.nodes.length, 0),
        0
      ),
      passes: collected.reduce((sum, page) => sum + page.passes, 0),
    },
  };
  fs.writeFileSync(path.join(OUT_DIR, 'axe-summary.json'), JSON.stringify(summary, null, 2));

  const lines = ['page,rule,impact,nodes,help'];
  for (const page of collected) {
    for (const violation of page.violations) {
      lines.push(`${page.page},${violation.id},${violation.impact},${violation.nodes.length},"${violation.help}"`);
    }
  }
  fs.writeFileSync(path.join(OUT_DIR, 'axe-summary.csv'), lines.join('\n'));

  console.log(`\naxe: ${summary.totals.violations} violations over ${summary.totals.pages} pages, ${summary.totals.nodes} nodes`);
  for (const page of collected) {
    for (const violation of page.violations) {
      console.log(`  ${page.page}: ${violation.id} (${violation.impact}) x${violation.nodes.length}`);
    }
  }
});
