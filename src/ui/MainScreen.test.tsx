import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { item } from '../domain/fixtures';
import type { Context } from '../domain/types';
import { daysFromToday, highlighted, list, menu, menuItem, renderApp, rowTitles, rows } from '../test/renderApp';

const MENU = ['INBOX', 'NEXT', 'PROJECTS', 'WAITING', 'SOMEDAY', 'CALENDAR', 'REVIEW', 'DONE', 'TRASH', 'CONFIG'];
const contexts: Context[] = [{ id: 'pc', name: '@PC' }, { id: 'home', name: '@自宅' }];

describe('メイン画面の枠(item 2)', () => {
  it('右のメニューに 10 個のコマンドを順に出し、最初は INBOX に手のカーソル', async () => {
    await renderApp();
    expect(within(menu()).getAllByRole('option').map((o) => o.textContent)).toEqual(MENU);
    expect(menuItem('INBOX')).toHaveAttribute('aria-selected', 'true');
    expect(list('INBOX')).toBeInTheDocument();
  });

  it('メニューの選びの説明を日本語で出す', async () => {
    const { user } = await renderApp();
    expect(screen.getByRole('status', { name: 'HELP' })).toHaveTextContent('集めた');
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('status', { name: 'HELP' })).toHaveTextContent('次にやる行動');
  });

  it('情報の帯に EXP の累計・最後のレビュー日・NEXT の絞り込み・+ CAPTURE を出す', async () => {
    await renderApp({
      items: [
        item({ id: 'd1', status: 'done', completedAt: '2026-12-10T00:00:00Z' }),
        item({ id: 't1', status: 'trash', completedAt: '2026-12-11T00:00:00Z' }),
      ],
      settings: { exp_archived: '30', last_review_at: '2026-12-13T09:00:00Z' },
    });
    const bar = screen.getByRole('region', { name: 'INFO' });
    expect(within(bar).getByText('EXP')).toBeInTheDocument();
    expect(within(bar).getByTestId('exp-total')).toHaveTextContent('50');
    expect(within(bar).getByTestId('last-review')).toHaveTextContent('2026-12-13');
    expect(within(bar).getByRole('button', { name: /CONTEXT/ })).toHaveTextContent('ALL');
    expect(within(bar).getByRole('button', { name: '+ CAPTURE' })).toBeInTheDocument();
  });

  it('レビューをしたことが無ければ NEVER', async () => {
    await renderApp();
    expect(screen.getByTestId('last-review')).toHaveTextContent('NEVER');
  });

  it('読み込みに失敗すると、日本語のメッセージの Window を出す', async () => {
    const { installFakeBackend } = await import('../test/fakeBackend');
    const { render } = await import('@testing-library/react');
    const App = (await import('../App')).default;
    installFakeBackend().failNext('list_all', 'データベースを開けません');
    render(<App />);
    expect(await screen.findByRole('alert')).toHaveTextContent('データベースを開けません');
  });
});

describe('フォーカスとキー操作(item 3)', () => {
  it('↑↓ でメニューを動き、Enter で一覧に入り、Esc でメニューに戻る', async () => {
    const { user } = await renderApp({ items: [item({ id: 'n1', title: '電話する', status: 'next' })] });
    await user.keyboard('{ArrowDown}');
    expect(menuItem('NEXT')).toHaveAttribute('aria-selected', 'true');
    // 決定するまで左の一覧は変わらない
    expect(list('INBOX')).toBeInTheDocument();
    await user.keyboard('{Enter}');
    expect(list('NEXT')).toHaveAttribute('data-focused', 'true');
    expect(highlighted('NEXT')).toHaveTextContent('電話する');
    expect(menuItem('NEXT')).toHaveAttribute('aria-selected', 'false');
    await user.keyboard('{Escape}');
    expect(menu()).toHaveAttribute('data-focused', 'true');
    expect(menuItem('NEXT')).toHaveAttribute('aria-selected', 'true');
  });

  it('フォーカスの無い側の手のカーソルは止めて薄くする(data-cursor="inactive")', async () => {
    const { user } = await renderApp({ items: [item({ id: 'n1', title: '電話する', status: 'next' })] });
    // メニューにフォーカス:メニューの手が動き、左の一覧には手を出さない
    expect(menuItem('INBOX')).toHaveAttribute('data-cursor', 'active');
    await user.keyboard('{ArrowDown}{Enter}');
    // 一覧にフォーカス:一覧の手が動き、メニューの手は止めて薄くする
    expect(highlighted('NEXT')).toHaveAttribute('data-cursor', 'active');
    expect(menuItem('NEXT')).toHaveAttribute('data-cursor', 'inactive');
    expect(within(menu()).getAllByRole('option').filter((o) => o.getAttribute('data-cursor') === 'active')).toHaveLength(0);
    await user.keyboard('{Escape}');
    expect(menuItem('NEXT')).toHaveAttribute('data-cursor', 'active');
    expect(rows('NEXT').filter((r) => r.hasAttribute('data-cursor'))).toHaveLength(0);
  });

  it('メニューは端で折り返す', async () => {
    const { user } = await renderApp();
    await user.keyboard('{ArrowUp}');
    expect(menuItem('CONFIG')).toHaveAttribute('aria-selected', 'true');
  });

  it('一覧の中で ↑↓ が行のカーソルを動かす(端で止まる)', async () => {
    const { user } = await renderApp({
      items: [item({ id: 'a', title: 'A', status: 'next', sortOrder: 1 }), item({ id: 'b', title: 'B', status: 'next', sortOrder: 2 })],
    });
    await user.keyboard('{ArrowDown}{Enter}');
    expect(highlighted('NEXT')).toHaveTextContent('A');
    await user.keyboard('{ArrowDown}');
    expect(highlighted('NEXT')).toHaveTextContent('B');
    await user.keyboard('{ArrowDown}');
    expect(highlighted('NEXT')).toHaveTextContent('B');
    await user.keyboard('{ArrowUp}');
    expect(highlighted('NEXT')).toHaveTextContent('A');
    // メニューのカーソルは動かない
    expect(menuItem('NEXT')).toHaveAttribute('data-current', 'true');
  });

  it('メニューの項目をクリックすると、その一覧に入る', async () => {
    const { user } = await renderApp();
    await user.click(menuItem('SOMEDAY'));
    expect(list('SOMEDAY')).toHaveAttribute('data-focused', 'true');
  });

  it('PROJECTS / REVIEW / CONFIG は、それぞれの画面の部品を左に出し、Esc でメニューに戻る', async () => {
    const { user } = await renderApp();
    for (const [label, steps] of [['PROJECTS', 2], ['REVIEW', 6], ['CONFIG', 9]] as const) {
      await user.keyboard('{ArrowDown}'.repeat(steps) + '{Enter}');
      expect(screen.getByRole('region', { name: label })).toBeInTheDocument();
      await user.keyboard('{Escape}');
      expect(menu()).toHaveAttribute('data-focused', 'true');
      // INBOX に戻してから次へ
      await user.keyboard('{ArrowUp}'.repeat(steps));
    }
  });
});

describe('一覧(item 4)', () => {
  const seed = {
    contexts,
    items: [
      item({ id: 'i1', title: '請求書の封筒', status: 'inbox', sortOrder: 1 }),
      item({ id: 'n1', title: '見積もりを送る', status: 'next', contextId: 'pc', date: daysFromToday(3), sortOrder: 2 }),
      item({ id: 'n2', title: '期限切れの書類', status: 'next', date: daysFromToday(-1), sortOrder: 3 }),
      item({ id: 'w1', title: '返事', status: 'waiting', waitingFor: '山田さん', sortOrder: 4 }),
      item({ id: 'c2', title: '歯医者', status: 'calendar', date: daysFromToday(20), sortOrder: 5 }),
      item({ id: 'c1', title: '会議', status: 'calendar', date: daysFromToday(1), sortOrder: 6 }),
      item({ id: 'd1', title: '古い完了', status: 'done', completedAt: '2026-12-01T00:00:00Z', date: daysFromToday(1) }),
      item({ id: 'd2', title: '新しい完了', status: 'done', completedAt: '2026-12-05T00:00:00Z' }),
      item({ id: 't1', title: '捨てたもの', status: 'trash', trashedFrom: 'next' }),
    ],
  };
  const open = async (user: Awaited<ReturnType<typeof renderApp>>['user'], label: string) => {
    await user.click(menuItem(label));
  };

  it('INBOX は先頭に ▶ PROCESS INBOX の行を置く', async () => {
    const { user } = await renderApp(seed);
    await open(user, 'INBOX');
    expect(rowTitles('INBOX')).toEqual(['▶ PROCESS INBOX', '請求書の封筒']);
  });

  it('NEXT は題・コンテキスト・日付・ATB を出し、期限切れは満タンで赤', async () => {
    const { user } = await renderApp(seed);
    await open(user, 'NEXT');
    const [r1, r2] = rows('NEXT');
    expect(r1).toHaveTextContent('見積もりを送る');
    expect(r1).toHaveTextContent('@PC');
    expect(r1).toHaveTextContent(daysFromToday(3));
    const atb = within(r1).getByRole('progressbar', { name: 'ATB' });
    expect(Number(atb.getAttribute('aria-valuenow'))).toBeCloseTo((4 / 7) * 100, 0);
    const over = within(r2).getByRole('progressbar', { name: 'ATB' });
    expect(over).toHaveAttribute('aria-valuenow', '100');
    expect(r2.querySelector('.atb-overdue')).not.toBeNull();
  });

  it('7 日より先の日付には ATB を出さない', async () => {
    const { user } = await renderApp(seed);
    await open(user, 'CALENDAR');
    // CALENDAR は日付順
    expect(rowTitles('CALENDAR')).toEqual(['会議', '歯医者']);
    expect(within(rows('CALENDAR')[1]).queryByRole('progressbar')).toBeNull();
  });

  it('WAITING は相手の名前を添える', async () => {
    const { user } = await renderApp(seed);
    await open(user, 'WAITING');
    expect(rows('WAITING')[0]).toHaveTextContent('山田さん');
  });

  it('DONE は完了の新しい順で、ATB もチェックボックスも出さない', async () => {
    const { user } = await renderApp(seed);
    await open(user, 'DONE');
    expect(rowTitles('DONE')).toEqual(['新しい完了', '古い完了']);
    expect(within(list('DONE')).queryByRole('checkbox')).toBeNull();
    expect(within(list('DONE')).queryByRole('progressbar')).toBeNull();
  });

  it('チェックボックスは Space が効く一覧にだけ出す(D22c)', async () => {
    const { user } = await renderApp(seed);
    await open(user, 'NEXT');
    expect(within(list('NEXT')).getAllByRole('checkbox')).toHaveLength(2);
    await open(user, 'TRASH');
    expect(within(list('TRASH')).queryByRole('checkbox')).toBeNull();
  });

  it('空の一覧には、一覧ごとの日本語の文言を出す', async () => {
    const { user } = await renderApp();
    await open(user, 'SOMEDAY');
    expect(list('SOMEDAY')).toHaveTextContent('いつかやることはありません');
    await open(user, 'TRASH');
    expect(list('TRASH')).toHaveTextContent('ゴミ箱は空です');
  });

  it('PROCESS INBOX の行で Enter か P で、振り分けの窓を開く', async () => {
    const { user } = await renderApp(seed);
    await user.keyboard('{Enter}');
    expect(highlighted('INBOX')).toHaveTextContent('▶ PROCESS INBOX');
    await user.keyboard('{Enter}');
    expect(await screen.findByRole('dialog', { name: 'PROCESS INBOX' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await user.keyboard('{ArrowDown}p');
    expect(await screen.findByRole('dialog', { name: 'PROCESS INBOX' })).toBeInTheDocument();
  });

  it('PROCESS INBOX の行はクリックでも開く', async () => {
    const { user } = await renderApp(seed);
    await user.click(screen.getByText('▶ PROCESS INBOX'));
    expect(await screen.findByRole('dialog', { name: 'PROCESS INBOX' })).toBeInTheDocument();
  });
});

describe('NEXT のコンテキストの絞り込み(item 5)', () => {
  const seed = {
    contexts,
    items: [
      item({ id: 'n1', title: 'PC の作業', status: 'next', contextId: 'pc', sortOrder: 1 }),
      item({ id: 'n2', title: '家の作業', status: 'next', contextId: 'home', sortOrder: 2 }),
      item({ id: 'n3', title: '印なし', status: 'next', sortOrder: 3 }),
    ],
  };

  it('←/→ で ALL → 各コンテキストの順に切り替え、情報の帯に出す', async () => {
    const { user } = await renderApp(seed);
    await user.keyboard('{ArrowDown}{Enter}');
    expect(rowTitles('NEXT')).toEqual(['PC の作業', '家の作業', '印なし']);
    await user.keyboard('{ArrowRight}');
    expect(rowTitles('NEXT')).toEqual(['PC の作業']);
    expect(screen.getByRole('button', { name: /CONTEXT/ })).toHaveTextContent('@PC');
    await user.keyboard('{ArrowRight}');
    expect(rowTitles('NEXT')).toEqual(['家の作業']);
    await user.keyboard('{ArrowRight}');
    expect(rowTitles('NEXT')).toHaveLength(3);
    expect(screen.getByRole('button', { name: /CONTEXT/ })).toHaveTextContent('ALL');
    await user.keyboard('{ArrowLeft}');
    expect(rowTitles('NEXT')).toEqual(['家の作業']);
  });

  it('情報の帯のコンテキストの表示をクリックしても、同じ順で切り替わる(D22b)', async () => {
    const { user } = await renderApp(seed);
    await user.click(menuItem('NEXT'));
    await user.click(screen.getByRole('button', { name: /CONTEXT/ }));
    expect(rowTitles('NEXT')).toEqual(['PC の作業']);
    await user.click(screen.getByRole('button', { name: /CONTEXT/ }));
    expect(rowTitles('NEXT')).toEqual(['家の作業']);
  });

  it('←/→ は NEXT 以外の一覧では絞り込みを変えない', async () => {
    const { user } = await renderApp(seed);
    await user.keyboard('{Enter}{ArrowRight}');
    expect(screen.getByRole('button', { name: /CONTEXT/ })).toHaveTextContent('ALL');
  });
});
