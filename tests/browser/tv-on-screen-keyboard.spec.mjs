import { test, expect } from '@playwright/test';

const story = name => `/iframe.html?id=tv-components-on-screen-keyboard--${name}&viewMode=story`;
async function openKeyboard(page) {
  const input = page.getByRole('textbox', { name: 'Email' });
  await input.focus();
  await input.press('Enter');
  await expect(key(page, 'q')).toBeFocused();
}
const keyboard = page => page.getByRole('group', { name: 'On-screen keyboard', exact: true });
const key = (page, name) => keyboard(page).getByRole('button', { name, exact: true });
async function activate(page, name) {
  const button = key(page, name);
  await button.focus();
  await button.press('Enter');
}

test('TV keyboard matches source geometry and assets and has one Tab entry point', async ({ page }) => {
  await page.goto(story('focused'));
  const panel = keyboard(page);
  await expect(key(page, 'q')).toBeFocused();
  await page.evaluate(() => document.fonts.ready);
  await expect(panel).toHaveCSS('width', '738px');
  await expect(panel).toHaveCSS('height', '422px');
  await expect(key(page, 'w')).toHaveCSS('width', '58px');
  await expect(key(page, 'w')).toHaveCSS('height', '66px');
  await expect(key(page, 'w')).toHaveCSS('font-weight', '600');
  await expect(key(page, 'w')).toHaveCSS('font-size', '32px');
  await expect(key(page, 'q')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  expect((await key(page, 'q').boundingBox()).width).toBeCloseTo(64, 1);
  await expect(panel.locator('button[tabindex="0"]')).toHaveCount(1);
  await expect(panel.locator('button')).toHaveCount(40);
  const assets = await panel.locator('.mds-tv-osk__icon').evaluateAll(icons => Promise.all(icons.map(async icon => {
    const image = new Image();
    image.src = getComputedStyle(icon).getPropertyValue('--key-icon').trim().slice(5, -2);
    await image.decode();
    return { loaded: image.naturalWidth > 0, width: icon.clientWidth, nativeWidth: image.naturalWidth,
      height: icon.clientHeight, nativeHeight: image.naturalHeight };
  })));
  expect(assets).toHaveLength(6);
  expect(assets.every(asset => asset.loaded && asset.width === asset.nativeWidth && asset.height === asset.nativeHeight)).toBe(true);
  await panel.screenshot({ path: 'test-results/tv-on-screen-keyboard-focused.png' });
});

test('every key family shares light focus, dark content and a smaller pressed state', async ({ page }) => {
  await page.goto(story('focused'));
  const buttons = keyboard(page).locator('button');
  const ids = await buttons.evaluateAll(elements => elements.map(element => element.dataset.key));
  for (const id of ids) {
    if (id === 'submit') continue; // Submit ends the editing session; covered by the activation test.
    const button = keyboard(page).locator(`[data-key="${id}"]`);
    await button.focus();
    await expect(button).toHaveCSS('transition-duration', '0.05s, 0.05s, 0.05s, 0.05s');
    await expect(button).toHaveCSS('color', 'rgb(42, 49, 57)');
    await expect(button).toHaveCSS('outline-style', 'none');
    const focused = await button.evaluate(element => ({
      scale: new DOMMatrix(getComputedStyle(element).transform).a,
      background: getComputedStyle(element).backgroundColor,
    }));
    expect(['rgb(255, 255, 255)', 'rgb(241, 243, 244)']).toContain(focused.background);
    expect(focused.scale).toBeGreaterThan(1);
    await page.keyboard.down('Enter');
    await expect(button).toHaveAttribute('data-pressed', 'true');
    await expect.poll(() => button.evaluate(element => new DOMMatrix(getComputedStyle(element).transform).a), { intervals: [10] }).toBeLessThan(1);
    await page.keyboard.up('Enter');
    await expect(button).not.toHaveAttribute('data-pressed', 'true');
  }
  await keyboard(page).locator('[data-key="submit"]').focus();
  await expect(key(page, 'Submit')).toHaveCSS('background-color', 'rgb(241, 243, 244)');
  await expect(key(page, 'Submit')).toHaveCSS('color', 'rgb(42, 49, 57)');
  await keyboard(page).screenshot({ path: 'test-results/tv-osk-special-key-focus.png' });
});

test('key state motion interpolates scale over 50ms in both directions', async ({ page }) => {
  await page.goto(story('focused'));
  for (const id of ['key-0-1', 'space', 'domain-0']) {
    const button = keyboard(page).locator(`[data-key="${id}"]`);
    await button.focus();
    await expect(button).toHaveCSS('color', 'rgb(42, 49, 57)');
    await page.keyboard.down('Enter');
    const motion = await button.evaluate(element => {
      getComputedStyle(element).transform;
      const animation = element.getAnimations().find(item => item.transitionProperty === 'transform');
      if (!animation) return null;
      animation.pause();
      animation.currentTime = 25;
      const middle = new DOMMatrix(getComputedStyle(element).transform).a;
      const duration = animation.effect.getTiming().duration;
      animation.finish();
      return { middle, duration, end: new DOMMatrix(getComputedStyle(element).transform).a };
    });
    expect(motion).not.toBeNull();
    expect(motion.duration).toBe(50);
    expect(motion.middle).toBeGreaterThan(motion.end);
    await page.keyboard.up('Enter');
    await expect.poll(() => button.evaluate(element => new DOMMatrix(getComputedStyle(element).transform).a)).toBeGreaterThan(1);
    await key(page, 'q').focus();
    await expect(button).toHaveCSS('transform', 'none');
  }
});

test('a tap completes its feedback cycle and a held key never repeats text or stays pressed', async ({ page }) => {
  await page.goto(story('focused'));
  const q = key(page, 'q');
  const field = page.getByRole('textbox', { name: 'Email' });
  await expect(q).toBeFocused();
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  await expect(field).toHaveValue('q');
  await expect(q).not.toHaveAttribute('data-pressed', 'true');
  await expect(q).toHaveCSS('transform', 'matrix(1.10345, 0, 0, 1.10345, 0, 0)');
  await page.keyboard.down('Enter');
  await expect(field).toHaveValue('qq');
  await expect(q).not.toHaveAttribute('data-pressed', 'true');
  await expect(q).toHaveCSS('transform', 'matrix(1.10345, 0, 0, 1.10345, 0, 0)');
  await page.keyboard.down('Enter');
  await expect(field).toHaveValue('qq');
  await expect(q).not.toHaveAttribute('data-pressed', 'true');
  await page.keyboard.up('Enter');
  await page.keyboard.down('w');
  await page.keyboard.down('w');
  await page.keyboard.up('w');
  await expect(field).toHaveValue('qqw');
});

for (const physicalKey of ['Enter', 'Backspace']) {
  test(`held ${physicalKey} deletes characters, clears after two seconds and stops on release`, async ({ page }) => {
    await page.goto(`${story('focused')}&args=value:${'x'.repeat(40)}`);
    await expect(key(page, 'q')).toBeFocused();
    const field = page.getByRole('textbox', { name: 'Email' });
    await expect(field).toHaveValue('x'.repeat(40));
    await key(page, 'Backspace').focus();
    await page.keyboard.down(physicalKey);
    await expect(field).toHaveValue('x'.repeat(39));
    await expect.poll(() => field.inputValue()).not.toBe('x'.repeat(39));
    expect((await field.inputValue()).length).toBeGreaterThan(0);
    await expect(field).toHaveValue('', { timeout: 2200 });
    await page.keyboard.up(physicalKey);
    await page.keyboard.type('xyz', { delay: 50 });
    await expect(field).toHaveValue('xyz');
    await page.keyboard.down(physicalKey);
    await expect(field).toHaveValue('xy');
    await page.keyboard.up(physicalKey);
    await page.waitForTimeout(450);
    await expect(field).toHaveValue('xy');
  });
}

test('horizontal navigation wraps in both directions without changing rows', async ({ page }) => {
  await page.goto(story('focused'));
  await expect(key(page, 'q')).toBeFocused();
  for (const [last, first] of [['p', 'q'], ['@', 'a'], ['Backspace', 'Shift'], ['Submit', 'Numbers and symbols'], ['@hotmail.com', '@gmail.com']]) {
    await key(page, last).focus();
    await page.keyboard.press('ArrowRight');
    await expect(key(page, first)).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(key(page, last)).toBeFocused();
  }
});

test('vertical navigation wraps between the top and bottom rows', async ({ page }) => {
  await page.goto(story('focused'));
  await expect(key(page, 'q')).toBeFocused();
  await key(page, '@gmail.com').focus();
  await page.keyboard.press('ArrowUp');
  await expect(key(page, 'Move cursor left')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(key(page, '@gmail.com')).toBeFocused();
});

test('D-pad navigation traverses suggestions and preserves the column through Space', async ({ page }) => {
  await page.goto(story('focused'));
  await expect(key(page, 'q')).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(key(page, '@gmail.com')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(key(page, 'q')).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(key(page, 'p')).toBeFocused();
  await key(page, 'f').focus();
  await page.keyboard.press('ArrowDown');
  await expect(key(page, 'c')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(key(page, 'Space')).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(key(page, 'c')).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(key(page, 'f')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(panelFocus(page)).resolves.toBe(true);
});

function panelFocus(page) {
  return keyboard(page).evaluate(element => element.contains(document.activeElement));
}

test('typing, one-shot Shift, symbols, domains, caret movement, submit and dismissal', async ({ page }) => {
  await page.goto(story('focused'));
  await expect(key(page, 'q')).toBeFocused();
  const value = page.getByRole('textbox', { name: 'Email' });
  await page.keyboard.down('Enter');
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  await expect(value).toHaveValue('q');
  await activate(page, 'Shift');
  await expect(key(page, 'Shift')).toHaveAttribute('aria-pressed', 'true');
  await activate(page, 'A');
  await expect(value).toHaveValue('qA');
  await expect(key(page, 'Shift')).toHaveAttribute('aria-pressed', 'false');
  await activate(page, 'Numbers and symbols');
  await activate(page, '1');
  await expect(value).toHaveValue('qA1');
  await keyboard(page).locator('[data-key="mode"]').focus();
  await page.keyboard.press('Enter');
  await activate(page, '@gmail.com');
  await expect(value).toHaveValue('qA1@gmail.com');
  await activate(page, '@hotmail.com');
  await expect(value).toHaveValue('qA1@hotmail.com');
  await activate(page, 'Move cursor left');
  await activate(page, 'Backspace');
  await expect(value).toHaveValue('q1@hotmail.com');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('status')).toHaveText('Dismiss requested');
  await expect(value).toBeFocused();
  await openKeyboard(page);
  await activate(page, 'Submit');
  await expect(page.getByRole('status')).toHaveText('Submitted: q1@hotmail.com');
  await expect(value).toBeFocused();
});

test('selecting a domain places the visible caret before @ and typing preserves the domain', async ({ page }) => {
  await page.goto(story('focused'));
  await expect(key(page, 'q')).toBeFocused();
  await activate(page, '@gmail.com');
  const field = page.getByRole('textbox', { name: 'Email' });
  const caret = page.locator('.mds-tv-input-field__caret');
  await expect(field).toHaveValue('@gmail.com');
  await expect.poll(() => caret.evaluate(element => element.previousSibling?.textContent ?? '')).toBe('');
  for (const letter of ['m', 'a', 'x']) await activate(page, letter);
  await expect(field).toHaveValue('max@gmail.com');
  await activate(page, '@hotmail.com');
  await expect.poll(() => caret.evaluate(element => element.previousSibling?.textContent)).toBe('max');
  await activate(page, 'q');
  await expect(field).toHaveValue('maxq@hotmail.com');
});

test('rapid typing preserves every character while controlled values are acknowledged', async ({ page }) => {
  await page.goto(story('focused'));
  await expect(key(page, 'q')).toBeFocused();
  const text = 'qwertyuiopasdfghjklzxcvnm0123456789';
  await page.keyboard.type(text);
  await expect(page.getByRole('textbox', { name: 'Email' })).toHaveValue(text);
});

test('controlled selected ranges, external updates and disabled keys', async ({ page }) => {
  await page.goto(story('selected-range'));
  await openKeyboard(page);
  const value = page.getByRole('textbox', { name: 'Email' });
  await activate(page, 's');
  await expect(value).toHaveValue('s@example.com');
  await page.goto(story('prefilled'));
  await expect(value).toHaveValue('max@old.com');
  await openKeyboard(page);
  await activate(page, 'Move cursor left');
  await activate(page, 'b');
  await expect(value).toHaveValue('max@old.cobm');
  await page.goto(story('disabled'));
  await expect(keyboard(page).locator('button:enabled')).toHaveCount(0);
  await expect(keyboard(page).locator('[tabindex="0"]')).toHaveCount(0);
});

test('empty suggestion row is skipped and reduced motion remains usable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(story('without-suggestions'));
  await openKeyboard(page);
  await key(page, 'q').focus();
  await page.keyboard.press('ArrowUp');
  await expect(key(page, 'Numbers and symbols')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(key(page, 'q')).toBeFocused();
  await page.keyboard.type('acd');
  await expect(page.getByRole('textbox', { name: 'Email' })).toHaveValue('acd');
  await expect(page.locator('.mds-tv-keyboard-panel__surface')).toHaveCSS('transition-duration', '0s');
  await expect(key(page, 'q')).toHaveCSS('transition-duration', '0s');
  await expect(page.locator('.mds-tv-input-field__caret')).toHaveCSS('animation-name', 'none');
});

test('TV Input Field preview and OSK accept keyboard control and ignore pointer activation', async ({ page }) => {
  await page.goto(story('default'));
  const field = page.getByRole('textbox', { name: 'Email' });
  await expect(page.locator('.mds-tv-input-field')).toBeVisible();
  await expect(field).toHaveAttribute('readonly', '');
  await field.focus();
  await page.keyboard.type('ignored');
  await expect(field).toHaveValue('');
  await page.keyboard.press('Enter');
  await expect(key(page, 'q')).toBeFocused();
  await key(page, 'w').click();
  await expect(key(page, 'q')).toBeFocused();
  await expect(field).toHaveValue('');
  await key(page, '@gmail.com').click();
  await expect(field).toHaveValue('');
  await key(page, 'Shift').click();
  await expect(key(page, 'Shift')).toHaveAttribute('aria-pressed', 'false');
  await page.keyboard.press('Enter');
  await expect(field).toHaveValue('q');
  await field.focus();
  await page.keyboard.press('Enter');
  await expect(key(page, 'q')).toBeFocused();
  await keyboard(page).screenshot({ path: 'test-results/tv-osk-keyboard-only.png' });
});

test('preview entry focuses the field; Enter slides OSK up with Q focus and a visible caret', async ({ page }) => {
  await page.goto(story('default'));
  const field = page.getByRole('textbox', { name: 'Email' });
  const panel = page.locator('.mds-tv-keyboard-panel__surface');
  const surface = page.getByRole('region', { name: 'Component preview' });
  await expect(panel).toHaveCSS('visibility', 'hidden');
  await surface.click({ position: { x: 5, y: 5 } });
  await expect(field).toBeFocused();
  await expect(page.locator('.mds-tv-input-field')).toHaveAttribute('data-focused', 'true');
  await expect(surface).toHaveCSS('cursor', 'none');
  await expect(page.locator('.mds-tv-input-field__caret')).toHaveCount(0);
  await expect(field).toHaveCSS('caret-color', 'rgba(0, 0, 0, 0)');
  await expect(panel).toHaveCSS('visibility', 'hidden');
  await field.press('Enter');
  await expect(key(page, 'q')).toBeFocused();
  await expect(panel).toHaveCSS('transition-duration', '0.4s, 0s');
  await expect(panel).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
  await expect(page.locator('.mds-tv-input-field')).toHaveAttribute('data-focused', 'true');
  const caret = page.locator('.mds-tv-input-field__caret');
  await expect(caret).toBeVisible();
  await expect(caret).toHaveCSS('animation-name', 'mds-tv-caret-blink');
  await page.keyboard.type('acd');
  await expect(field).toHaveValue('acd');
  await expect.poll(() => caret.evaluate(element => element.previousSibling?.textContent)).toBe('acd');
  await activate(page, 'Move cursor left');
  await expect.poll(() => caret.evaluate(element => element.previousSibling?.textContent)).toBe('ac');
  await key(page, 'q').focus();
  await page.keyboard.press('ArrowLeft');
  await expect(key(page, 'p')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(key(page, 'p')).toBeFocused();
  await page.locator('.keyboard-story').screenshot({ path: 'test-results/tv-osk-editing-session.png', animations: 'disabled' });
  await page.keyboard.press('Escape');
  await expect(field).toBeFocused();
  await expect(caret).toHaveCount(0);
  await expect(field).toHaveCSS('caret-color', 'rgba(0, 0, 0, 0)');
  await expect(panel).toHaveCSS('visibility', 'hidden');
  await field.press('Enter');
  await expect(key(page, 'q')).toBeFocused();
});

test('opening focus does not scroll the animated keyboard viewport', async ({ page }) => {
  await page.goto(story('default'));
  const field = page.getByRole('textbox', { name: 'Email' });
  await field.focus();
  const samples = await field.evaluate(async element => {
    const dock = document.querySelector('.mds-tv-keyboard-panel');
    const panel = document.querySelector('.mds-tv-keyboard-panel__surface');
    const values = [];
    element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    const start = performance.now();
    while (performance.now() - start < 500) {
      await new Promise(requestAnimationFrame);
      values.push({ scroll: dock.scrollTop, y: new DOMMatrix(getComputedStyle(panel).transform).m42 });
    }
    return values;
  });
  expect(samples.every(sample => sample.scroll === 0)).toBe(true);
  expect(samples.at(-1).y).toBe(0);
  for (let i = 1; i < samples.length; i++) expect(samples[i].y).toBeLessThanOrEqual(samples[i - 1].y + 0.1);
  await expect(key(page, 'q')).toBeFocused();
});

test('physical B requests Back and closes the OSK, while the on-screen b still inserts text', async ({ page }) => {
  await page.goto(story('default'));
  await openKeyboard(page);
  const field = page.getByRole('textbox', { name: 'Email' });
  await activate(page, 'b');
  await expect(field).toHaveValue('b');
  await page.keyboard.press('b');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue('b');
  await expect(page.locator('.mds-tv-keyboard-panel__surface')).toHaveCSS('visibility', 'hidden');
  await openKeyboard(page);
  await page.keyboard.press('B');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue('b');
});






