import { screen, waitFor, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { item } from '../../domain/fixtures';
import { renderApp, rowTitles } from '../../test/renderApp';

const Q = {
  actionable: '行動が必要ですか?',
  keep: '取っておきますか?',
  twoMinutes: '2 分で終わりますか?',
  delegate: '人に任せますか?',
  date: '日付が決まっていますか?',
  multiStep: '手順が複数ありますか?',
};

const dialog = () => screen.getByRole('dialog', { name: 'PROCESS INBOX' });
const answers = () => within(dialog()).getByRole('listbox');
const question = () => answers().getAttribute('aria-label') ?? '';

/** INBOX の一覧に入り、▶ PROCESS INBOX の行で Enter */
async function open(user: UserEvent) {
  await user.keyboard('{Enter}{Enter}');
  await screen.findByRole('dialog', { name: 'PROCESS INBOX' });
  await waitFor(() => expect(answers()).toHaveFocus());
}

/** キーで答える。y = Enter(YES のまま)、n = ↓ で NO にして Enter */
async function say(user: UserEvent, seq: string) {
  for (const c of seq) await user.keyboard(c === 'y' ? '{Enter}' : '{ArrowDown}{Enter}');
}

const seed = (...titles: string[]) => ({
  items: titles.map((t, i) => item({ id: `i${i + 1}`, title: t, sortOrder: i + 1 })),
});

describe('振り分けの窓:質問と答え', () => {
  it('Inbox の先頭の項目の題と最初の質問、YES / NO を出す', async () => {
    const { user } = await renderApp(seed('電話する', '本を買う'));
    await open(user);
    expect(within(dialog()).getByText('電話する')).toBeInTheDocument();
    expect(question()).toBe(Q.actionable);
    const opts = within(answers()).getAllByRole('option');
    expect(opts.map((o) => o.textContent)).toEqual(['YES', 'NO']);
    expect(opts[0]).toHaveAttribute('aria-selected', 'true');
  });

  it('↑↓ と ←→ で YES / NO のカーソルを動かす', async () => {
    const { user } = await renderApp(seed('電話する'));
    await open(user);
    const sel = () => within(answers()).getAllByRole('option').map((o) => o.getAttribute('aria-selected'));
    await user.keyboard('{ArrowDown}');
    expect(sel()).toEqual(['false', 'true']);
    await user.keyboard('{ArrowUp}');
    expect(sel()).toEqual(['true', 'false']);
    await user.keyboard('{ArrowRight}');
    expect(sel()).toEqual(['false', 'true']);
    await user.keyboard('{ArrowLeft}');
    expect(sel()).toEqual(['true', 'false']);
  });

  it('P キーでも開く', async () => {
    const { user } = await renderApp(seed('電話する'));
    await user.keyboard('{Enter}p');
    expect(await screen.findByRole('dialog', { name: 'PROCESS INBOX' })).toBeInTheDocument();
  });
});

describe('振り分けの窓:7 つの行き先(キーだけ)', () => {
  it('行動が要らず、取っておかない → TRASH', async () => {
    const { user, backend } = await renderApp(seed('古いチラシ'));
    await open(user);
    await say(user, 'n');
    expect(question()).toBe(Q.keep);
    await say(user, 'n');
    await waitFor(() => expect(backend.db.items[0].status).toBe('trash'));
  });

  it('行動が要らず、取っておく → SOMEDAY', async () => {
    const { user, backend } = await renderApp(seed('旅行の案'));
    await open(user);
    await say(user, 'ny');
    await waitFor(() => expect(backend.db.items[0].status).toBe('someday'));
  });

  it('2 分で終わる → DONE(完了日時が入る)', async () => {
    const { user, backend } = await renderApp(seed('返信する'));
    await open(user);
    await say(user, 'y');
    expect(question()).toBe(Q.twoMinutes);
    await say(user, 'y');
    await waitFor(() => expect(backend.db.items[0].status).toBe('done'));
    expect(backend.db.items[0].completedAt).not.toBeNull();
  });

  it('人に任せる → 相手の名前を聞き、WAITING にする', async () => {
    const { user, backend } = await renderApp(seed('見積もり'));
    await open(user);
    await say(user, 'yn');
    expect(question()).toBe(Q.delegate);
    await say(user, 'y');
    const name = await within(dialog()).findByRole('textbox', { name: 'WAITING FOR' });
    await waitFor(() => expect(name).toHaveFocus());
    await user.keyboard('田中さん{Enter}');
    await waitFor(() => expect(backend.db.items[0].status).toBe('waiting'));
    expect(backend.db.items[0].waitingFor).toBe('田中さん');
  });

  it('相手の名前が空なら、保存せずに日本語で知らせる', async () => {
    const { user, backend } = await renderApp(seed('見積もり'));
    await open(user);
    await say(user, 'yny');
    await waitFor(() => expect(within(dialog()).getByRole('textbox', { name: 'WAITING FOR' })).toHaveFocus());
    await user.keyboard('   {Enter}');
    expect(within(dialog()).getByRole('alert')).toHaveTextContent('相手の名前を入力してください');
    expect(backend.callsOf('update_item')).toHaveLength(0);
  });

  it('日付が決まっている → 日付を聞き、CALENDAR にする', async () => {
    const { user, backend } = await renderApp(seed('歯医者'));
    await open(user);
    await say(user, 'ynn');
    expect(question()).toBe(Q.date);
    await say(user, 'y');
    const date = await within(dialog()).findByRole('textbox', { name: 'DATE' });
    await waitFor(() => expect(date).toHaveFocus());
    await user.keyboard('2026-12-25{Enter}');
    await waitFor(() => expect(backend.db.items[0].status).toBe('calendar'));
    expect(backend.db.items[0].date).toBe('2026-12-25');
  });

  it('日付の誤りはバックエンドの日本語のメッセージを窓の中に出し、項目は Inbox に残る', async () => {
    const { user, backend } = await renderApp(seed('歯医者'));
    await open(user);
    await say(user, 'ynny');
    await waitFor(() => expect(within(dialog()).getByRole('textbox', { name: 'DATE' })).toHaveFocus());
    await user.keyboard('2026-13-40{Enter}');
    expect(await within(dialog()).findByRole('alert')).toHaveTextContent('日付は YYYY-MM-DD');
    expect(backend.db.items[0].status).toBe('inbox');
  });

  it('手順が複数 → プロジェクト名(初期値は元の題)と最初の行動を聞き、プロジェクトを作って項目を最初の行動にする', async () => {
    const { user, backend } = await renderApp(seed('引っ越し'));
    await open(user);
    await say(user, 'ynnn');
    expect(question()).toBe(Q.multiStep);
    await say(user, 'y');
    const title = await within(dialog()).findByRole('textbox', { name: 'PROJECT' });
    await waitFor(() => expect(title).toHaveFocus());
    expect(title).toHaveValue('引っ越し');
    await user.tab();
    expect(within(dialog()).getByRole('textbox', { name: 'FIRST ACTION' })).toHaveFocus();
    await user.keyboard('不動産屋に電話する{Enter}');
    await waitFor(() => expect(backend.db.items[0].status).toBe('next'));
    expect(backend.db.projects).toHaveLength(1);
    expect(backend.db.projects[0].title).toBe('引っ越し');
    expect(backend.db.items[0]).toMatchObject({ title: '不動産屋に電話する', projectId: backend.db.projects[0].id });
    expect(backend.db.items).toHaveLength(1);
  });

  it('最初の行動が空なら、何も作らずに日本語で知らせる', async () => {
    const { user, backend } = await renderApp(seed('引っ越し'));
    await open(user);
    await say(user, 'ynnny');
    await waitFor(() => expect(within(dialog()).getByRole('textbox', { name: 'PROJECT' })).toHaveFocus());
    await user.keyboard('{Enter}');
    expect(within(dialog()).getByRole('alert')).toHaveTextContent('最初の行動を入力してください');
    expect(backend.callsOf('create_project')).toHaveLength(0);
  });

  it('手順が 1 つ → NEXT(コンテキストは聞かない)', async () => {
    const { user, backend } = await renderApp(seed('牛乳を買う'));
    await open(user);
    await say(user, 'ynnnn');
    await waitFor(() => expect(backend.db.items[0].status).toBe('next'));
    expect(backend.db.items[0].contextId).toBeNull();
  });
});

describe('振り分けの窓:マウス', () => {
  it('YES / NO と OK をクリックして WAITING にする', async () => {
    const { user, backend } = await renderApp(seed('見積もり'));
    await user.click(screen.getByText('▶ PROCESS INBOX'));
    await screen.findByRole('dialog', { name: 'PROCESS INBOX' });
    const click = (label: string) => user.click(within(answers()).getByRole('option', { name: label }));
    await click('YES');
    await click('NO');
    await click('YES');
    await user.type(within(dialog()).getByRole('textbox', { name: 'WAITING FOR' }), '佐藤さん');
    await user.click(within(dialog()).getByRole('button', { name: 'OK' }));
    await waitFor(() => expect(backend.db.items[0]).toMatchObject({ status: 'waiting', waitingFor: '佐藤さん' }));
  });

  it('BACK のボタンで 1 つ前の質問に戻る', async () => {
    const { user } = await renderApp(seed('見積もり'));
    await user.click(screen.getByText('▶ PROCESS INBOX'));
    await screen.findByRole('dialog', { name: 'PROCESS INBOX' });
    await user.click(within(answers()).getByRole('option', { name: 'YES' }));
    expect(question()).toBe(Q.twoMinutes);
    await user.click(within(dialog()).getByRole('button', { name: 'BACK' }));
    expect(question()).toBe(Q.actionable);
  });
});

describe('振り分けの窓:Esc(D14)', () => {
  it('途中の質問で Esc → 1 つ前の質問。最初の質問で Esc → 閉じる。何も保存しない', async () => {
    const { user, backend } = await renderApp(seed('電話する'));
    await open(user);
    await say(user, 'yn');
    expect(question()).toBe(Q.delegate);
    await user.keyboard('{Escape}');
    expect(question()).toBe(Q.twoMinutes);
    await user.keyboard('{Escape}');
    expect(question()).toBe(Q.actionable);
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(backend.callsOf('update_item')).toHaveLength(0);
    expect(rowTitles('INBOX')).toEqual(['▶ PROCESS INBOX', '電話する']);
  });

  it('入力の段階で Esc → そこに来た質問に戻る', async () => {
    const { user } = await renderApp(seed('見積もり'));
    await open(user);
    await say(user, 'yny');
    await waitFor(() => expect(within(dialog()).getByRole('textbox', { name: 'WAITING FOR' })).toHaveFocus());
    await user.keyboard('{Escape}');
    expect(question()).toBe(Q.delegate);
    await waitFor(() => expect(answers()).toHaveFocus());
    expect(screen.getByRole('dialog', { name: 'PROCESS INBOX' })).toBeInTheDocument();
  });

  it('閉じるまでに振り分けた項目は保存済みのまま', async () => {
    const { user, backend } = await renderApp(seed('返信する', '電話する'));
    await open(user);
    await say(user, 'yy');
    await waitFor(() => expect(within(dialog()).getByText('電話する')).toBeInTheDocument());
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(backend.db.items.find((i) => i.id === 'i1')!.status).toBe('done');
    expect(backend.db.items.find((i) => i.id === 'i2')!.status).toBe('inbox');
  });
});

describe('振り分けの窓:続けて振り分ける', () => {
  it('1 件ごとに次の項目の最初の質問に進み、空になると「INBOX は空です」と CLOSE', async () => {
    const { user, backend } = await renderApp(seed('牛乳を買う', '古いチラシ'));
    await open(user);
    expect(within(dialog()).getByText('牛乳を買う')).toBeInTheDocument();
    await say(user, 'ynnnn');
    await waitFor(() => expect(within(dialog()).getByText('古いチラシ')).toBeInTheDocument());
    expect(question()).toBe(Q.actionable);
    await waitFor(() => expect(answers()).toHaveFocus());
    await say(user, 'nn');
    expect(await within(dialog()).findByText('INBOX は空です')).toBeInTheDocument();
    expect(backend.db.items.map((i) => i.status)).toEqual(['next', 'trash']);
    const close = within(dialog()).getByRole('button', { name: 'CLOSE' });
    await waitFor(() => expect(close).toHaveFocus());
    await user.keyboard('{Enter}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(rowTitles('INBOX')).toEqual(['▶ PROCESS INBOX']);
  });

  it('Inbox が空のときに開くと、すぐ「INBOX は空です」を出す', async () => {
    const { user } = await renderApp();
    await user.keyboard('{Enter}{Enter}');
    const dlg = await screen.findByRole('dialog', { name: 'PROCESS INBOX' });
    expect(within(dlg).getByText('INBOX は空です')).toBeInTheDocument();
    await user.click(within(dlg).getByRole('button', { name: 'CLOSE' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('保存の失敗は窓の中に出し、同じ項目の質問に留まる', async () => {
    const { user, backend } = await renderApp(seed('返信する'));
    await open(user);
    backend.failNext('update_item', 'データベースに書けません');
    await say(user, 'yy');
    expect(await within(dialog()).findByRole('alert')).toHaveTextContent('データベースに書けません');
    expect(within(dialog()).getByText('返信する')).toBeInTheDocument();
    expect(question()).toBe(Q.twoMinutes);
    expect(backend.db.items[0].status).toBe('inbox');
  });
});
