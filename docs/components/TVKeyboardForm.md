# TV input and on-screen keyboard — v1

Use this contract when building prototypes with `@mds/react`. The components remain separate; use the shared controller rather than copying event handlers from Storybook. No onboarding prototype has been modified.

## Responsibilities

| API | Owns |
| --- | --- |
| `TVInputField` | Label and focus appearance, native input semantics, selection, OSK-only caret, scrolling the caret into view, masked password display |
| `TVOnScreenKeyboard` | Characters, symbols, domain insertion, grapheme editing, D-pad navigation, key feedback, Backspace hold, Submit and dismissal events |
| `useTVKeyboardForm` | Active field, per-field selection, opening, focus containment, sequential Submit, completion and Back focus restoration |
| `TVKeyboardPanel` | 400 ms slide, clipping without scroll jumps, hidden controls made inert, reduced-motion behavior |
| Prototype | Values, field order, validation, completion destination, remote Back mapping and surrounding layout |

## Ready-to-use example

```tsx
import { useRef, useState } from 'react';
import {
  TVButton, TVInputField, TVKeyboardPanel,
  TVOnScreenKeyboard, useTVKeyboardForm,
} from '@mds/react';
import '@mds/react/styles.css';

export function AccountForm() {
  const [values, setValues] = useState({ email: '', password: '' });
  const continueButton = useRef<HTMLButtonElement>(null);
  const form = useTVKeyboardForm({
    fields: [
      { id: 'email', value: values.email },
      { id: 'password', value: values.password, domainSuggestions: [] },
    ],
    onChange: (id, value) => setValues(current => ({ ...current, [id]: value })),
    completionFocusRef: continueButton,
    dismissKeys: ['Escape', 'BrowserBack', 'b', 'B'],
    onComplete: finalValues => { /* values are ready for prototype navigation */ },
  });

  return <div {...form.scopeProps}>
    <TVInputField {...form.getInputProps('email')} label="Email" />
    <TVInputField {...form.getInputProps('password')} label="Password" type="password" />
    <TVKeyboardPanel open={form.open}>
      <TVOnScreenKeyboard {...form.keyboardProps} key={form.keyboardKey} />
    </TVKeyboardPanel>
    <TVButton ref={continueButton} label="Continue" />
  </div>;
}
```

Load Plus Jakarta Sans weights 400, 500 and 600 in the host. Use stable unique field IDs, and keep the scope around the fields, OSK and completion control. The host controls positioning and viewport layout. `TVKeyboardPanel` reserves the keyboard's 422 px height while closed; use a positioned host wrapper if the prototype needs an overlay. Keep the OSK mounted while sliding closed.

## Interaction contract

1. Focus a field, then Enter opens OSK. `openField(id)` is available for host navigation. Initial keyboard focus is Q. Mouse activation of OSK keys is ignored.
2. Only the active field displays a caret while OSK is open. With OSK closed, a field may retain its focused appearance, but no caret is shown. Other fields retain their values and display normally.
3. Submit advances to the next enabled field in array order without closing, sliding or remounting the panel. The keyboard resets to alphabet/Q via `key={form.keyboardKey}`. Every field keeps its own value and selection. Per-field domain suggestions can differ; use `[]` for no suggestions.
4. Submit on the final enabled field closes OSK, keeps all values and calls `onComplete(values)`. Focus moves to `completionFocusRef`. Always provide that ref to move beyond the form; if omitted, focus returns to the final field. Submit keeps the arrow icon on every field.
5. Back dismisses OSK and returns focus to the active field. Reopen with Enter to continue at its saved caret. Leaving the scope closes OSK. The controller contains Tab while OSK is open; the raw keyboard alone does not trap Tab.
6. `onFieldSubmit(id, value)` can return `false` to block advancement for validation. Rendering errors and application submission remain the prototype's responsibility. Disabled fields are skipped.

The controller supports one or more fields using the same API. Do not nest separate controllers around fields that should share one OSK. Keep IDs stable between renders. Use the returned input props and keyboard props together; manually overriding their event handlers requires composing the original handler too.

## API notes

- `fields`: ordered `{ id, value, disabled?, domainSuggestions? }[]`; values are controlled by the host.
- `onChange(id, value, selection)`: update host values immediately. The selection uses UTF-16 offsets, like DOM input APIs.
- `initialFieldId`, `initiallyOpen`: initial state only. For later changes use `openField(id)` or `dismiss()`.
- `onDismiss(id)`, `onFieldSubmit(id, value)`, `onComplete(values)`: optional lifecycle hooks.
- `completionFocusRef`: explicit final focus destination; pass a focusable, mounted, enabled element.
- `dismissKeys`: defaults to Escape and BrowserBack. B/b are a desktop remote simulation configured by the prototype; the on-screen b still types b.
- `getInputProps(id)`: binds native ref, value, selection, Enter/Back behavior and editing appearance. Supply the label and optional HTML type yourself. For email entry use `type="text"` so browser selection APIs are available.
- `TVInputField.keyboardControlled`: hides the native caret and disables native text entry/software keyboard. `editing` enables visual focus and the synthetic caret; `selection` synchronizes the native range; `caretPosition` controls the visible caret. Outside OSK use, native input behavior is unchanged.
- Password mirror text is masked; the actual input has `type="password"`. Values stay in the host and are not logged or submitted by these components.

## Verification and scope

Storybook: **TV → Components → On Screen Keyboard → Multiple Fields**. Existing single-field, selected-range, disabled and reduced-motion stories remain available. Browser regressions cover handoff without closing, final focus, masked passwords, Back/reopening, independent values/carets and the existing OSK behavior. The machine-readable release status is in `TVOnScreenKeyboard.status.json`.

v1 is for React browser prototypes with keyboard/remote event mapping. Physical TV hardware and native Android/iOS keyboards remain separate validation work. The symbols page remains a documented implementation addition. Prototype integration is performed only when separately requested.
