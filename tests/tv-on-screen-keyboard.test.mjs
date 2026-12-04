import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyKeyboardDomain, deleteKeyboardText, insertKeyboardText,
  moveKeyboardCursor, normalizeKeyboardSelection,
} from '../packages/react/dist/tv/tvOnScreenKeyboardModel.js';

const at = (value, start = value.length, end = start) => ({ value, selection: { start, end } });

test('keyboard editing inserts at the caret and replaces ranges', () => {
  assert.deepEqual(insertKeyboardText(at('max@example.com', 0, 3), 'sam'), at('sam@example.com', 3));
  assert.deepEqual(insertKeyboardText(at('ac', 1), 'b'), at('abc', 2));
  assert.deepEqual(deleteKeyboardText(at('abc', 1, 3)), at('a', 1));
  assert.deepEqual(deleteKeyboardText(at('', 0)), at('', 0));
  assert.deepEqual(deleteKeyboardText(at('abc', 0)), at('abc', 0));
  assert.deepEqual(deleteKeyboardText(at('abc', 1), true), at('ac', 1));
});

test('cursor navigation and deletion preserve graphemes and UTF-16 selection boundaries', () => {
  assert.deepEqual(moveKeyboardCursor(at('a🙂b', 3), -1), at('a🙂b', 1));
  assert.deepEqual(deleteKeyboardText(at('a🙂b', 3)), at('ab', 1));
  assert.deepEqual(deleteKeyboardText(at('ae\u0301', 3)), at('a', 1));
  assert.deepEqual(moveKeyboardCursor(at('abc', 0, 2), 1), at('abc', 2));
  assert.deepEqual(moveKeyboardCursor(at('abc', 1, 3), -1), at('abc', 1));
  assert.deepEqual(normalizeKeyboardSelection('abc', { start: 9, end: -3 }), { start: 0, end: 3 });
  assert.deepEqual(normalizeKeyboardSelection('a🙂b', { start: 2, end: 2 }), { start: 1, end: 1 });
});

test('email suggestions append or replace the domain without duplicating @', () => {
  assert.deepEqual(applyKeyboardDomain('max', '@gmail.com'), at('max@gmail.com', 3));
  assert.deepEqual(applyKeyboardDomain('max@old.com', 'hotmail.com'), at('max@hotmail.com', 3));
  assert.deepEqual(applyKeyboardDomain('', '@ymail.com'), at('@ymail.com', 0));
  assert.deepEqual(insertKeyboardText(applyKeyboardDomain('', '@gmail.com'), 'max'), at('max@gmail.com', 3));
});
