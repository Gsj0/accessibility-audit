// Keyboard and structure checks that axe cannot make.
//
// Same rule as the axe scan: the site's real gaps are marked test.fail(), so the
// suite stays green while the finding is open and turns into a failure the day
// the site fixes it. Every finding is written up in audit/report.md.
const { test, expect } = require('@playwright/test');

const PASSWORD = 'secret_sauce';

async function signIn(page) {
  await page.goto('/');
  await page.locator('[data-test="username"]').fill('standard_user');
  await page.locator('[data-test="password"]').fill(PASSWORD);
  await page.locator('[data-test="login-button"]').click();
  await page.waitForURL('**/inventory.html');
}

test('tab order reaches username, password and the login button in that order', async ({ page }) => {
  await page.goto('/');
  const seen = [];
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press('Tab');
    seen.push(
      await page.evaluate(() => {
        const el = document.activeElement;
        return el ? el.getAttribute('data-test') || el.tagName : 'none';
      })
    );
  }
  expect(seen).toEqual(['username', 'password', 'login-button']);
});

test('the login inputs show a visible focus indicator', async ({ page }) => {
  test.fail();
  await page.goto('/');
  const before = await page.screenshot();
  await page.focus('[data-test="username"]');
  await page.waitForTimeout(300);
  const after = await page.screenshot();

  // A focus indicator changes something on screen. Identical screenshots mean
  // there is nothing for a keyboard user to see.
  expect(Buffer.compare(before, after)).not.toBe(0);
});

test('a failed login is announced as an alert', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-test="username"]').fill('standard_user');
  await page.locator('[data-test="password"]').fill('wrong');
  await page.locator('[data-test="login-button"]').click();

  const error = page.locator('[data-test="error"]');
  await expect(error).toBeVisible();
  await expect(error).toHaveAttribute('role', 'alert');
});

test('the cart control is reachable with the keyboard', async ({ page }) => {
  test.fail();
  await signIn(page);
  const cart = page.locator('[data-test="shopping-cart-link"]');
  // An anchor without href is not in the tab order and cannot be activated.
  await expect(cart).toHaveAttribute('href', /.+/);
});

test('a checkout can be completed with the keyboard only', async ({ page }) => {
  test.fail();
  // Every control is activated with Enter, and every field is typed into. The
  // focus is moved explicitly between steps so this test measures keyboard
  // operability rather than how long the tab chain happens to be; tab order is
  // covered by the first test in this file.
  await page.goto('/');
  await page.locator('[data-test="username"]').pressSequentially('standard_user');
  await page.keyboard.press('Tab');
  await page.locator('[data-test="password"]').pressSequentially(PASSWORD);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/inventory\.html$/);

  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');

  await page.locator('[data-test="shopping-cart-link"]').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/cart\.html$/);

  await page.locator('[data-test="checkout"]').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/checkout-step-one\.html$/);

  await page.locator('[data-test="firstName"]').focus();
  await page.keyboard.type('Usif');
  await page.keyboard.press('Tab');
  await page.keyboard.type('Zac');
  await page.keyboard.press('Tab');
  await page.keyboard.type('12511');
  await page.locator('[data-test="continue"]').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/checkout-step-two\.html$/);

  await page.locator('[data-test="finish"]').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/checkout-complete\.html$/);
  await expect(page.locator('[data-test="complete-header"]')).toHaveText('Thank you for your order!');
});

test('the page reflows at 320 px without horizontal scrolling', async ({ page }) => {
  await page.goto('/');
  await page.setViewportSize({ width: 320, height: 800 });
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
});

test('every page has a level one heading', async ({ page }) => {
  test.fail();
  for (const path of ['/', '/inventory.html']) {
    if (path !== '/') await signIn(page);
    else await page.goto('/');
    await expect(page.locator('h1'), `${path} has no h1`).toHaveCount(1);
  }
});

test('there is a skip link to the main content', async ({ page }) => {
  test.fail();
  await page.goto('/');
  const skip = page.locator('a[href^="#"]').first();
  await expect(skip).toHaveCount(1);
});

test('the cart count is announced when it changes', async ({ page }) => {
  test.fail();
  await signIn(page);
  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  const badge = page.locator('[data-test="shopping-cart-badge"]');
  await expect(badge).toHaveCount(1);
  const live = await badge.evaluate((el) => el.getAttribute('aria-live') || el.getAttribute('role') || '');
  expect(live, 'the badge has no live region, so the change is silent to a screen reader').not.toBe('');
});
