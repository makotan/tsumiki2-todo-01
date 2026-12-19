// PROJECTS / REVIEW / CONFIG の画面(T6)がキーを受ける口。
// 一覧に入っている間、メイン画面は受けたキーの動作をまずここに渡し、false なら自分で扱う(Esc → メニューへ)。
import { createContext, useContext, useEffect, useRef } from 'react';
import type { KeyAction } from '../domain/keymap';

export type ViewKeyHandler = (action: KeyAction, e: KeyboardEvent) => boolean;
export const ViewKeysContext = createContext<{ current: ViewKeyHandler | null } | null>(null);

export function useViewKeys(handler: ViewKeyHandler) {
  const slot = useContext(ViewKeysContext);
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    if (!slot) return;
    const h: ViewKeyHandler = (a, e) => ref.current(a, e);
    slot.current = h;
    return () => {
      if (slot.current === h) slot.current = null;
    };
  }, [slot]);
}

/** 画面の部品が受け取る props */
export interface ViewProps {
  /** 左の一覧にフォーカスがあるか */
  focused: boolean;
  /** メニューに戻る */
  onExit: () => void;
}
