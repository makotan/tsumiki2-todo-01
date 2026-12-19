export type KeyAction =
  | 'up' | 'down' | 'left' | 'right' | 'confirm' | 'back'
  | 'capture' | 'process' | 'complete' | 'trash' | 'swap';

export interface KeyEventLike { key: string; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean }

const SPECIAL: Record<string, KeyAction> = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  Enter: 'confirm', Escape: 'back', ' ': 'complete', Backspace: 'trash',
};
const LETTERS: Record<string, KeyAction> = { c: 'capture', p: 'process', s: 'swap' };

export function resolveKey(e: KeyEventLike, ctx: { inTextInput: boolean }): KeyAction | null {
  const key = e.key.toLowerCase();
  if (e.metaKey && key === 'n') return 'capture';
  if (ctx.inTextInput) {
    return e.key === 'Escape' ? 'back' : e.key === 'Enter' ? 'confirm' : null;
  }
  if (e.key in SPECIAL) return SPECIAL[e.key];
  if (e.metaKey || e.ctrlKey) return null;
  return LETTERS[key] ?? null;
}
