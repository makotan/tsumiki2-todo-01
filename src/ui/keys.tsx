// キー操作の入口。window に 1 つだけ keydown を付け、resolveKey で動作に直して渡す。
// 窓(Dialog / AlertDialog)が開いている間は、窓が自分でキーを受けるので、ここでは何もしない。
import { createContext, useContext, useEffect, useRef, type MutableRefObject, type ReactNode } from 'react';
import { resolveKey, type KeyAction } from '../domain/keymap';

const LockContext = createContext<MutableRefObject<number> | null>(null);

export function KeysProvider({ children }: { children: ReactNode }) {
  const locks = useRef(0);
  return <LockContext.Provider value={locks}>{children}</LockContext.Provider>;
}

/** 開いている間、全体のキー操作を止める(窓の部品から呼ぶ) */
export function useModalLock(open: boolean) {
  const locks = useContext(LockContext);
  useEffect(() => {
    if (!open || !locks) return;
    locks.current += 1;
    return () => {
      locks.current -= 1;
    };
  }, [open, locks]);
}

export const isTextInput = (t: EventTarget | null): boolean => {
  if (!(t instanceof HTMLElement)) return false;
  if (t.isContentEditable || t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement) return true;
  if (!(t instanceof HTMLInputElement)) return false;
  return !['checkbox', 'radio', 'button', 'submit', 'reset', 'range', 'color', 'file'].includes(t.type);
};

const inDialog = (t: EventTarget | null) =>
  t instanceof Element && t.closest('[role="dialog"], [role="alertdialog"]') !== null;

/** handler が true を返したら preventDefault する */
export function useGlobalKeys(handler: (action: KeyAction, e: KeyboardEvent) => boolean) {
  const locks = useContext(LockContext);
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.isComposing || (locks && locks.current > 0) || inDialog(e.target)) return;
      const action = resolveKey(e, { inTextInput: isTextInput(e.target) });
      if (action && ref.current(action, e)) e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [locks]);
}
