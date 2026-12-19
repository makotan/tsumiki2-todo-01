import type { View } from '../domain/types';

export interface MenuEntry { view: View; label: string; help: string }

/** 右のコマンドの一覧(screen-main の順)。名前は英語の大文字、説明は日本語 */
export const MENU: MenuEntry[] = [
  { view: 'inbox', label: 'INBOX', help: '集めた項目を見て、振り分けます' },
  { view: 'next', label: 'NEXT', help: '次にやる行動です。←/→ でコンテキストを絞ります' },
  { view: 'projects', label: 'PROJECTS', help: '手順が複数あるプロジェクトです' },
  { view: 'waiting', label: 'WAITING', help: '人に任せて、返事を待っている項目です' },
  { view: 'someday', label: 'SOMEDAY', help: 'いつかやるかもしれない項目です' },
  { view: 'calendar', label: 'CALENDAR', help: '日付が決まっている項目です(日付順)' },
  { view: 'review', label: 'REVIEW', help: '週次レビューを始めます' },
  { view: 'done', label: 'DONE', help: '完了した項目です(新しい順)' },
  { view: 'trash', label: 'TRASH', help: 'ゴミ箱です。Enter で元に戻せます' },
  { view: 'config', label: 'CONFIG', help: '音とコンテキストの設定です' },
];

export type ItemView = 'inbox' | 'next' | 'waiting' | 'someday' | 'calendar' | 'done' | 'trash';
const ITEM_VIEWS: View[] = ['inbox', 'next', 'waiting', 'someday', 'calendar', 'done', 'trash'];
export const isItemView = (v: View): v is ItemView => ITEM_VIEWS.includes(v);

/** keymap: Space(完了)が効く一覧。D22c のチェックボックスも同じ */
export const COMPLETABLE: View[] = ['inbox', 'next', 'waiting', 'someday', 'calendar'];
/** function-reorder / D13: 並べ替えの対象の一覧(PROJECTS は T6) */
export const REORDERABLE: View[] = ['inbox', 'next', 'waiting', 'someday'];

export const EMPTY_TEXT: Record<ItemView, string> = {
  inbox: 'INBOX は空です。C で集めましょう',
  next: '次の行動はありません',
  waiting: '連絡待ちはありません',
  someday: 'いつかやることはありません',
  calendar: '日付指定の項目はありません',
  done: '完了した項目はありません',
  trash: 'ゴミ箱は空です',
};
