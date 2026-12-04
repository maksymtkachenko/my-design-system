# TVOnScreenKeyboard

Browser-based TV email keyboard from [FDS.Components.TV, Android TV OSK, node 8568:270](https://www.figma.com/design/VcHiHVsMNbOJF3SkXeBbbw?node-id=8568-270).

## Implementation status

React component exported by `@mds/react`, developed independently in Storybook under **TV → Components → On Screen Keyboard**. Machine-readable verification and integration status lives beside this file in `TVOnScreenKeyboard.status.json`.

The v1 reusable multi-field integration API is documented in [TVKeyboardForm.md](./TVKeyboardForm.md). Use `useTVKeyboardForm` with `TVInputField`, `TVOnScreenKeyboard` and `TVKeyboardPanel` for prototypes.

The onboarding prototype is outside this implementation scope. Integration requires a separate request. Native Android IME/Gboard, TV firmware event adapters, and physical-device validation remain pending.

## Authored visual contract

- 738 × 422 px panel, comprising an 82 px suggestion bar and 340 px keyboard body.
- Three email suggestions, in the authored order: `@gmail.com`, `@ymail.com`, `@hotmail.com`.
- Three rows of ten keys. Alphabet rows are `qwertyuiop`, `asdfghjkl@`, and Shift / `zxcvbnm.` / Backspace.
- Default keys are 58 × 66 px with 8 px radius, 12 px gaps, and Plus Jakarta Sans SemiBold 32 px / 44.8 px. Suggestions use Medium 22 px / 30 px.
- Action row is Symbols, Cursor Left, Cursor Right, Space, Hyphen, Underscore, Submit. Space is 198 px wide; Submit is 127 px wide.
- All key families support Default, Focused and Pressed appearances. Focus uses a light surface, dark content, enlargement and shadow; pressing shrinks the focused key and releasing restores it. Letters scale to 64/58 on focus and 54/58 when pressed; suggestions use 1.08 and 0.9531; special keys use 1.172414 and 54/58. These differences follow the authored variants.
- Special keys use the updated six 36 × 36 px Figma icon assets as CSS masks, preserving the original artwork while allowing state-dependent color. Their backgrounds are rendered separately, including the blue-gray Submit default. The Figma special-key variants named `Variant2` and `State3` correspond visually to Focused and Pressed. Backspace uses the shared special-key treatment to satisfy consistent interaction across every action key.
- Geometry and keyboard colors are recorded in `packages/tokens/tokens.json`, under `tvOnScreenKeyboard`. Consumer apps load Plus Jakarta Sans at weights 500 and 600 and import `@mds/react/styles.css`.

## Interaction contract

The following behavior supplements the static Figma component and is the repository's behavior specification.

### Focus and activation

- Default ↔ Focused ↔ Pressed transitions animate scale, surface color, content color and shadow over 50 ms with ease-in-out, including interrupted transitions. All key families share this timing. Reduced motion disables these transitions.
- Each Enter/Space tap runs a complete 100 ms feedback cycle: 50 ms Focused → Pressed, then 50 ms Pressed → Focused. Key release does not shorten the cycle, and holding the key does not keep it pressed or repeat insertion. Physical character auto-repeat is suppressed; arrow navigation can still repeat. Backspace is the exception: delete once immediately, repeat after 400 ms every 120 ms, and clear the entire value at 2 seconds. This applies to Enter/Space on the Backspace key and physical Backspace. Release, focus change, window blur, disabling or unmounting cancels deletion. Each deletion uses the same smooth 50 ms press and 50 ms release feedback.

- One enabled key participates in Tab navigation. Initial entry lands on `q`. `autoFocus` defaults to false and opts into initial focus on `q` when true.
- Left and Right wrap at either edge within the current row, including suggestions and actions.
- Up/Down select the nearest key in the adjacent row using its horizontal bounds. The preferred horizontal position is retained through wide keys, so moving down to Space and back up restores the same column. Empty suggestion rows are skipped. Up wraps from the top row to the bottom; Down wraps from the bottom row to the top, preserving the preferred horizontal position.
- Enter or Space activates the focused key once per physical press. Held activation keys and native synthesized clicks are suppressed. Directional auto-repeat remains available. Mouse, touch, and click activation are ignored. Pointer presses do not move keyboard focus. Keyboard events activate keys directly.
- Focus stays within the keyboard during edits. Tab and Shift+Tab leave the group normally. Changing alphabet/symbol page preserves the focused slot.
- Icon keys and suggestion chips receive accessible focus treatments. Disabled appearance and Shift's active indicator are implementation additions. Disabled keys cannot receive focus or emit actions.
- Key feedback and panel motion follow the explicit interaction timings requested for the browser implementation.

### Editing

- `value` is controlled by the consumer. `onChange(nextValue, nextSelection)` fires for actual value changes. The component performs no email validation or submission side effect.
- `selection` contains UTF-16 offsets matching HTML input selection APIs. When supplied, update it through `onSelectionChange` and `onChange`. Without a controlled selection, the keyboard tracks its caret and resets it to the end when an external replacement value arrives.
- Character, Space, Hyphen, and Underscore keys replace the selected range or insert at the caret.
- Backspace deletes the selected range or the previous grapheme. Cursor Left/Right move the caret one grapheme and collapse a selection toward that direction. Grapheme-aware editing uses `Intl.Segmenter`, with a Unicode code-point fallback on older engines.
- Physical character keys, Backspace, Delete, Home, and End work while a keyboard key is focused. D-pad arrow keys navigate focus; the on-screen cursor keys edit the caret. Space activates the focused key; use the on-screen Space key to insert a space. Modified shortcuts and IME composition are left to the browser.
- Shift toggles one-shot uppercase. Inserting the next alphabet-page character resets it. Space preserves Shift. No Caps Lock behavior is specified.
- The Symbols key switches to a proposed numbers/symbols page. Its rows are `1234567890`, `!@#$%^&*()`, and an alphabet-return key, eight punctuation keys (plus, equals, slash, backslash, colon, semicolon, apostrophe, quotation mark), and Backspace. Both ABC keys return to letters. This page's content is an implementation addition pending design approval.
- Choosing a domain replaces everything from the first `@` onward, or appends the domain when no `@` exists. The local part is preserved and the caret moves immediately before the @, so subsequent typing extends the local part while preserving the domain. Suggestions are also available for empty values; validation belongs to the consumer.
- Custom domain suggestions are supported. An empty list retains the authored bar height and removes its focus targets. Additional suggestions scroll horizontally.
- Submit calls `onSubmit(value)`. Keys listed in `dismissKeys` call `onDismiss` when provided. Defaults are Escape and BrowserBack. A dismissal key takes precedence over physical character entry, and held repeats are suppressed. The consumer owns visibility, validation, focus restoration, and remote-specific event normalization.

## Storybook preview

The preview uses TVInputField with an Email label as a read-only display of the controlled value. Initially the OSK is closed. The focused field shows no caret while OSK is closed or dismissed; its native caret is hidden. The mirrored blinking caret exists only while OSK is open. Clicking within a preview enters its TV editing session, hides the mouse cursor in that preview, and immediately focuses the field. Keyboard Tab entry also activates the session.

Enter from the field opens the OSK with a 400 ms upward slide from the bottom of its viewport and initial focus on Q. The field keeps its focused appearance, raised label, and a blinking caret at the current text position while OSK keys own DOM focus. Arrows stay inside the keyboard and Tab is contained during the open session. `useTVKeyboardForm` owns the shared lifecycle; `TVKeyboardPanel` owns the slide; the keyboard remains a controlled editing component. The Multiple Fields story demonstrates sequential Submit without closing between fields.

B (uppercase or lowercase), Escape, or Submit closes the preview keyboard with a 400 ms downward slide and returns focus to the field. Reopening starts at Q. Storybook configures `dismissKeys` as Escape, BrowserBack, b, and B to simulate a remote Back button. Activating the on-screen b key with Enter still inserts b. Escape from the closed field ends the session and restores the pointer. Clicking outside or moving focus outside the preview also ends the session. The component emits a dismissal request; the host owns visibility and the slide animation. Future prototype integration can provide its remote Back key through `dismissKeys` and use the same `onDismiss` contract. Reduced motion switches the panel immediately and shows a static caret. Storybook Controls remain available for development.

## React usage

Opening focus uses `preventScroll` and the preview dock uses `overflow: clip` so focusing Q cannot scroll the translating panel. The 400 ms slide uses transform only; closing keeps the same motion.

```tsx
import { useState } from 'react';
import { TVOnScreenKeyboard } from '@mds/react';
import '@mds/react/styles.css';

export function EmailKeyboard() {
  const [value, setValue] = useState('');
  return <TVOnScreenKeyboard
    value={value}
    onChange={nextValue => setValue(nextValue)}
    onSubmit={email => console.log(email)}
  />;
}
```

## Maintenance

Update this specification, the status JSON, relevant Storybook stories, and focused regression tests together when behavior changes. Record Figma node changes and rerun the repository checks before marking browser verification passed. Record physical-TV verification separately from browser verification.
