# Migration and connection coverage

## Email screen components

`TVInputField` is implemented from TV motion frame 8554:697. The first 7.5% of its 2000 ms timeline is the 150 ms Default-to-Focused transition: border 0 → 4 px, background rgba(255,255,255,.12) → transparent, easing [.5,0,.5,1]; label scale 1.5 → 1, x 14.5 → 0, y 18 → 0 with linear easing. Actual focus drives that transition and blur reverses it; the reference's looping preview is not replayed repeatedly while focused. A nonempty value keeps the label raised. The actual HTML input supplies the caret and email keyboard hint. Reduced motion uses static states.

`TVCheckbox` composes the original 36 × 36 checked SVG from Email Screen 72:58 / Checkbox Item 97:227 with a native controlled checkbox. Unchecked and keyboard-focus visuals are implementation additions. Both components are exported from @mds/react and used by the Onboarding consumer, without duplicated component implementations. No native Android Gboard implementation or TV-device validation is claimed.

## Navigation Hint

`NavigationHint` implements the Navigation Hint component (104:406), inspected through its instance [104:472](https://www.figma.com/design/zJgkYxTURYMKRkXpZ5YWMB?node-id=104-472). Motion is scoped to the two chevrons of that instance. This design source is the prototype file, not the TV library. Both original 42 × 42 SVG assets are preserved in `packages/icons/assets/tv-explore-chevron-*.svg`. The 32 × 32 icon slot keeps the authored -5 px horizontal offsets and -10 px upper-chevron offset. Text is Plus Jakarta Sans Regular 24/36, secondary inverse #e5e5e5, with a 10 px gap. Exact staggered opacity/translation keyframes and linear easing are retained. The coordinated 2-second timeline is followed by a user-requested 3-second hold, repeating every 5 seconds. Reduced motion renders the initial pose without animation. The component is informational and not focusable. Code Connect and physical TV validation are not claimed.

## Library registration

Storybook separates Foundations, Web, App, and TV. Existing component story IDs remain stable. App playback controls and Icon Button are React browser previews; they do not imply React Native coverage. The native Button is documented separately on App / Overview. TV Button is implemented in React; physical TV validation and remote-navigation integration are pending. Platform overview links are read from libraries.json.

Five user-provided Figma files are registered in libraries.json. This is an explicit source manifest, not a global file-to-repository sync.

| Area | Initial coverage | Pending |
| --- | --- | --- |
| Foundations | Light-mode semantic colors, spacing, radii, and text styles used by Button | Full collection export, primitive/semantic alias graph, other text styles, layout, border system, and other modes |
| Iconography | 870 original SVG exports from the Icons page, with 16, 24, and 32 px variants in the reference site and Icon Button picker | Code Connect templates; pictograms and illustrations |
| Web | Button: both sizes, all four variants, default/hover/pressed/loading; platform focus and disabled behavior | Alert, Button Pill, Button Icon, Button Group, Button Group Pill, Checkbox, Help Text, Input, Radio, Row, standalone Spinner |
| App | Button: both sizes, all four variants, default/pressed/loading; native press and disabled behavior | Alert, Button Pill, Button Icon, Button Group, Button Group Pill, Checkbox, Help Text, Input, Row, Radio, standalone Spinner, Sticky Button, System |
| TV | Button 8518:1276: Default, Focused, Pressed, Disabled in React; local Plus Jakarta Sans Medium | Other components, physical TV validation, directional navigation and device-specific remote integration |

## TV Button

Source: [TV Button 8518:1276](https://www.figma.com/design/VcHiHVsMNbOJF3SkXeBbbw?node-id=8518-1276). Implemented as `TVButton` in `packages/react/src/tv/TVButton.tsx`, separately from Web Button. Design context and screenshot specify 70 px height, 32 px horizontal padding, 6 px radius, Plus Jakarta Sans Medium 28 px, translucent default fill, focused gradient, 34% black pressed overlay, and disabled 35% opacity with an inside 2 px white stroke. No image or SVG assets occur in this component. Figma values are recorded in the TV Button token group; the inverse text color reuses the existing semantic token. Native button focus, Enter/Space activation, and disabled semantics drive runtime states. Static Storybook swatches show all four authored states without adding a public state prop. No TV Code Connect mapping or device validation is claimed.

## Initial approved Code Connect targets

| Figma target | Source | Template |
| --- | --- | --- |
| [Web Button, 475:66](https://www.figma.com/design/fSby1O6rPTvFRZkdN6ie6I?node-id=475-66) | packages/react/src/Button.tsx | figma/web/Button.figma.ts |
| [App Button, 578:113](https://www.figma.com/design/Gteyfh2uDgJ4phtbEIy85X?node-id=578-113) | packages/react-native/src/Button.tsx | figma/app/Button.figma.ts |

Figma rejected publication of both connections because the libraries require an Organization or Enterprise plan. Templates parse successfully, but no live Code Connect mapping was created. Exact results are recorded in connections.json. Foundations values are integrated through tokens; Code Connect is used for implemented components, not arbitrary whole-file links.

## Provenance and verification

- Initial token values were read through Figma variable definitions on Web Button 475:66 and App Button 578:113. The collection wrapper on Foundations 14:59 did not expose values through the variable-read tool; this is not recorded as a full Foundations export.
- Original Plus SVG is from Iconography node 444:5252. Spinner SVGs are exact exports returned for each platform Button's nested Spinner variants.
- Asset files remain local; no temporary Figma URL is referenced at runtime.
- Web checks cover default geometry (84 x 48 within font rounding), small height 32, background states, focus, keyboard activation, loading semantics, and successful SVG rendering.
- React Native is type-checked. Device rendering, touch target review, screen reader testing, and Android typography comparison remain pending.
- Initial packages have only the inspected light-mode values. Do not advertise dark mode or full library migration.

## Playback control

React PlayPause implements App component 6526:510 with all three sizes and six original SVG assets. Motion from 6529:65 uses the 200 ms timeline once per toggle, reversing for Pause to Play. Reduced motion snaps to the endpoint. No new Code Connect publication or React Native implementation is claimed.

## Play/Pause Code Connect

`figma/app/PlayPause.figma.ts` maps App library component 6526:510 to the implemented React `PlayPause`. All exposed Figma properties are covered: Size (XSmall, Small, Large) and State (Play, Pause). The snippet initializes media state and supplies the required update callback. The template parses and type-checks successfully.

Figma rejected publication because this library requires an Organization or Enterprise plan. This template is prepared, but no live mapping exists. Code Connect maps component properties to usage examples; it does not continuously synchronize styling, tokens, SVG assets, or animation from Figma into source files. Those implementation values must be updated explicitly from inspected design and motion context.

## Rewind

React Rewind implements App component 6528:555 in both sizes and directions with the four original SVG assets. Each activation plays one 400 ms cycle from 6529:43. The backward variant mirrors the authored clockwise rotation. Reduced motion skips the animation.

TV Button activation feedback: an instant press and 150 ms release animate the background overlay without dimming the label. Durations are shared tokens. Focus is retained, repeated activation cancels and restarts feedback, and reduced motion skips the animation. This timing is an explicit product behavior requested after the Figma implementation.

TV Button key holds activate on the first Enter/Space keydown only. Auto-repeat and native keyup activation are suppressed; the 150 ms feedback completes while the key remains held. Releasing and pressing again produces a new activation. Blur resets held-key tracking.

Current TV Button motion: 100 ms focus fade in/out; 100 ms press and 150 ms release; scale 100% to 98% to 100% over 200 ms total. Held keys still activate once. Reduced motion skips fades and scaling.

## TVSpinner

TV Spinner Loader 8575:630 is implemented as `TVSpinner` in `@mds/react`. Both sizes preserve the authored geometry and six-second coordinated motion. The animated front now includes native Arc Start/Arc Sweep tracks omitted by MCP codegen; the original back SVG and static front SVG remain intact. Twelve native video reference frames cover both sizes. Storybook includes size, decorative and loading lifecycle cases. Usage and verification live in `docs/components/TVSpinner.md` and its status JSON; physical TV verification remains pending.

## TVOnScreenKeyboard

React implementation of TV component 8568:270, Android TV OSK. Source assets, dimensions, and colors are preserved in the component and tvOnScreenKeyboard tokens. Storybook includes focused, selected-range, prefilled, disabled, shifted, symbols, and empty-suggestions cases. The behavior contract is maintained in [TVOnScreenKeyboard.md](../docs/components/TVOnScreenKeyboard.md), with verification and integration status in [TVOnScreenKeyboard.status.json](../docs/components/TVOnScreenKeyboard.status.json). Physical TV verification and onboarding integration are pending separate work.

TV input/OSK browser contract v1: separate TVInputField and TVOnScreenKeyboard components compose through useTVKeyboardForm and TVKeyboardPanel. Sequential Submit, final focus, independent values/carets and password masking are documented in docs/components/TVKeyboardForm.md and verified in the Multiple Fields story. Physical-TV validation and onboarding integration remain separate.
