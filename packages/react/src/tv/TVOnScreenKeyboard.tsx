import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, HTMLAttributes, KeyboardEvent, Ref } from 'react';
import { assets } from '@mds/icons';
import { tokens } from '@mds/tokens';
import {
  applyKeyboardDomain, deleteKeyboardText, insertKeyboardText, moveKeyboardCursor,
  normalizeKeyboardSelection,
} from './tvOnScreenKeyboardModel.js';
import type { TVKeyboardEdit, TVKeyboardSelection } from './tvOnScreenKeyboardModel.js';

export type { TVKeyboardSelection } from './tvOnScreenKeyboardModel.js';

export interface TVOnScreenKeyboardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'onChange' | 'onSubmit'> {
  ref?: Ref<HTMLDivElement>;
  value: string;
  onChange: (value: string, selection: TVKeyboardSelection) => void;
  selection?: TVKeyboardSelection;
  onSelectionChange?: (selection: TVKeyboardSelection) => void;
  onSubmit?: (value: string) => void;
  onDismiss?: () => void;
  /** Host-specific Back key mappings, using KeyboardEvent.key values. */
  dismissKeys?: readonly string[];
  domainSuggestions?: readonly string[];
  disabled?: boolean;
  autoFocus?: boolean;
}

type Action = 'insert' | 'domain' | 'shift' | 'mode' | 'left' | 'right' | 'backspace' | 'submit';
interface Key {
  id: string;
  label: string;
  action: Action;
  text?: string;
  asset?: keyof typeof assets;
}

const defaultDomains = ['@gmail.com', '@ymail.com', '@hotmail.com'];
const firstKey = 'key-0-0';
const defaultDismissKeys = ['Escape', 'BrowserBack'];
const alphabet = ['qwertyuiop', 'asdfghjkl@', 'zxcvbnm.'];
// The Figma node supplies the alphabet page. This symbols page is specified in
// docs/components/TVOnScreenKeyboard.md as an implementation addition.
const symbols = ['1234567890', '!@#$%^&*()', '+ = / \\ : ; \' "'.split(' ').join('')];

function characterKeys(characters: string, row: number, startColumn = 0): Key[] {
  return Array.from(characters, (text, index) => ({
    id: `key-${row}-${index + startColumn}`, label: text, text, action: 'insert',
  }));
}

/** Browser TV keyboard from FDS.Components.TV 8568:270. */
export function TVOnScreenKeyboard({
  value, onChange, selection, onSelectionChange, onSubmit, onDismiss, dismissKeys = defaultDismissKeys,
  domainSuggestions = defaultDomains, disabled = false, autoFocus = false,
  className = '', onKeyDown, onKeyUp, onBlur, 'aria-label': label = 'On-screen keyboard', ...props
}: TVOnScreenKeyboardProps) {
  const [uppercase, setUppercase] = useState(false);
  const [symbolsVisible, setSymbolsVisible] = useState(false);
  const [activeKey, setActiveKey] = useState(firstKey);
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const [localEdit, setLocalEdit] = useState<TVKeyboardEdit>(() => ({
    value, selection: normalizeKeyboardSelection(value, selection),
  }));
  const currentSelection = normalizeKeyboardSelection(value,
    selection ?? (localEdit.value === value ? localEdit.selection : undefined));
  const edit = useRef<TVKeyboardEdit>({ value, selection: currentSelection });
  // Controlled hosts (including Storybook Controls) may acknowledge rapid edits in stages.
  // Do not replace the newest edit with an older acknowledgement.
  const pendingEdits = useRef<TVKeyboardEdit[]>([]);
  const receivedValue = useRef(value);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const verticalPosition = useRef<number | null>(null);
  const heldActivationKeys = useRef(new Set<string>());
  const pressTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const deletionHold = useRef<{ key: string; delay: ReturnType<typeof setTimeout>; clear: ReturnType<typeof setTimeout>; repeat?: ReturnType<typeof setInterval> } | null>(null);
  const stopDeletion = () => {
    const hold = deletionHold.current;
    if (!hold) return;
    clearTimeout(hold.delay); clearTimeout(hold.clear); clearInterval(hold.repeat);
    deletionHold.current = null;
  };

  useLayoutEffect(() => {
    const acknowledged = pendingEdits.current.findIndex(next => next.value === value &&
      (!selection || (next.selection.start === selection.start && next.selection.end === selection.end)));
    if (acknowledged >= 0) {
      pendingEdits.current.splice(0, acknowledged + 1);
      receivedValue.current = value;
      return;
    }
    if (pendingEdits.current.length && (value === receivedValue.current || pendingEdits.current.some(next => next.value === value))) return;
    pendingEdits.current = [];
    receivedValue.current = value;
    edit.current = { value, selection: currentSelection };
  }, [value, currentSelection.start, currentSelection.end]);

  const rows = useMemo<Key[][]>(() => {
    const characters = symbolsVisible ? symbols : alphabet.map(row => uppercase ? row.toUpperCase() : row);
    const shift: Key = symbolsVisible
      ? { id: 'shift', label: 'Letters', action: 'mode', text: 'ABC' }
      : { id: 'shift', label: 'Shift', action: 'shift', asset: 'tv-keyboard-icon-shift' };
    return [
      domainSuggestions.map((domain, index) => ({ id: `domain-${index}`, label: domain, text: domain, action: 'domain' })),
      characterKeys(characters[0], 0),
      characterKeys(characters[1], 1),
      [shift, ...characterKeys(characters[2], 2, 1), { id: 'backspace', label: 'Backspace', action: 'backspace', asset: 'tv-keyboard-icon-backspace' }],
      [
        { id: 'mode', label: symbolsVisible ? 'Letters' : 'Numbers and symbols', text: symbolsVisible ? 'ABC' : '123?', action: 'mode' },
        { id: 'left', label: 'Move cursor left', action: 'left', asset: 'tv-keyboard-icon-cursor-left' },
        { id: 'right', label: 'Move cursor right', action: 'right', asset: 'tv-keyboard-icon-cursor-right' },
        { id: 'space', label: 'Space', text: ' ', action: 'insert', asset: 'tv-keyboard-icon-space' },
        { id: 'minus', label: 'Hyphen', text: '-', action: 'insert' },
        { id: 'underscore', label: 'Underscore', text: '_', action: 'insert' },
        { id: 'submit', label: 'Submit', action: 'submit', asset: 'tv-keyboard-icon-submit' },
      ],
    ];
  }, [domainSuggestions, symbolsVisible, uppercase]);

  useEffect(() => {
    if (!rows.flat().some(key => key.id === activeKey)) setActiveKey(firstKey);
  }, [rows, activeKey]);

  useEffect(() => {
    if (autoFocus && !disabled) buttons.current.get(firstKey)?.focus({ preventScroll: true });
  }, [autoFocus, disabled]);

  useEffect(() => {
    const clearHeldKeys = () => { heldActivationKeys.current.clear(); setPressedKey(null); stopDeletion(); };
    window.addEventListener('blur', clearHeldKeys);
    return () => { window.removeEventListener('blur', clearHeldKeys); clearTimeout(pressTimer.current); stopDeletion(); };
  }, []);

  useEffect(() => { if (disabled) stopDeletion(); }, [disabled]);

  const updateEdit = (next: TVKeyboardEdit, changedValue: boolean) => {
    const valueChanged = next.value !== edit.current.value;
    if (valueChanged || selection) pendingEdits.current.push(next);
    edit.current = next;
    setLocalEdit(next);
    if (changedValue && valueChanged) onChange(next.value, next.selection);
    onSelectionChange?.(next.selection);
  };

  const activate = (key: Key) => {
    if (disabled) return;
    switch (key.action) {
      case 'insert':
        updateEdit(insertKeyboardText(edit.current, key.text ?? ''), true);
        if (key.id !== 'space' && !symbolsVisible) setUppercase(false);
        break;
      case 'domain': updateEdit(applyKeyboardDomain(edit.current.value, key.text ?? ''), true); break;
      case 'shift': setUppercase(current => !current); break;
      case 'mode': setSymbolsVisible(current => !current); break;
      case 'left': updateEdit(moveKeyboardCursor(edit.current, -1), false); break;
      case 'right': updateEdit(moveKeyboardCursor(edit.current, 1), false); break;
      case 'backspace': updateEdit(deleteKeyboardText(edit.current), true); break;
      case 'submit': onSubmit?.(edit.current.value); break;
    }
  };

  const feedback = (id: string) => {
    clearTimeout(pressTimer.current);
    setPressedKey(id);
    pressTimer.current = setTimeout(() => setPressedKey(null), parseFloat(tokens.tvOnScreenKeyboard.stateDuration));
  };

  const startDeletion = (physicalKey: string) => {
    if (deletionHold.current) return;
    const remove = () => { updateEdit(deleteKeyboardText(edit.current), true); feedback('backspace'); };
    remove();
    const hold = {
      key: physicalKey,
      delay: setTimeout(() => {
        if (deletionHold.current !== hold) return;
        remove();
        hold.repeat = setInterval(remove, 120);
      }, 400),
      clear: setTimeout(() => {
        clearInterval(hold.repeat);
        updateEdit({ value: '', selection: { start: 0, end: 0 } }, true);
        feedback('backspace');
      }, 2000),
      repeat: undefined as ReturnType<typeof setInterval> | undefined,
    };
    deletionHold.current = hold;
  };

  const navigate = (key: string, current: HTMLButtonElement) => {
    const rowIndex = rows.findIndex(row => row.some(item => item.id === current.dataset.key));
    const column = rows[rowIndex]?.findIndex(item => item.id === current.dataset.key) ?? -1;
    if (column < 0) return;
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      const next = rows[rowIndex][(column + (key === 'ArrowRight' ? 1 : -1) + rows[rowIndex].length) % rows[rowIndex].length];
      if (next) buttons.current.get(next.id)?.focus();
      verticalPosition.current = null;
      return;
    }
    const direction = key === 'ArrowUp' ? -1 : 1;
    let destination = (rowIndex + direction + rows.length) % rows.length;
    while (!rows[destination].length && destination !== rowIndex) destination = (destination + direction + rows.length) % rows.length;
    const candidates = rows[destination];
    if (!candidates?.length) return;
    const bounds = current.getBoundingClientRect();
    const x = verticalPosition.current ?? bounds.left + bounds.width / 2;
    let target: HTMLButtonElement | undefined;
    let closest = Infinity;
    for (const candidate of candidates) {
      const button = buttons.current.get(candidate.id);
      if (!button) continue;
      const rect = button.getBoundingClientRect();
      const distance = Math.max(rect.left - x, x - rect.right, 0);
      if (distance < closest) { closest = distance; target = button; }
    }
    target?.focus();
    verticalPosition.current = x;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (disabled || event.defaultPrevented || event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target instanceof HTMLElement ? event.target.closest<HTMLButtonElement>('button[data-key]') : null;
    if (!target) return;
    if (dismissKeys.includes(event.key) && onDismiss) {
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) onDismiss();
      return;
    }
    if (event.key.startsWith('Arrow')) {
      event.preventDefault();
      navigate(event.key, target);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (event.repeat || heldActivationKeys.current.has(event.key)) return;
      heldActivationKeys.current.add(event.key);
      const pressedKey = rows.flat().find(key => key.id === target.dataset.key);
      if (pressedKey?.action === 'backspace') startDeletion(event.key);
      else if (pressedKey) { feedback(pressedKey.id); activate(pressedKey); }
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      if (!event.repeat) startDeletion(event.key);
    } else if (event.repeat) {
      event.preventDefault();
    } else if (event.key === 'Backspace' || event.key === 'Delete') {
      event.preventDefault();
      updateEdit(deleteKeyboardText(edit.current, event.key === 'Delete'), true);
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      const caret = event.key === 'Home' ? 0 : edit.current.value.length;
      updateEdit({ value: edit.current.value, selection: { start: caret, end: caret } }, false);
    } else if (event.key.length === 1) {
      event.preventDefault();
      updateEdit(insertKeyboardText(edit.current, event.key), true);
    }
  };

  const renderKey = (key: Key, suggestion = false) => (
    <button key={key.id} type="button" data-key={key.id} data-action={key.action}
      data-pressed={pressedKey === key.id || undefined}
      ref={button => { if (button) buttons.current.set(key.id, button); else buttons.current.delete(key.id); }}
      className={`mds-tv-osk__key${suggestion ? ' mds-tv-osk__suggestion' : ''}${key.asset ? ' mds-tv-osk__art-key' : ''}`}
      disabled={disabled} tabIndex={!disabled && key.id === activeKey ? 0 : -1}
      aria-label={key.label} aria-pressed={key.id === 'shift' && !symbolsVisible ? uppercase : undefined}
      onFocus={() => { stopDeletion(); setActiveKey(key.id); setPressedKey(null); verticalPosition.current = null; }}
      onPointerDown={event => event.preventDefault()}
      onMouseDown={event => event.preventDefault()}
      onClick={event => event.preventDefault()}>
      {key.asset ? <span className="mds-tv-osk__icon" aria-hidden="true"
        style={{ '--key-icon': `url("data:image/svg+xml,${encodeURIComponent(assets[key.asset])}")` } as CSSProperties} /> : <span>{key.text}</span>}
    </button>
  );

  return <div {...props} className={`mds-tv-osk ${className}`.trim()} role="group" aria-label={label}
    aria-disabled={disabled || undefined} onKeyDown={handleKeyDown}
    onKeyUp={event => {
      onKeyUp?.(event);
      heldActivationKeys.current.delete(event.key);
      if (deletionHold.current?.key === event.key) stopDeletion();
      if (event.key === 'Enter' || event.key === ' ') event.preventDefault();
    }}
    onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) {
        heldActivationKeys.current.clear();
        stopDeletion();
        setPressedKey(null);
        verticalPosition.current = null;
      }
      onBlur?.(event);
    }}>
    <div className="mds-tv-osk__accessory" role="group" aria-label="Email domain suggestions">
      {rows[0].map(key => renderKey(key, true))}
    </div>
    <div className="mds-tv-osk__body">
      <div className="mds-tv-osk__grid">{rows.slice(1, 4).flat().map(key => renderKey(key))}</div>
      <div className="mds-tv-osk__actions">{rows[4].map(key => renderKey(key))}</div>
    </div>
  </div>;
}

