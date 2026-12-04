import { test, expect } from '@playwright/test';

test('TV Input Field uses the Figma label, outline, and background focus states', async ({ page }) => {
  await page.goto('/iframe.html?id=tv-components-input-field--default&viewMode=story');
  const input = page.getByRole('textbox', { name: 'Email', exact: true });
  const surface = page.locator('.mds-tv-input-field__surface');
  const label = page.locator('.mds-tv-input-field__label');
  await expect(surface).toHaveCSS('height', '100px');
  await expect(surface).toHaveCSS('border-width', '0px');
  await expect(surface).toHaveCSS('background-color', 'rgba(255, 255, 255, 0.12)');
  await expect(label).toHaveCSS('transform', 'matrix(1.5, 0, 0, 1.5, 14.5, 18)');
  await input.focus();
  await expect(surface).toHaveCSS('border-width', '4px');
  await expect(surface).toHaveCSS('background-color', 'rgba(255, 255, 255, 0)');
  await expect(label).toHaveCSS('transform', 'none');
  await input.evaluate(element => element.blur());
  await expect(surface).toHaveCSS('border-width', '0px');
  await expect(label).toHaveCSS('transform', 'matrix(1.5, 0, 0, 1.5, 14.5, 18)');
  await input.fill('alex@example.com');
  await input.evaluate(element => element.blur());
  await expect(label).toHaveCSS('transform', 'none');
  await expect(input).toHaveValue('alex@example.com');
});

test('TV Checkbox preserves its 36 px asset and supports Enter and Space', async ({ page }) => {
  await page.goto('/iframe.html?id=tv-components-checkbox--checked&viewMode=story');
  const checkbox = page.getByRole('checkbox', { name: 'Remember my User ID on this device' });
  await expect(checkbox).toBeChecked();
  expect(await page.locator('.mds-tv-checkbox img').evaluate(img => img.complete && img.naturalWidth === 36 && img.getBoundingClientRect().width === 36)).toBe(true);
  await checkbox.focus();
  await page.keyboard.press('Enter');
  await expect(checkbox).not.toBeChecked();
  await page.keyboard.press('Space');
  await expect(checkbox).toBeChecked();
});
