export interface TVKeyboardSelection {
  /** UTF-16 offsets, matching HTML input selectionStart and selectionEnd. */
  start: number;
  end: number;
}

export interface TVKeyboardEdit {
  value: string;
  selection: TVKeyboardSelection;
}

const segmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  : null;

function cursorStops(value: string): number[] {
  if (segmenter) {
    return [0, ...Array.from(segmenter.segment(value), part => part.index + part.segment.length)];
  }
  let offset = 0;
  return [0, ...Array.from(value, character => (offset += character.length))];
}

export function normalizeKeyboardSelection(value: string, selection?: TVKeyboardSelection): TVKeyboardSelection {
  const clamp = (offset: number) => Number.isFinite(offset)
    ? Math.max(0, Math.min(value.length, Math.trunc(offset)))
    : value.length;
  const start = clamp(selection?.start ?? value.length);
  const end = clamp(selection?.end ?? start);
  const stops = cursorStops(value);
  const left = Math.min(start, end);
  const right = Math.max(start, end);
  const boundary = stops.filter(stop => stop <= left).at(-1) ?? 0;
  return {
    start: boundary,
    end: left === right ? boundary : (stops.find(stop => stop >= right) ?? value.length),
  };
}

export function insertKeyboardText(edit: TVKeyboardEdit, text: string): TVKeyboardEdit {
  const { start, end } = normalizeKeyboardSelection(edit.value, edit.selection);
  const value = edit.value.slice(0, start) + text + edit.value.slice(end);
  const caret = start + text.length;
  return { value, selection: { start: caret, end: caret } };
}

export function moveKeyboardCursor(edit: TVKeyboardEdit, direction: -1 | 1): TVKeyboardEdit {
  const selection = normalizeKeyboardSelection(edit.value, edit.selection);
  const stops = cursorStops(edit.value);
  const caret = selection.start !== selection.end
    ? (direction === -1 ? selection.start : selection.end)
    : direction === -1
      ? (stops.filter(stop => stop < selection.start).at(-1) ?? 0)
      : (stops.find(stop => stop > selection.end) ?? edit.value.length);
  return { value: edit.value, selection: { start: caret, end: caret } };
}

export function deleteKeyboardText(edit: TVKeyboardEdit, forward = false): TVKeyboardEdit {
  const selection = normalizeKeyboardSelection(edit.value, edit.selection);
  if (selection.start !== selection.end) return insertKeyboardText({ ...edit, selection }, '');
  const adjacent = moveKeyboardCursor({ ...edit, selection }, forward ? 1 : -1).selection.start;
  return insertKeyboardText({
    value: edit.value,
    selection: { start: Math.min(adjacent, selection.start), end: Math.max(adjacent, selection.end) },
  }, '');
}

export function applyKeyboardDomain(value: string, domain: string): TVKeyboardEdit {
  const localPart = value.split('@')[0];
  const next = localPart + '@' + domain.replace(/^@/, '');
  return { value: next, selection: { start: localPart.length, end: localPart.length } };
}
