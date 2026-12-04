import { test, expect } from '@playwright/test';

const url = '/iframe.html?id=tv-components-on-screen-keyboard--multiple-fields&viewMode=story';
const key = (page, name) => page.getByRole('group', { name: 'On-screen keyboard', exact: true }).getByRole('button', { name, exact: true });
const activate = async (page, name) => { await key(page, name).focus(); await page.keyboard.press('Enter'); };

test('Submit advances fields without hiding OSK, then closes and focuses the next control', async ({ page }) => {
  await page.goto(url);
  const email = page.getByRole('textbox', { name: 'Email' });
  const password = page.getByLabel('Password', { exact: true });
  const panel = page.locator('.mds-tv-keyboard-panel__surface');
  await email.focus();
  await expect(page.locator('.mds-tv-input-field__caret')).toHaveCount(0);
  await email.press('Enter');
  await expect(key(page, 'q')).toBeFocused();
  await activate(page, '@gmail.com');
  for (const letter of ['m', 'a', 'x']) await activate(page, letter);
  await expect(email).toHaveValue('max@gmail.com');
  await expect(panel).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
  await panel.evaluate(element => {
    window.__panelStates = [];
    window.__panelObserver = new MutationObserver(records => {
      for (const record of records) window.__panelStates.push(record.oldValue);
      window.__panelStates.push(element.dataset.open);
    });
    window.__panelObserver.observe(element, { attributes: true, attributeFilter: ['data-open'], attributeOldValue: true });
  });
  await activate(page, 'Submit');
  await expect(key(page, 'q')).toBeFocused();
  await expect(panel).toHaveAttribute('data-open', 'true');
  expect(await page.evaluate(() => window.__panelStates)).not.toContain('false');
  await expect(page.locator('#account-email').locator('..')).toHaveAttribute('data-editing', 'false');
  await expect(password.locator('..')).toHaveAttribute('data-editing', 'true');
  await expect(page.locator('.mds-tv-input-field__caret')).toHaveCount(1);
  await expect(key(page, '@gmail.com')).toHaveCount(0);
  for (const letter of ['q', 'w', 'e']) await activate(page, letter);
  await expect(password).toHaveValue('qwe');
  await expect(password.locator('..').locator('.mds-tv-input-field__mirror')).toHaveText('•••');
  await expect(email).toHaveValue('max@gmail.com');
  // The original arrow asset is unchanged on the final field.
  await expect(key(page, 'Submit').locator('.mds-tv-osk__icon')).toHaveCSS('width', '36px');
  await activate(page, 'Submit');
  await expect(page.getByRole('button', { name: 'Continue', exact: true })).toBeFocused();
  await expect(panel).toHaveAttribute('data-open', 'false');
  await expect(panel).toHaveCSS('visibility', 'hidden');
  await expect(page.locator('.mds-tv-input-field__caret')).toHaveCount(0);
  await expect(email).toHaveValue('max@gmail.com');
  await expect(password).toHaveValue('qwe');
  await expect(page.getByRole('status')).toHaveText('All fields completed');
  await page.locator('.keyboard-story').screenshot({ path: 'test-results/tv-keyboard-form-completed.png' });
});

test('Back dismisses only the active session and reopening preserves each field value and caret', async ({ page }) => {
  await page.goto(url);
  const email = page.getByRole('textbox', { name: 'Email' });
  const password = page.getByLabel('Password', { exact: true });
  await email.focus();
  await email.press('Enter');
  await activate(page, 'q');
  await activate(page, 'Submit');
  await expect(key(page, 'q')).toBeFocused();
  await activate(page, 'w');
  await page.keyboard.press('b');
  await expect(password).toBeFocused();
  await expect(page.locator('.mds-tv-input-field__caret')).toHaveCount(0);
  await expect(password).toHaveValue('w');
  await password.press('Enter');
  await expect(key(page, 'q')).toBeFocused();
  await activate(page, 'e');
  await expect(password).toHaveValue('we');
  await page.keyboard.press('Escape');
  await email.focus();
  await email.press('Enter');
  await expect(key(page, 'q')).toBeFocused();
  await activate(page, 'r');
  await expect(email).toHaveValue('qr');
  await expect(password).toHaveValue('we');
});
