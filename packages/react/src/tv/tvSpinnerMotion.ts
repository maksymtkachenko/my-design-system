/** Figma 8575:524/633: native angle tracks, verified in the Motion UI and video.
 * MCP drops Arc Start and serializes Arc Sweep's unwrapped end angles as "".
 */
export const spinnerMotion = {
  duration: 6,
  times: [0, 1.855877, 3.223194, 4.713082, 6],
  startDegrees: [0, 0, 180, 180, 358],
  endRadians: [0.18849551677703857, 3.3929200172424316, 3.4054858684539795, 6.622478485107422, 6.436774253845215],
  easing: [0.5, 0, 0.5, 1],
} as const;

export function sampleSpinnerAngles(seconds: number) {
  const time = Math.max(0, Math.min(spinnerMotion.duration, seconds));
  let segment = 0;
  while (segment < 3 && time > spinnerMotion.times[segment + 1]) segment++;
  const from = spinnerMotion.times[segment], to = spinnerMotion.times[segment + 1];
  const x = (time - from) / (to - from);
  // Solve the authored cubic-bezier's x, then evaluate its y (not a smoothstep approximation).
  let low = 0, high = 1;
  for (let iteration = 0; iteration < 30; iteration++) {
    const t = (low + high) / 2;
    const bx = 1.5 * t * (1 - t) * (1 - t) + 1.5 * t * t * (1 - t) + t * t * t;
    if (bx < x) low = t; else high = t;
  }
  const t = (low + high) / 2, eased = 3 * t * t - 2 * t * t * t;
  const interpolate = (values: readonly number[]) => values[segment] + (values[segment + 1] - values[segment]) * eased;
  return { start: interpolate(spinnerMotion.startDegrees) * Math.PI / 180, end: interpolate(spinnerMotion.endRadians) };
}

/** Figma rounded annular-sector geometry. Quarter-corner control handles follow
 * the original SVG, rather than substituting a round-capped stroked circle.
 */
export function spinnerArcPath(size: number, innerRatio: number, start: number, end: number): string {
  const outer = size / 2, inner = outer * innerRatio;
  const sweep = Math.min(Math.PI * 2, Math.max(0, end - start));
  const high = start + sweep;
  const point = (radius: number, angle: number) => [outer + radius * Math.cos(angle), outer + radius * Math.sin(angle)];
  const pair = (p: number[]) => p.map(value => Number(value.toFixed(6))).join(' ');
  if (sweep >= Math.PI * 2 - 1e-7) return `M ${pair(point(outer, 0))} A ${outer} ${outer} 0 1 1 ${pair(point(outer, Math.PI))} A ${outer} ${outer} 0 1 1 ${pair(point(outer, 0))} M ${pair(point(inner, 0))} A ${inner} ${inner} 0 1 0 ${pair(point(inner, Math.PI))} A ${inner} ${inner} 0 1 0 ${pair(point(inner, 0))} Z`;
  const radius = Math.min((outer - inner) / 2, inner * Math.sin(Math.min(Math.PI / 2, sweep / 2)));
  const deltaOuter = Math.asin(radius / outer), deltaInner = Math.asin(radius / inner);
  const handle = radius * 4 * (Math.SQRT2 - 1) / 3;
  const tangent = (p: number[], angle: number, distance: number) => [p[0] - Math.sin(angle) * distance, p[1] + Math.cos(angle) * distance];
  const radial = (p: number[], angle: number, distance: number) => [p[0] + Math.cos(angle) * distance, p[1] + Math.sin(angle) * distance];
  const a = point(outer, start + deltaOuter), b = point(outer, high - deltaOuter);
  const c = point(outer - radius, high), d = point(inner + radius, high), e = point(inner, high - deltaInner);
  const f = point(inner, start + deltaInner), g = point(inner + radius, start), h = point(outer - radius, start);
  return `M ${pair(a)} A ${outer} ${outer} 0 ${sweep - 2 * deltaOuter > Math.PI ? 1 : 0} 1 ${pair(b)} C ${pair(tangent(b, high - deltaOuter, handle))} ${pair(radial(c, high, handle))} ${pair(c)} L ${pair(d)} C ${pair(radial(d, high, -handle))} ${pair(tangent(e, high - deltaInner, handle))} ${pair(e)} A ${inner} ${inner} 0 ${sweep - 2 * deltaInner > Math.PI ? 1 : 0} 0 ${pair(f)} C ${pair(tangent(f, start + deltaInner, -handle))} ${pair(radial(g, start, -handle))} ${pair(g)} L ${pair(h)} C ${pair(radial(h, start, handle))} ${pair(tangent(a, start + deltaOuter, -handle))} ${pair(a)} Z`;
}
