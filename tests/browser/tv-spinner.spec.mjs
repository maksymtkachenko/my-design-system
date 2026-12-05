import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { sampleSpinnerAngles, spinnerArcPath } from '../../packages/react/dist/tv/tvSpinnerMotion.js';

const story = name => `/iframe.html?id=tv-components-spinner-loader--${name}&viewMode=story`;

test('TV spinner preserves all four original SVG assets and both Figma sizes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(story('both-sizes'));
  const spinners = page.locator('.mds-tv-spinner');
  await expect(spinners).toHaveCount(2);
  const sizes = [172, 72];
  const assetSizes = [[171.615, 172], [69.0935, 72.6593], [71.8058, 71.9972], [28.9403, 30.3923]];
  for (let index = 0; index < 2; index++) {
    await expect(spinners.nth(index)).toHaveCSS('width', `${sizes[index]}px`);
    await expect(spinners.nth(index)).toHaveCSS('height', `${sizes[index]}px`);
    await expect(spinners.nth(index)).toHaveAttribute('role', 'status');
    await expect(spinners.nth(index)).not.toHaveAttribute('tabindex');
  }
  const images = page.locator('.mds-tv-spinner img');
  await expect(images).toHaveCount(4);
  for (let index = 0; index < 4; index++) {
    const geometry = await images.nth(index).evaluate(async image => {
      await image.decode();
      return { width: parseFloat(getComputedStyle(image).width), height: parseFloat(getComputedStyle(image).height),
        loaded: image.naturalWidth > 0, x: parseFloat(image.style.left), y: parseFloat(image.style.top) };
    });
    expect(geometry.loaded).toBe(true);
    expect(geometry.width).toBeCloseTo(assetSizes[index][0], 1);
    expect(geometry.height).toBeCloseTo(assetSizes[index][1], 1);
    if (index === 1) { expect(geometry.x).toBeCloseTo(101.5094, 3); expect(geometry.y).toBeCloseTo(96.9540, 3); }
    if (index === 3) { expect(geometry.x).toBeCloseTo(42.4132, 3); expect(geometry.y).toBeCloseTo(40.5311, 3); }
  }
  await page.getByRole('region', { name: 'Component preview' }).screenshot({ path: 'test-results/tv-spinner-both-sizes.png' });
});

test('one six-second clock drives rotation and both native ellipse angle tracks', async ({ page }) => {
  const origin = new Date('2026-12-04T00:00:00Z');
  await page.clock.install({ time: origin });
  await page.clock.pauseAt(origin);
  await page.goto(story('large'));
  await expect(page.getByRole('status', { name: 'Loading', exact: true })).toBeVisible();
  const paths = [];
  for (let second = 0; second < 7; second++) {
    if (second) await page.clock.runFor(1000);
    const state = await page.locator('.mds-tv-spinner').evaluate(root => {
      const matrix = new DOMMatrix(getComputedStyle(root.querySelector('.mds-tv-spinner__back')).transform);
      const front = new DOMMatrix(getComputedStyle(root.querySelector('.mds-tv-spinner__front')).transform);
      let radians = Math.atan2(matrix.b, matrix.a);
      if (radians < 0) radians += Math.PI * 2;
      return { seconds: radians / (Math.PI * 2) * 6, frontA: front.a, frontB: front.b,
        path: root.querySelector('path').getAttribute('d') };
    });
    const expectedRadians = state.seconds / 6 * Math.PI * 8;
    expect(state.frontA).toBeCloseTo(Math.cos(expectedRadians), 3);
    expect(state.frontB).toBeCloseTo(Math.sin(expectedRadians), 3);
    const angles = sampleSpinnerAngles(state.seconds);
    const expected = spinnerArcPath(172, 0.8999999761581421, angles.start, angles.end).match(/-?\d+(?:\.\d+)?/g).map(Number);
    const actual = state.path.match(/-?\d+(?:\.\d+)?/g).map(Number);
    expect(actual).toHaveLength(expected.length);
    for (let index = 0; index < actual.length; index++) expect(actual[index]).toBeCloseTo(expected[index], 2);
    paths.push(state.path);
  }
  expect(new Set(paths).size).toBeGreaterThan(5);
});

test('reduced motion stays static and decorative mode avoids duplicate status announcements', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(story('medium'));
  await expect(page.getByRole('status', { name: 'Loading', exact: true })).toBeVisible();
  await expect(page.locator('.mds-tv-spinner__front svg')).toHaveCount(0);
  await expect(page.locator('.mds-tv-spinner img')).toHaveCount(2);
  await expect.poll(() => page.locator('.mds-tv-spinner__layer').evaluateAll(layers => layers.every(layer => layer.getAnimations().length === 0))).toBe(true);
  await page.goto(story('decorative'));
  await expect(page.locator('.mds-tv-spinner')).toHaveAttribute('aria-hidden', 'true');
  await expect(page.getByRole('status')).toHaveCount(0);
});

test('both sizes match the changing arc silhouette in six native Figma video frames', async ({ page }) => {
  const origin = new Date('2026-12-04T00:00:00Z');
  await page.clock.install({ time: origin });
  await page.clock.pauseAt(origin);
  await page.goto(story('both-sizes'));
  await expect(page.locator('.mds-tv-spinner__front svg')).toHaveCount(2);
  for (let second = 0; second < 6; second++) {
    if (second) await page.clock.runFor(1000);
    for (const size of ['large', 'medium']) {
      const actual = await page.locator(`.mds-tv-spinner--${size}`).screenshot();
      const reference = await readFile(new URL(`./fixtures/tv-spinner/figma-${size}-${second}.png`, import.meta.url));
      const result = await page.evaluate(async ({ actual, reference, radius }) => {
        const mask = async encoded => {
          const bytes = Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
          const image = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
          const canvas = new OffscreenCanvas(image.width, image.height);
          const context = canvas.getContext('2d');
          context.drawImage(image, 0, 0);
          const pixels = context.getImageData(0, 0, image.width, image.height).data;
          const positions = [];
          const occupied = new Set();
          for (let y = 0; y < image.height; y++) for (let x = 0; x < image.width; x++) {
            const i = (y * image.width + x) * 4;
            if (pixels[i + 2] - pixels[i] > 25 && pixels[i + 2] > 60) { positions.push([x, y]); occupied.add(`${x},${y}`); }
          }
          image.close();
          return { positions, occupied };
        };
        const a = await mask(actual), b = await mask(reference);
        const coverage = (first, second) => first.positions.filter(([x, y]) => {
          for (let dx = -radius; dx <= radius; dx++) for (let dy = -radius; dy <= radius; dy++) {
            if (dx * dx + dy * dy <= radius * radius && second.occupied.has(`${x + dx},${y + dy}`)) return true;
          }
          return false;
        }).length / first.positions.length;
        return { areaRatio: a.positions.length / b.positions.length, actualCoverage: coverage(a, b), referenceCoverage: coverage(b, a) };
      }, { actual: actual.toString('base64'), reference: reference.toString('base64'), radius: size === 'large' ? 4 : 2 });
      // Allow one browser frame, video compression and antialiasing, not a different sweep.
      expect(result.areaRatio, `${size} at ${second}s`).toBeGreaterThan(0.8);
      expect(result.areaRatio, `${size} at ${second}s`).toBeLessThan(1.2);
      expect(result.actualCoverage, `${size} at ${second}s`).toBeGreaterThan(0.9);
      expect(result.referenceCoverage, `${size} at ${second}s`).toBeGreaterThan(0.9);
    }
  }
});

test('prototype controls loading lifecycle and completing loading removes the spinner', async ({ page }) => {
  await page.goto(story('loading-lifecycle'));
  await expect(page.getByRole('status', { name: 'Loading content' })).toBeVisible();
  await page.getByRole('button', { name: 'Finish loading', exact: true }).click();
  await expect(page.locator('.mds-tv-spinner')).toHaveCount(0);
  await expect(page.getByText('Content ready', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Start loading', exact: true }).click();
  await expect(page.getByRole('status', { name: 'Loading content' })).toBeVisible();
});
