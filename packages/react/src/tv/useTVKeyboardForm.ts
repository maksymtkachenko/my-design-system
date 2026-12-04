import { useLayoutEffect, useRef, useState } from 'react';
import type { FocusEvent, RefObject } from 'react';
import type { TVInputFieldProps } from './TVInputField.js';
import type { TVKeyboardSelection, TVOnScreenKeyboardProps } from './TVOnScreenKeyboard.js';

export interface TVKeyboardFormField {
  /** Stable ID; array order defines the Submit sequence. */
  id: string;
  value: string;
  disabled?: boolean;
  domainSuggestions?: readonly string[];
}

export interface TVKeyboardFormOptions {
  fields: readonly TVKeyboardFormField[];
  onChange: (id: string, value: string, selection: TVKeyboardSelection) => void;
  /** Return false to keep editing this field (for example, a validation error). */
  onFieldSubmit?: (id: string, value: string) => boolean | void;
  onComplete?: (values: Readonly<Record<string, string>>) => void;
  onDismiss?: (id: string) => void;
  completionFocusRef?: RefObject<HTMLElement | null>;
  initialFieldId?: string;
  initiallyOpen?: boolean;
  /** Map remote Back at the host boundary; default Escape and BrowserBack. */
  dismissKeys?: readonly string[];
}

/** Coordinates separate controlled fields and one OSK. Owns no application values. */
export function useTVKeyboardForm(options: TVKeyboardFormOptions) {
  const { fields, onChange, onFieldSubmit, onComplete, onDismiss, completionFocusRef,
    dismissKeys = ['Escape', 'BrowserBack'] } = options;
  const enabled = fields.filter(field => !field.disabled);
  const [activeFieldId, setActiveFieldId] = useState(options.initialFieldId ?? enabled[0]?.id ?? '');
  const [open, setOpen] = useState(Boolean(options.initiallyOpen));
  const [selections, setSelections] = useState<Record<string, TVKeyboardSelection>>({});
  const inputs = useRef(new Map<string, HTMLInputElement>());
  const keyboard = useRef<HTMLDivElement>(null);
  const scope = useRef<HTMLDivElement>(null);
  const activeField = fields.find(field => field.id === activeFieldId && !field.disabled);
  const focusKeyboard = () => keyboard.current?.querySelector<HTMLButtonElement>('button[data-key="key-0-0"]')?.focus({ preventScroll: true });

  useLayoutEffect(() => {
    if (open && activeField) focusKeyboard();
    if (!activeField) setOpen(false);
  }, [open, activeFieldId, Boolean(activeField)]);

  const setSelection = (id: string, selection: TVKeyboardSelection) => {
    setSelections(current => current[id]?.start === selection.start && current[id]?.end === selection.end
      ? current : { ...current, [id]: selection });
  };
  const dismiss = () => {
    setOpen(false);
    inputs.current.get(activeFieldId)?.focus({ preventScroll: true });
    onDismiss?.(activeFieldId);
  };
  const openField = (id: string) => {
    if (!fields.some(field => field.id === id && !field.disabled)) return;
    setActiveFieldId(id);
    setOpen(true);
    if (id === activeFieldId && open) focusKeyboard();
  };
  const submit = (value: string) => {
    if (!activeField || onFieldSubmit?.(activeFieldId, value) === false) return;
    const next = enabled[enabled.findIndex(field => field.id === activeFieldId) + 1];
    if (next) {
      setActiveFieldId(next.id);
      // OSK remains mounted and visible. The next field owns the editing session.
      setOpen(true);
    } else {
      setOpen(false);
      const destination = completionFocusRef?.current ?? inputs.current.get(activeFieldId);
      destination?.focus({ preventScroll: true });
      onComplete?.(Object.fromEntries(fields.map(field => [field.id, field.id === activeFieldId ? value : field.value])));
    }
  };

  const getInputProps = (id: string): Omit<TVInputFieldProps, 'label'> => {
    const field = fields.find(item => item.id === id);
    if (!field) throw new Error(`Unknown TV keyboard field: ${id}`);
    const selection = selections[id] ?? { start: field.value.length, end: field.value.length };
    return {
      id, value: field.value, disabled: field.disabled, keyboardControlled: true,
      ref: element => { if (element) inputs.current.set(id, element); else inputs.current.delete(id); },
      editing: open && activeFieldId === id, selection, caretPosition: selection.end,
      onFocus: () => setActiveFieldId(id),
      onKeyDown: event => {
        if (event.key === 'Enter') { event.preventDefault(); if (!event.repeat) openField(id); }
        else if (dismissKeys.includes(event.key)) {
          event.preventDefault(); event.stopPropagation();
          if (open) dismiss(); else event.currentTarget.blur();
        }
      },
      onSelect: event => setSelection(id, { start: event.currentTarget.selectionStart ?? selection.start,
        end: event.currentTarget.selectionEnd ?? selection.end }),
    };
  };

  const keyboardProps: TVOnScreenKeyboardProps = {
    ref: keyboard, value: activeField?.value ?? '', selection: selections[activeFieldId],
    // This controller owns the focus handoff in its layout effect; avoid a second passive autofocus.
    disabled: !open || !activeField, autoFocus: false, dismissKeys,
    domainSuggestions: activeField?.domainSuggestions,
    onChange: (value, selection) => { setSelection(activeFieldId, selection); onChange(activeFieldId, value, selection); },
    onSelectionChange: selection => setSelection(activeFieldId, selection),
    onSubmit: submit, onDismiss: dismiss,
    onKeyDown: event => { if (event.key === 'Tab') event.preventDefault(); },
  };
  const scopeProps = {
    ref: scope,
    onBlur: (event: FocusEvent<HTMLDivElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    },
  };
  return { open, activeFieldId, getInputProps, keyboardProps, scopeProps, openField, dismiss,
    /** Use as React key to reset Shift/symbol mode and held-key timers on field handoff. */
    keyboardKey: activeFieldId };
}
