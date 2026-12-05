# TVSpinner

Motion fidelity correction: Figma animates **Arc Start and Arc Sweep as well as rotation**. MCP's generated motion snippets omit the angle tracks, so rotation-only SVG animation is incomplete. The runtime now drives the native angle data and both rotations from one six-second clock. Arc Start was recovered from the Motion UI; unwrapped end angles and exact keyframe times were read from the source tracks. Regression tests compare both sizes with twelve frames of Figma's native video export.

Reusable React TV loading indicator from FDS.Components.TV [Spinning Loader, 8575:630](https://www.figma.com/design/VcHiHVsMNbOJF3SkXeBbbw?node-id=8575-630).

```tsx
import { TVSpinner } from '@mds/react';
import '@mds/react/styles.css';

<TVSpinner size="large" label="Loading content" />
<TVSpinner size="medium" label="Загрузка" />
```

`size` is `large` (172 × 172 px, default) or `medium` (72 × 72 px). The gray Back uses its original SVG at native dimensions. Color Front uses the native rounded annular geometry and gradient so the angle can change; the original front SVG is retained for the static reduced-motion pose. The gray Back rotates 360° and Color Front rotates 1440° on a shared, linear, looping 6000 ms timeline, centered on the component. Angle interpolation uses Figma's cubic-bezier `(0.5, 0, 0.5, 1)`.

| Time (seconds) | Arc Start (degrees, unwrapped) | End angle (radians, unwrapped) |
| --- | --- | --- |
| 0 | 0 | 0.18849551677703857 |
| 1.855877 | 0 | 3.3929200172424316 |
| 3.223194 | 180 | 3.4054858684539795 |
| 4.713082 | 180 | 6.622478485107422 |
| 6 | 358 (shown as −2° in Figma) | 6.436774253845215 |

Sweep is the end angle minus Arc Start; both edges move independently. Preserve the source's final values instead of rounding them to a fabricated seamless pose. [Six-phase visual comparison](./assets/tv-spinner-motion-comparison.png): native Figma frames above, browser frames below. Tests allow one browser frame, video compression and antialiasing; this is not a claim of identical renderer pixels.

The default accessible label is `Loading`. Localize it through `label`. The component is a non-focusable polite status; it does not move focus or intercept remote input. Use `decorative` when a surrounding element already announces loading. Set `aria-busy` on the content being loaded. Render the spinner only while loading and unmount it when content is ready; the component does not fetch data or choose navigation destinations.

Reduced motion shows the static Figma starting pose. Changing size preserves each variant's authored geometry. Unmounting stops the animation. No text, background surface or loading overlay is added by the component; the prototype owns its placement.

Storybook: **TV → Components → Spinner Loader**. Large, Medium, Both Sizes, Decorative and Loading Lifecycle stories use the existing black/white/colorful/moving-background selector. Use the browser's reduced-motion preference to inspect the static variant. `@mds/react` is a workspace package; prototypes should follow the repository's package setup rather than copying this implementation.
