import { test, expect } from '@playwright/test';

test('TV Button matches Figma geometry and responds to focus, press, and disabled input', async ({ page }) => {
  await page.goto('/iframe.html?id=tv-components-button--default&viewMode=story');
  const button = page.getByRole('button', { name: 'Button', exact: true });
  await expect(button).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.fonts.check('500 28px "Plus Jakarta Sans"'))).toBe(true);
  await expect(button).toHaveCSS('height', '70px');
  await expect(button).toHaveCSS('border-radius', '6px');
  await expect(button).toHaveCSS('padding-left', '32px');
  await expect(button).toHaveCSS('font-size', '28px');
  await expect(button).toHaveCSS('font-weight', '500');
  await expect(button).toHaveCSS('background-color', 'rgba(255, 255, 255, 0.12)');
  const bounds = await button.boundingBox();
  expect(bounds.width).toBeCloseTo(156, 0);
  await button.focus();
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS('background-image', /rgb\(51, 122, 206\).*rgb\(70, 94, 206\)/);
  await page.keyboard.down('Space');
  expect(await button.evaluate(element => getComputedStyle(element, '::before').opacity)).toBe('1');
  await page.keyboard.up('Space');
  await expect(button).not.toHaveCSS('background-image', /rgba\(0, 0, 0, 0\.34\)/);
  await page.goto('/iframe.html?id=tv-components-button--disabled&viewMode=story');
  await expect(button).toBeDisabled();
  await expect(button).toHaveCSS('opacity', '0.35');
  await expect(button).toHaveCSS('box-shadow', 'rgb(255, 255, 255) 0px 0px 0px 2px inset');
  await page.goto('/iframe.html?id=tv-components-button--states&viewMode=story');
  await page.evaluate(() => document.fonts.ready);
  await page.getByLabel('TV Button visual states').screenshot({ path: 'test-results/tv-button-states.png' });
});

test('TV Button activation enters Pressed in 100 ms and returns in 150 ms', async ({ page }) => {
  await page.goto('/iframe.html?id=tv-components-button--default&viewMode=story');
  const button = page.getByRole('button', { name: 'Button', exact: true });
  await button.focus();
  const samples = await button.evaluate(element => {
    element.click();
    const animation = element.getAnimations({ subtree: true }).find(item => item.effect.pseudoElement === '::before');
    animation.pause();
    const result = { duration: animation.effect.getTiming().duration, offsets: animation.effect.getKeyframes().map(frame => frame.offset), opacity: [] };
    for (const time of [0, 100, 175, 250]) {
      animation.currentTime = time;
      result.opacity.push(Number(getComputedStyle(element, '::before').opacity));
    }
    element.click();
    result.previousCancelled = animation.playState === 'idle';
    return result;
  });
  expect(samples.duration).toBe(250);
  expect(samples.offsets).toEqual([0, 0.4, 1]);
  expect(samples.opacity).toEqual([0, 1, 0.5, 0]);
  expect(samples.previousCancelled).toBe(true);
  await expect(button).toBeFocused();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await button.evaluate(element => { element.click(); return element.getAnimations({ subtree: true }).length; })).toBe(0);
});
