import { test, expect } from '@playwright/test';

test('platform catalog preserves shared links and distinguishes implementation coverage', async ({ page, request }) => {
  const response = await request.get('/index.json');
  expect(response.ok()).toBe(true);
  const { entries } = await response.json();
  expect(entries['components-button--default'].title).toBe('Web/Components/Button');
  expect(entries['components-play-pause--default'].title).toBe('App/Components/Play Pause');
  expect(entries['components-rewind--forward'].title).toBe('App/Components/Rewind');
  expect(entries['components-icon-button--default'].title).toBe('App/Components/Icon Button');
  for (const title of ['Foundations/Design tokens', 'Web/Overview', 'App/Overview', 'TV/Overview']) {
    expect(Object.values(entries).some(entry => entry.title === title)).toBe(true);
  }
  await page.goto('/iframe.html?id=components-play-pause--default&viewMode=story');
  const notice = page.getByRole('complementary', { name: 'Platform and implementation status' });
  await expect(notice.getByText('React interaction demo', { exact: true })).toBeVisible();
  await expect(notice.getByRole('link', { name: 'Figma App library' })).toHaveAttribute('href', /Gteyfh2uDgJ4phtbEIy85X\?node-id=6526-510$/);
  await page.goto('/iframe.html?id=app-overview--reference&viewMode=story');
  await expect(page.getByRole('heading', { name: 'Button — React Native, type-checked only' })).toBeVisible();
  await page.getByRole('link', { name: 'Open Rewind', exact: true }).click();
  await expect(page).toHaveURL(/path=\/story\/components-rewind--forward/);
  await expect(page.frameLocator('#storybook-preview-iframe').getByRole('button', { name: /forward/i })).toBeVisible();
  await page.goto('/iframe.html?id=tv-overview--reference&viewMode=story');
  await expect(page.getByRole('link', { name: 'Open Figma TV library' })).toHaveAttribute('href', 'https://www.figma.com/design/VcHiHVsMNbOJF3SkXeBbbw');
  await expect(page.getByRole('link', { name: 'Open Button', exact: true })).toHaveAttribute('href', './?path=/story/tv-components-button--default');
});

test('Storybook navigation, controls, docs and icon catalog are available', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/?path=/story/components-icon-button--default');
  const frame = page.frameLocator('#storybook-preview-iframe');
  await expect(frame.getByRole('button', { name: 'Cast', exact: true })).toBeVisible();
  await expect(page.getByRole('tab', { name: /Controls/ })).toBeVisible();
  await page.getByRole('tab', { name: /Controls/ }).click();
  const picker = page.getByRole('combobox', { name: 'iconId', exact: true });
  await expect(picker).toBeVisible();
  await expect(picker.locator('option')).toHaveCount(871);
  const cast16 = await picker.locator('option').filter({ hasText: '444-4237' }).getAttribute('value');
  await picker.selectOption(cast16);
  await expect(frame.locator('.mds-icon-button img')).toHaveCSS('width', '16px');
  await page.screenshot({ path: 'test-results/storybook-reference.png' });
  await page.goto('/?path=/docs/components-play-pause--docs');
  await expect(frame.getByRole('heading', { name: 'Play Pause', exact: true })).toBeVisible();
  await expect(frame.getByText(/200 ms reversible/)).toBeVisible();
  await page.goto('/iframe.html?id=foundations-design-tokens--reference&viewMode=story');
  await expect(page.getByText('--mds-color-background-brand', { exact: true })).toBeVisible();
  await page.goto('/iframe.html?id=foundations-icons--catalog&viewMode=story');
  await page.getByRole('searchbox', { name: 'Search icons' }).fill('Cast');
  await expect(page.getByText('3 matching icons', { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test('background contrast and moving pattern remain selectable per story', async ({ page }) => {
  await page.goto('/iframe.html?id=components-icon-button--default&viewMode=story&globals=surface:white');
  const icon = page.locator('.mds-icon-button img');
  await expect(icon).toBeVisible();
  expect(decodeURIComponent(await icon.getAttribute('src'))).toContain('stroke="#000"');
  await page.goto('/iframe.html?id=components-icon-button--default&viewMode=story&globals=surface:moving');
  await expect(page.locator('.testing-pattern')).toHaveCSS('animation-play-state', 'running');
  await expect(icon).toBeVisible();
  expect(decodeURIComponent(await icon.getAttribute('src'))).toContain('stroke="#fff"');
  await page.goto('/iframe.html?id=components-icon-button--default&viewMode=story&globals=surface:colorful');
  await expect(page.locator('.testing-pattern')).toHaveCSS('animation-play-state', 'paused');
});

 test('PlayPause uses Figma background blur across sizes and states', async ({ page }) => {
  await page.goto('/iframe.html?id=components-play-pause--default&viewMode=story&globals=surface:colorful');
  await expect(page.locator('.mds-play-pause')).toHaveCSS('backdrop-filter', 'blur(6px)');
  for (const story of ['playing', 'x-small', 'large', 'disabled']) {
    await page.goto(`/iframe.html?id=components-play-pause--${story}&viewMode=story&globals=surface:colorful`);
    await expect(page.locator('.mds-play-pause')).toHaveCSS('backdrop-filter', 'blur(6px)');
  }
  await page.screenshot({path: 'test-results/colorful-blur.png'});
});

test('visible background selector works in component stories and Docs', async ({ page }) => {
  await page.goto('/?path=/docs/components-play-pause--docs');
  const frame = page.frameLocator('#storybook-preview-iframe');
  const picker = frame.getByRole('combobox', { name: 'Preview background', exact: true }).first();
  await expect(picker).toBeVisible();
  await expect(frame.locator('.mds-play-pause').first()).toBeVisible();
  await picker.selectOption('white');
  await expect(frame.locator('.testing-stage').first()).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await picker.selectOption('colorful');
  await expect(frame.locator('.testing-pattern').first()).toBeVisible();
  await page.screenshot({ path: 'test-results/visible-background-selector.png' });
});
