// ブラウザ側に入れる擬似バックエンド。src/test/fakeBackend.ts をそのまま束ねて使う。
import { installFakeBackend } from '../../src/test/fakeBackend';
import type { Item, ItemStatus } from '../../src/domain/types';

const pad = (x: number) => String(x).padStart(2, '0');
const ymd = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const iso = (daysAgo: number) => new Date(Date.now() - daysAgo * 86400000).toISOString();

let order = 0;
const item = (status: ItemStatus, title: string, o: Partial<Item> = {}): Item => ({
  id: `seed-${++order}`, title, notes: '', status, projectId: null, contextId: null, waitingFor: null,
  date: null, sortOrder: order, createdAt: iso(3), completedAt: null, trashedFrom: null, ...o,
});

const contexts = [
  { id: 'c-home', name: '@自宅' }, { id: 'c-office', name: '@会社' },
  { id: 'c-pc', name: '@PC' }, { id: 'c-phone', name: '@電話' },
];
const projects = [
  { id: 'p-trip', title: '夏の北海道旅行を計画する', status: 'active' as const, sortOrder: 1, createdAt: iso(10) },
  { id: 'p-blog', title: 'ブログを引っ越す', status: 'active' as const, sortOrder: 2, createdAt: iso(8) },
  { id: 'p-old', title: '古い本棚の片付け', status: 'someday' as const, sortOrder: 3, createdAt: iso(30) },
];
const items: Item[] = [
  item('inbox', '歯医者の予約を入れる'),
  item('inbox', '年末の大掃除の段取りを考える'),
  item('inbox', 'Rust の本を読み始める'),
  item('inbox', 'とても長い題のメモ:来月の勉強会で話す内容の構成案をまとめて関係者に共有しておく'),
  item('next', '請求書を PDF にして送る', { contextId: 'c-pc' }),
  item('next', '電球を買って交換する', { contextId: 'c-home' }),
  item('next', '部長に見積もりの件を電話する', { contextId: 'c-phone' }),
  item('next', '週報を書く', { contextId: 'c-office' }),
  item('next', '宿の候補を 3 つ調べる', { contextId: 'c-pc', projectId: 'p-trip' }),
  item('waiting', '見積書の返事', { waitingFor: '田中さん' }),
  item('waiting', '修理の見積もり', { waitingFor: 'ヤマダ電機' }),
  item('someday', 'ギターを習う'),
  item('someday', '富士山に登る'),
  item('calendar', '健康診断', { date: ymd(1) }),
  item('calendar', '会議の資料提出', { date: ymd(3) }),
  item('calendar', '友人の誕生日プレゼント', { date: ymd(6) }),
  item('calendar', '家賃の振り込み', { date: ymd(-2) }),
  item('calendar', '来月の旅行の予約', { date: ymd(20) }),
  item('next', '旅行の持ち物リストを作る', { projectId: 'p-trip' }),
  item('done', 'ゴミ出し', { completedAt: iso(1) }),
  item('done', '年賀状の宛名を印刷する', { completedAt: iso(2) }),
  item('done', '図書館の本を返す', { completedAt: iso(4) }),
  item('trash', '古いメモ', { trashedFrom: 'inbox' }),
  item('trash', '要らなくなった買い物', { trashedFrom: 'next' }),
];

installFakeBackend({
  items, projects, contexts,
  settings: { exp_archived: '30', last_review_at: new Date(Date.now() - 12 * 86400000).toISOString() },
});
