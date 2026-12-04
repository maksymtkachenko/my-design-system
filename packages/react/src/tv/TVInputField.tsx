import { useId, useLayoutEffect, useRef, useState } from 'react';
import type { ComponentPropsWithRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { tokens } from '@mds/tokens';
import type { TVKeyboardSelection } from './tvOnScreenKeyboardModel.js';

export interface TVInputFieldProps extends Omit<ComponentPropsWithRef<'input'>, 'size' | 'placeholder' | 'value' | 'defaultValue'> {
  label: string;
  value: string;
  /** Keep the field visually focused while a companion OSK owns DOM focus. */
  editing?: boolean;
  /** UTF-16 position of the visible caret during an OSK editing session. */
  caretPosition?: number;
  /** OSK owns editing: read-only native input, no software keyboard or native caret. */
  keyboardControlled?: boolean;
  selection?: TVKeyboardSelection;
}

/** Focus motion from Figma 8554:697; the transition occupies its first 150 ms. */
export function TVInputField({ label, id, className = '', value, editing = false, caretPosition = value.length,
  keyboardControlled = false, selection, ref, type = 'text', onFocus, onBlur, onPointerDown, onMouseDown, ...props }: TVInputFieldProps) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const [focused, setFocused] = useState(false);
  const reducedMotion = useReducedMotion();
  const visualFocus = focused || editing;
  const raised = visualFocus || String(value ?? '').length > 0;
  const mirror = useRef<HTMLDivElement>(null);
  const caret = useRef<HTMLSpanElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const displayValue = type === 'password' ? '•'.repeat(value.length) : value;
  const position = Math.max(0, Math.min(value.length, caretPosition));
  useLayoutEffect(() => {
    if (selection && input.current && ['text', 'search', 'tel', 'url', 'password'].includes(type)) {
      input.current.setSelectionRange(selection.start, selection.end);
    }
  }, [value, selection?.start, selection?.end, type]);
  useLayoutEffect(() => {
    const viewport = mirror.current;
    const marker = caret.current;
    if (!viewport || !marker) return;
    if (marker.offsetLeft < viewport.scrollLeft) viewport.scrollLeft = marker.offsetLeft;
    else if (marker.offsetLeft + 2 > viewport.scrollLeft + viewport.clientWidth) {
      viewport.scrollLeft = marker.offsetLeft + 2 - viewport.clientWidth;
    }
  }, [value, position, editing]);
  const duration = parseFloat(tokens.tvInputField.focusDuration) / 1000;
  const surface = { borderWidth: visualFocus ? tokens.tvInputField.focusBorder : 0, background: visualFocus ? tokens.tvInputField.backgroundFocused : tokens.tvInputField.backgroundDefault };
  const labelPosition = { scale: raised ? 1 : 1.5, x: raised ? 0 : 14.5, y: raised ? 0 : 18 };
  return <div className={`mds-tv-input-field ${className}`.trim()} data-focused={visualFocus} data-editing={editing} data-keyboard-controlled={keyboardControlled} data-node-id="8554:697">
    <motion.div key={`surface-${!!reducedMotion}`} className="mds-tv-input-field__surface" aria-hidden="true" data-node-id="8554:698"
      style={reducedMotion ? surface : undefined} initial={false} animate={reducedMotion ? undefined : surface}
      transition={{ duration, ease: [0.5, 0, 0.5, 1] }} />
    <motion.label key={`label-${!!reducedMotion}`} className="mds-tv-input-field__label" htmlFor={inputId} data-node-id="8554:700"
      style={{ transformOrigin: '50% 50%', ...(reducedMotion ? labelPosition : {}) }} initial={false}
      animate={reducedMotion ? undefined : labelPosition}
      transition={{ duration, ease: 'linear' }}>{label}</motion.label>
    <input {...props} ref={element => {
      input.current = element;
      if (typeof ref === 'function') return ref(element);
      if (ref) ref.current = element;
    }} id={inputId} type={type} value={value} className="mds-tv-input-field__input"
      readOnly={keyboardControlled || props.readOnly} inputMode={keyboardControlled ? 'none' : props.inputMode}
      onPointerDown={event => { if (keyboardControlled) event.preventDefault(); onPointerDown?.(event); }}
      onMouseDown={event => { if (keyboardControlled) event.preventDefault(); onMouseDown?.(event); }}
      onFocus={event => { setFocused(true); onFocus?.(event); }}
      onBlur={event => { setFocused(false); onBlur?.(event); }} />
    {editing && <div ref={mirror} className="mds-tv-input-field__mirror" aria-hidden="true">
      {displayValue.slice(0, position)}<span ref={caret} className="mds-tv-input-field__caret" />{displayValue.slice(position)}
    </div>}
  </div>;
}
