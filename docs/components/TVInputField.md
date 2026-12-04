# TVInputField — v1

React browser component from FDS.Components.TV node 8554:697, exported by `@mds/react`.

Focus appearance, outline, background and floating label retain their authored 150 ms transition. The component remains a controlled native input by default: pass `value`, `onChange`, `label`, and normal input props, including `ref`, `disabled`, `type` and accessibility attributes.

For TV on-screen input, use the [v1 keyboard form API](./TVKeyboardForm.md). `useTVKeyboardForm().getInputProps(id)` sets up the field, so the prototype does not need to implement caret or selection wiring.

The field owns these OSK-facing props:

| Prop | Behavior |
| --- | --- |
| `keyboardControlled` | Native input becomes read-only with inputMode none; native caret is hidden and pointer presses cannot move it |
| `editing` | Retains visual focus and displays a mirrored blinking caret while the OSK owns DOM focus |
| `selection` | Synchronizes the native input selection range using UTF-16 offsets |
| `caretPosition` | Places the mirrored caret and keeps it horizontally in view |
| `type="password"` | Masks mirrored content as well as the native input |

The controller enables `editing` only for the active field while OSK is open. On dismissal the caret disappears immediately; the focused outline may remain. A disabled field cannot receive focus or enter the form's Submit sequence.

The field does not choose the next field, submit an application form, validate values, store data, or render an OSK. These belong to the controller or host as described in the shared contract. Physical TV/native platform validation remains pending.
