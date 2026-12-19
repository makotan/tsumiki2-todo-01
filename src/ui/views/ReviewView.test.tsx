import { screen, waitFor, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { item, project } from '../../domain/fixtures';
import type { ListAll } from '../../domain/types';
import { daysFromToday, menuItem, renderApp } from '../../test/renderApp';

const review = () => screen.getByRole('region', { name: 'REVIEW' });
const section = (name: string) => within(review()).getByRole('list', { name });
const infoBar = () => screen.getByRole('region', { name: 'INFO' });
const recent = () => new Date(Date.now() - 86_400_000).toISOString();

/** メニューの REVIEW で Enter */
async function enter(user: UserEvent) {
  await user.keyboard('{ArrowDown}'.repeat(6) + '{Enter}');
  expect(review()).toBeInTheDocument();
}

const seed: Partial<ListAll> = {
  items: [
    item({ id: 'in1', title: '思いつき', status: 'inbox' }),
    item({ id: 'in2', title: 'メモ', status: 'inbox' }),
    item({ id: 'c1', title: '歯医者', status: 'calendar', date: '2026-12-25' }),
    item({ id: 'n1', title: '電話する', status: 'next', projectId: 'p1' }),
    item({ id: 'w1', title: '見積もり', status: 'waiting', waitingFor: '田中さん' }),
    item({ id: 's1', title: '旅行', status: 'someday' }),
  ],
  projects: [project({ id: 'p1', title: '引っ越し', sortOrder: 1 }), project({ id: 'p2', title: '大掃除', sortOrder: 2 })],
  settings: { last_review_at: recent() },
};

describe('REVIEW:段階の案内', () => {
  it('段階 1:頭を空にする。INBOX の件数と項目、CAPTURE を出す', async () => {
    const { user } = await renderApp(seed);
    await enter(user);
    expect(review()).toHaveTextContent('STEP 1/3');
    expect(review()).toHaveTextContent('頭を空にする');
    expect(within(review()).getByTestId('inbox-count')).toHaveTextContent('2');
    expect(section('INBOX')).toHaveTextContent('思いつき');
    expect(within(review()).getByRole('button', { name: '+ CAPTURE' })).toBeInTheDocument();
  });

  it('段階 1 の CAPTURE(ボタンと C キー)で集めると、件数が増える', async () => {
    const { user } = await renderApp(seed);
    await enter(user);
    await user.click(within(review()).getByRole('button', { name: '+ CAPTURE' }));
    const dlg = await screen.findByRole('dialog', { name: 'CAPTURE' });
    await waitFor(() => expect(within(dlg).getByRole('textbox', { name: 'TITLE' })).toHaveFocus());
    await user.keyboard('牛乳{Enter}');
    await waitFor(() => expect(within(review()).getByTestId('inbox-count')).toHaveTextContent('3'));
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await user.keyboard('c');
    expect(await screen.findByRole('dialog', { name: 'CAPTURE' })).toBeInTheDocument();
  });

  it('→ で段階 2:CALENDAR / PROJECTS / NEXT / WAITING を出し、次の行動の無いプロジェクトに印を付ける', async () => {
    const { user } = await renderApp(seed);
    await enter(user);
    await user.keyboard('{ArrowRight}');
    expect(review()).toHaveTextContent('STEP 2/3');
    expect(review()).toHaveTextContent('見直す');
    expect(section('CALENDAR')).toHaveTextContent('2026-12-25');
    expect(section('CALENDAR')).toHaveTextContent('歯医者');
    const rows = within(section('PROJECTS')).getAllByRole('listitem');
    expect(rows[0]).toHaveTextContent('引っ越し');
    expect(rows[0]).not.toHaveTextContent('NO NEXT ACTION');
    expect(rows[1]).toHaveTextContent('大掃除');
    expect(rows[1]).toHaveTextContent('NO NEXT ACTION');
    expect(section('NEXT')).toHaveTextContent('電話する');
    expect(section('WAITING')).toHaveTextContent('見積もり');
    expect(section('WAITING')).toHaveTextContent('田中さん');
    expect(within(review()).queryByRole('list', { name: 'INBOX' })).toBeNull();
  });

  it('Enter でも次の段階に進み、段階 3 で SOMEDAY と COMPLETE を出す', async () => {
    const { user } = await renderApp(seed);
    await enter(user);
    await user.keyboard('{Enter}{Enter}');
    expect(review()).toHaveTextContent('STEP 3/3');
    expect(review()).toHaveTextContent('いつかを見直す');
    expect(section('SOMEDAY')).toHaveTextContent('旅行');
    expect(within(review()).getByRole('button', { name: 'COMPLETE' })).toBeInTheDocument();
  });

  it('← と Esc で前の段階に戻り、段階 1 の Esc でメニューに戻る(保存はしない)', async () => {
    const { user, backend } = await renderApp(seed);
    await enter(user);
    await user.keyboard('{ArrowRight}{ArrowRight}');
    expect(review()).toHaveTextContent('STEP 3/3');
    await user.keyboard('{ArrowLeft}');
    expect(review()).toHaveTextContent('STEP 2/3');
    await user.keyboard('{Escape}');
    expect(review()).toHaveTextContent('STEP 1/3');
    await user.keyboard('{Escape}');
    expect(menuItem('REVIEW')).toHaveAttribute('aria-selected', 'true');
    expect(backend.callsOf('set_setting')).toHaveLength(0);
  });

  it('マウス:NEXT ▶ / ◀ BACK のボタンで段階を動く', async () => {
    const { user } = await renderApp(seed);
    await enter(user);
    await user.click(within(review()).getByRole('button', { name: 'NEXT ▶' }));
    expect(review()).toHaveTextContent('STEP 2/3');
    await user.click(within(review()).getByRole('button', { name: '◀ BACK' }));
    expect(review()).toHaveTextContent('STEP 1/3');
  });
});

describe('REVIEW:ボタンの列(T7f)', () => {
  it('Enter で押されるボタン(NEXT ▶ / COMPLETE)に手のカーソル。BACK も同じ形のボタン', async () => {
    const { user } = await renderApp(seed);
    await enter(user);
    const buttons = () => within(screen.getByRole('group', { name: 'REVIEW BUTTONS' }));
    expect(buttons().getByRole('button', { name: 'NEXT ▶' })).toHaveAttribute('data-cursor', 'active');
    expect(buttons().getByRole('button', { name: '◀ BACK' })).not.toHaveAttribute('data-cursor');
    // BACK だけ形の違う(枠の無い)ボタンにしない
    const variant = (name: string) => buttons().getByRole('button', { name }).className.replace(/\s*mako-button--sm/, '');
    expect(variant('◀ BACK')).toBe(variant('NEXT ▶'));
    await user.keyboard('{Enter}{Enter}');
    expect(buttons().getByRole('button', { name: 'COMPLETE' })).toHaveAttribute('data-cursor', 'active');
    // メニューに戻ると、手は止めて薄くする
    await user.keyboard('{Escape}{Escape}{Escape}');
    expect(screen.queryByRole('region', { name: 'REVIEW' })).toBeInTheDocument();
    expect(buttons().getByRole('button', { name: 'NEXT ▶' })).toHaveAttribute('data-cursor', 'inactive');
  });
});

describe('REVIEW:COMPLETE', () => {
  it('段階 3 の Enter で last_review_at に今の ISO 日時を保存し、情報の帯に日付を出してメニューに戻る', async () => {
    const { user, backend } = await renderApp({ ...seed, settings: {} });
    expect(screen.getByTestId('last-review')).toHaveTextContent('NEVER');
    await enter(user);
    const before = Date.now();
    await user.keyboard('{ArrowRight}{ArrowRight}{Enter}');
    await waitFor(() => expect(screen.getByTestId('last-review')).toHaveTextContent(daysFromToday(0)));
    const saved = backend.db.settings.last_review_at;
    expect(saved).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/);
    expect(Date.parse(saved)).toBeGreaterThanOrEqual(before - 1000);
    expect(menuItem('REVIEW')).toHaveAttribute('aria-selected', 'true');
  });

  it('COMPLETE のボタンをクリックしても保存する', async () => {
    const { user, backend } = await renderApp({ ...seed, settings: {} });
    await enter(user);
    await user.keyboard('{ArrowRight}{ArrowRight}');
    await user.click(within(review()).getByRole('button', { name: 'COMPLETE' }));
    await waitFor(() => expect(backend.db.settings.last_review_at).toBeDefined());
  });

  it('保存に失敗したら、日本語のメッセージを出して段階 3 に留まる', async () => {
    const { user, backend } = await renderApp({ ...seed, settings: {} });
    await enter(user);
    await user.keyboard('{ArrowRight}{ArrowRight}');
    backend.failNext('set_setting', 'データベースに書けません');
    await user.keyboard('{Enter}');
    expect(await within(review()).findByRole('alert')).toHaveTextContent('データベースに書けません');
    expect(review()).toHaveTextContent('STEP 3/3');
  });
});

describe('REVIEW:遅れの印', () => {
  it('最後のレビューから 7 日を過ぎていたら、REVIEW と情報の帯に REVIEW OVERDUE を出す', async () => {
    const old = new Date(Date.now() - 8 * 86_400_000).toISOString();
    const { user } = await renderApp({ ...seed, settings: { last_review_at: old } });
    expect(infoBar()).toHaveTextContent('REVIEW OVERDUE');
    await enter(user);
    expect(review()).toHaveTextContent('REVIEW OVERDUE');
  });

  it('レビューをしたことが無いときも遅れ。COMPLETE すると印が消える', async () => {
    const { user } = await renderApp({ ...seed, settings: {} });
    expect(infoBar()).toHaveTextContent('REVIEW OVERDUE');
    await enter(user);
    await user.keyboard('{ArrowRight}{ArrowRight}{Enter}');
    await waitFor(() => expect(infoBar()).not.toHaveTextContent('REVIEW OVERDUE'));
  });

  it('7 日以内なら印を出さない', async () => {
    const { user } = await renderApp(seed);
    expect(infoBar()).not.toHaveTextContent('REVIEW OVERDUE');
    await enter(user);
    expect(review()).not.toHaveTextContent('REVIEW OVERDUE');
  });
});
