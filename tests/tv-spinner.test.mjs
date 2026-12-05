import test from 'node:test';
import assert from 'node:assert/strict';
import { sampleSpinnerAngles, spinnerArcPath, spinnerMotion } from '../packages/react/dist/tv/tvSpinnerMotion.js';

test('spinner preserves the native Arc Start and unwrapped end-angle keyframes', () => {
  spinnerMotion.times.forEach((seconds, index) => {
    const sample = sampleSpinnerAngles(seconds);
    assert.ok(Math.abs(sample.start - spinnerMotion.startDegrees[index] * Math.PI / 180) < 1e-8);
    assert.ok(Math.abs(sample.end - spinnerMotion.endRadians[index]) < 1e-8);
  });
  const sweep = seconds => { const angle = sampleSpinnerAngles(seconds); return angle.end - angle.start; };
  assert.ok(sweep(1.855877) > 3.3);
  assert.ok(sweep(3.223194) < 0.27);
  assert.ok(sweep(4.713082) > 3.4);
  assert.ok(sweep(6) < 0.19);
});

test('arc easing solves the Figma cubic and rounded paths remain finite in both sizes', () => {
  const quarter = sampleSpinnerAngles(spinnerMotion.times[1] / 4).end;
  const from = spinnerMotion.endRadians[0], to = spinnerMotion.endRadians[1];
  assert.ok(Math.abs(quarter - (from + (to - from) * 0.105892543)) < 0.00001);
  for (const [size, ratio] of [[172, 0.8999999761581421], [72, 0.8790000081062317]]) {
    for (let index = 0; index <= 600; index++) {
      const angles = sampleSpinnerAngles(index / 100);
      const path = spinnerArcPath(size, ratio, angles.start, angles.end);
      assert.ok(!/NaN|Infinity/.test(path));
      assert.ok(path.endsWith(' Z'));
    }
  }
});
