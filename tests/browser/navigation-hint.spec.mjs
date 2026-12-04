import { test, expect } from '@playwright/test';

test('explore prompt matches the updated design, plays for 2 seconds, then rests for 3 seconds', async ({ page }) => {
  await page.goto('/iframe.html?id=tv-components-navigation-hint--default&viewMode=story');
  const prompt = page.locator('.mds-navigation-hint');
  const arrows = page.locator('.mds-navigation-hint__arrow');
  await expect(prompt).toBeVisible();
  await expect(prompt).toHaveCSS('color', 'rgb(229, 229, 229)');
  await expect(prompt).toHaveCSS('font-size', '24px');
  await expect(prompt).toHaveCSS('line-height', '36px');
  await expect(prompt).toHaveCSS('gap', '10px');
  await expect(page.locator('.mds-navigation-hint__arrow--upper')).toHaveCSS('top', '-10px');
  expect(await arrows.locator('img').evaluateAll(images => images.every(img => img.complete && img.naturalWidth === 42 && img.naturalHeight === 42 && img.getBoundingClientRect().width === 42))).toBe(true);
  await expect(prompt.locator('button, a, [tabindex]')).toHaveCount(0);
  // The two exported tracks finish at the same pose they start with.
  await page.waitForTimeout(2200);
  // Rendering can start late under parallel browser load; wait for the end
  // pose before measuring the resting interval, rather than timing navigation.
  await expect.poll(async () => arrows.evaluateAll(elements => elements.map(element => Number(getComputedStyle(element).opacity))), { timeout: 1500 }).toEqual([1, 0.4]);
  const resting = await arrows.evaluateAll(elements => elements.map(element => ({ opacity: getComputedStyle(element).opacity, transform: getComputedStyle(element).transform })));
  expect(Number(resting[0].opacity)).toBeCloseTo(1, 2);
  expect(Number(resting[1].opacity)).toBeCloseTo(0.4, 2);
  await page.waitForTimeout(1200);
  expect(await arrows.evaluateAll(elements => elements.map(element => ({ opacity: getComputedStyle(element).opacity, transform: getComputedStyle(element).transform })))).toEqual(resting);
  await page.screenshot({ path: 'test-results/tv-explore-prompt-rest.png' });
  // The next playback starts at 5 s, after the full 3 s pause.
  await expect.poll(async () => arrows.evaluateAll(elements => elements.map(element => getComputedStyle(element).opacity)), { timeout: 2500 }).not.toEqual(resting.map(item => item.opacity));
});

test('explore prompt stays static with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/iframe.html?id=tv-components-navigation-hint--default&viewMode=story');
  const arrows = page.locator('.mds-navigation-hint__arrow');
  await expect(arrows).toHaveCount(2);
  const sample = () => arrows.evaluateAll(elements => elements.map(element => ({ opacity: getComputedStyle(element).opacity, transform: getComputedStyle(element).transform })));
  const initial = await sample();
  await page.waitForTimeout(350);
  expect(await sample()).toEqual(initial);
});
