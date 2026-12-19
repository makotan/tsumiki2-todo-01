import { describe, expect, it } from 'vitest';
import { resolveKey } from './keymap';

const k = (key: string, o: Partial<{ metaKey: boolean; ctrlKey: boolean; shiftKey: boolean }> = {}) =>
  ({ key, metaKey: false, ctrlKey: false, shiftKey: false, ...o });
const out = { inTextInput: false };
const inp = { inTextInput: true };

describe('resolveKey', () => {
  it.each([
    ['ArrowUp', 'up'], ['ArrowDown', 'down'], ['ArrowLeft', 'left'], ['ArrowRight', 'right'],
    ['Enter', 'confirm'], ['Escape', 'back'], ['c', 'capture'], ['C', 'capture'],
    ['p', 'process'], ['P', 'process'], [' ', 'complete'], ['Backspace', 'trash'],
    ['s', 'swap'], ['S', 'swap'],
  ])('%s -> %s outside input', (key, action) => expect(resolveKey(k(key), out)).toBe(action));

  it('meta+n captures anywhere', () => {
    expect(resolveKey(k('n', { metaKey: true }), out)).toBe('capture');
    expect(resolveKey(k('N', { metaKey: true }), inp)).toBe('capture');
  });
  it('in text input only Escape, Enter, meta+n', () => {
    expect(resolveKey(k('Escape'), inp)).toBe('back');
    expect(resolveKey(k('Enter'), inp)).toBe('confirm');
    for (const key of ['c', 'p', 's', ' ', 'Backspace', 'ArrowUp', 'ArrowLeft']) {
      expect(resolveKey(k(key), inp)).toBeNull();
    }
  });
  it('unknown keys and plain n -> null', () => {
    expect(resolveKey(k('x'), out)).toBeNull();
    expect(resolveKey(k('n'), out)).toBeNull();
  });
  it('letters with meta/ctrl do not trigger single-key actions', () => {
    expect(resolveKey(k('c', { metaKey: true }), out)).toBeNull();
    expect(resolveKey(k('s', { ctrlKey: true }), out)).toBeNull();
  });
});
