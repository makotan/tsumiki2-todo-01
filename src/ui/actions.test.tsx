import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { item, project } from '../domain/fixtures';
import type { Context } from '../domain/types';
import { highlighted, list, menuItem, renderApp, rowTitles, rows } from '../test/renderApp';

const contexts: Context[] = [{ id: 'pc', name: '@PC' }, { id: 'home', name: '@自宅' }];
const captureDialog = () => screen.findByRole('dialog', { name: 'CAPTURE' });

describe('収集(item 6)', () => {
  it('C で窓を開き、Enter で Inbox に入れ、窓は開いたまま空になる。Esc で閉じる', async () => {
    const { user, backend } = await renderApp();
    await user.keyboard('c');
    const dlg = await captureDialog();
    const input = within(dlg).getByRole('textbox', { name: 'TITLE' });
    await waitFor(() => expect(input).toHaveFocus());
    await user.keyboard('牛乳を買う{Enter}');
    await waitFor(() => expect(backend.callsOf('create_item')).toHaveLength(1));
    expect(backend.callsOf('create_item')[0].args).toEqual({ title: '牛乳を買う' });
    await waitFor(() => expect(input).toHaveValue(''));
    expect(input).toHaveFocus();
    await user.keyboard('電池を買う{Enter}');
    await waitFor(() => expect(rowTitles('INBOX')).toEqual(['▶ PROCESS INBOX', '牛乳を買う', '電池を買う']));
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('Enter の後も入力欄を出したまま(空のときは案内の文字を出す)、フォーカスを保つ', async () => {
    const { user } = await renderApp();
    await user.keyboard('c');
    const dlg = await captureDialog();
    const input = within(dlg).getByRole('textbox', { name: 'TITLE' });
    expect(input).toHaveAttribute('placeholder', expect.stringContaining('入力'));
    await waitFor(() => expect(input).toHaveFocus());
    await user.keyboard('牛乳を買う{Enter}');
    expect(await within(dlg).findByRole('status')).toHaveTextContent('牛乳を買う');
    expect(within(dlg).getByRole('textbox', { name: 'TITLE' })).toBe(input);
    expect(input).toBeVisible();
    expect(input).toHaveValue('');
    expect(input).toHaveAttribute('placeholder', expect.stringContaining('次'));
    expect(input).toHaveFocus();
    // 知らせは入力欄の上に出す(入力欄が下に押し出されない)
    expect(within(dlg).getByRole('status').compareDocumentPosition(input) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('⌘N でも開く(一覧の中からでも)', async () => {
    const { user } = await renderApp();
    await user.click(menuItem('NEXT'));
    await user.keyboard('{Meta>}n{/Meta}');
    expect(await captureDialog()).toBeInTheDocument();
  });

  it('情報の帯の + CAPTURE でも開く', async () => {
    const { user } = await renderApp();
    await user.click(screen.getByRole('button', { name: '+ CAPTURE' }));
    expect(await captureDialog()).toBeInTheDocument();
  });

  it('空のまま Enter を押すと、何も足さずに知らせる', async () => {
    const { user, backend } = await renderApp();
    await user.keyboard('c');
    await captureDialog();
    await user.keyboard('   {Enter}');
    expect(await screen.findByText('題を入力してください')).toBeInTheDocument();
    expect(backend.callsOf('create_item')).toHaveLength(0);
  });

  it('日本語の変換中の Enter では足さない', async () => {
    const { user, backend } = await renderApp();
    await user.keyboard('c');
    const input = within(await captureDialog()).getByRole('textbox', { name: 'TITLE' });
    await user.type(input, 'かう');
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
    expect(backend.callsOf('create_item')).toHaveLength(0);
  });
});

describe('項目の詳細(item 7)', () => {
  const seed = {
    contexts,
    projects: [project({ id: 'p1', title: '引っ越し' }), project({ id: 'p2', title: '休止中', status: 'someday' })],
    items: [
      item({ id: 'n1', title: '見積もり', status: 'next', sortOrder: 1 }),
      item({ id: 'd1', title: '済んだこと', status: 'done', completedAt: '2026-12-01T00:00:00Z' }),
    ],
  };
  const openNext = async (user: Awaited<ReturnType<typeof renderApp>>['user']) => {
    await user.keyboard('{ArrowDown}{Enter}{Enter}');
    return screen.findByRole('dialog', { name: 'ITEM' });
  };

  it('Enter で開き、欄を直して Enter(メモ以外)で保存して閉じる', async () => {
    const { user, backend } = await renderApp(seed);
    const dlg = await openNext(user);
    const title = within(dlg).getByRole('textbox', { name: 'TITLE' });
    await waitFor(() => expect(title).toHaveFocus());
    await user.clear(title);
    await user.type(title, '見積もりを送る');
    await user.selectOptions(within(dlg).getByRole('combobox', { name: 'CONTEXT' }), '@PC');
    await user.selectOptions(within(dlg).getByRole('combobox', { name: 'PROJECT' }), '引っ越し');
    await user.type(within(dlg).getByRole('textbox', { name: 'WAITING FOR' }), '山田さん{Enter}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(backend.callsOf('update_item')[0].args).toEqual({
      id: 'n1', patch: { title: '見積もりを送る', contextId: 'pc', projectId: 'p1', waitingFor: '山田さん' },
    });
    expect(rowTitles('NEXT')).toEqual(['見積もりを送る']);
  });

  it('プロジェクトの選びは active のものとなし', async () => {
    const { user } = await renderApp(seed);
    const dlg = await openNext(user);
    const opts = within(within(dlg).getByRole('combobox', { name: 'PROJECT' })).getAllByRole('option');
    expect(opts.map((o) => o.textContent)).toEqual(['(なし)', '引っ越し']);
  });

  it('メモの欄の Enter は改行で、⌘Enter で保存する', async () => {
    const { user, backend } = await renderApp(seed);
    const dlg = await openNext(user);
    await user.click(within(dlg).getByRole('textbox', { name: 'NOTES' }));
    await user.keyboard('一行目{Enter}二行目');
    expect(screen.getByRole('dialog', { name: 'ITEM' })).toBeInTheDocument();
    await user.keyboard('{Meta>}{Enter}{/Meta}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(backend.callsOf('update_item')[0].args).toEqual({ id: 'n1', patch: { notes: '一行目\n二行目' } });
  });

  it('Tab / ⇧Tab で欄を移る', async () => {
    const { user } = await renderApp(seed);
    const dlg = await openNext(user);
    const title = within(dlg).getByRole('textbox', { name: 'TITLE' });
    await waitFor(() => expect(title).toHaveFocus());
    await user.tab();
    expect(within(dlg).getByRole('textbox', { name: 'NOTES' })).toHaveFocus();
    await user.tab({ shift: true });
    expect(title).toHaveFocus();
  });

  it('Esc は保存せずに閉じる', async () => {
    const { user, backend } = await renderApp(seed);
    const dlg = await openNext(user);
    await user.type(within(dlg).getByRole('textbox', { name: 'TITLE' }), 'ああ');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(backend.callsOf('update_item')).toHaveLength(0);
    // 閉じたあとは一覧に居る
    expect(list('NEXT')).toHaveAttribute('data-focused', 'true');
  });

  it('SAVE ボタンで保存し、TRASH ボタンでゴミ箱に移す', async () => {
    const { user, backend } = await renderApp(seed);
    let dlg = await openNext(user);
    await user.type(within(dlg).getByRole('textbox', { name: 'DATE' }), '2026-12-31');
    await user.click(within(dlg).getByRole('button', { name: 'SAVE' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(backend.callsOf('update_item')[0].args).toEqual({ id: 'n1', patch: { date: '2026-12-31' } });
    await user.keyboard('{Enter}');
    dlg = await screen.findByRole('dialog', { name: 'ITEM' });
    await user.click(within(dlg).getByRole('button', { name: 'TRASH' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(backend.callsOf('update_item')[1].args).toEqual({ id: 'n1', patch: { status: 'trash' } });
    expect(rows('NEXT')).toHaveLength(0);
  });

  it('状態は移せるものだけを出す(done → next / trash)', async () => {
    const { user } = await renderApp(seed);
    await user.click(menuItem('DONE'));
    await user.keyboard('{Enter}');
    const dlg = await screen.findByRole('dialog', { name: 'ITEM' });
    const opts = within(within(dlg).getByRole('combobox', { name: 'STATUS' })).getAllByRole('option');
    expect(opts.map((o) => (o as HTMLOptionElement).value)).toEqual(['done', 'next', 'trash']);
  });

  it('バックエンドが拒否した理由を窓に出し、窓は閉じない', async () => {
    const { user } = await renderApp(seed);
    const dlg = await openNext(user);
    await user.selectOptions(within(dlg).getByRole('combobox', { name: 'STATUS' }), 'calendar');
    await user.click(within(dlg).getByRole('button', { name: 'SAVE' }));
    expect(await within(dlg).findByRole('alert')).toHaveTextContent('日付指定(calendar)には日付が要ります');
    expect(screen.getByRole('dialog', { name: 'ITEM' })).toBeInTheDocument();
  });
});

describe('完了とゴミ箱(item 8)', () => {
  const seed = {
    items: [
      item({ id: 'n1', title: 'A', status: 'next', sortOrder: 1 }),
      item({ id: 'n2', title: 'B', status: 'next', sortOrder: 2 }),
      item({ id: 'd1', title: '済み', status: 'done', completedAt: '2026-12-01T00:00:00Z' }),
    ],
  };
  it('Space で完了にし、EXP が増える', async () => {
    const { user, backend } = await renderApp(seed);
    expect(screen.getByTestId('exp-total')).toHaveTextContent('10');
    await user.keyboard('{ArrowDown}{Enter} ');
    await waitFor(() => expect(rowTitles('NEXT')).toEqual(['B']));
    expect(backend.callsOf('update_item')[0].args).toEqual({ id: 'n1', patch: { status: 'done' } });
    expect(screen.getByTestId('exp-total')).toHaveTextContent('20');
    expect(highlighted('NEXT')).toHaveTextContent('B');
  });

  it('行のチェックボックスでも完了にする', async () => {
    const { user, backend } = await renderApp(seed);
    await user.click(menuItem('NEXT'));
    await user.click(within(rows('NEXT')[1]).getByRole('checkbox'));
    await waitFor(() => expect(backend.callsOf('update_item')[0].args).toEqual({ id: 'n2', patch: { status: 'done' } }));
    // チェックボックスのクリックで詳細は開かない
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('Backspace でゴミ箱に移す。DONE でも移せる', async () => {
    const { user, backend } = await renderApp(seed);
    await user.click(menuItem('DONE'));
    await user.keyboard('{Backspace}');
    await waitFor(() => expect(backend.callsOf('update_item')[0].args).toEqual({ id: 'd1', patch: { status: 'trash' } }));
  });

  it('DONE では Space は効かない', async () => {
    const { user, backend } = await renderApp(seed);
    await user.click(menuItem('DONE'));
    await user.keyboard(' ');
    expect(backend.callsOf('update_item')).toHaveLength(0);
  });

  it('PROCESS INBOX の行では Space も Backspace も効かない', async () => {
    const { user, backend } = await renderApp({ items: [item({ id: 'i1', status: 'inbox' })] });
    await user.keyboard('{Enter} {Backspace}');
    expect(backend.callsOf('update_item')).toHaveLength(0);
  });

  it('失敗したら理由を出す', async () => {
    const { user, backend } = await renderApp(seed);
    backend.failNext('update_item', 'その状態には移せません: next → done');
    await user.keyboard('{ArrowDown}{Enter} ');
    expect(await screen.findByRole('alert')).toHaveTextContent('その状態には移せません');
  });
});

describe('TRASH の命令の窓(item 9)', () => {
  const seed = {
    items: [
      item({ id: 't1', title: '捨てた', status: 'trash', trashedFrom: 'next', sortOrder: 1 }),
      item({ id: 't2', title: '捨てた完了', status: 'trash', trashedFrom: 'done', completedAt: '2026-12-01T00:00:00Z', sortOrder: 2 }),
    ],
  };
  const openTrash = async (user: Awaited<ReturnType<typeof renderApp>>['user']) => {
    await user.click(menuItem('TRASH'));
    await user.keyboard('{Enter}');
    return screen.findByRole('dialog', { name: 'TRASH' });
  };

  it('Enter で [RESTORE / EMPTY ALL / CANCEL] を出し、RESTORE で元に戻す', async () => {
    const { user, backend } = await renderApp(seed);
    const dlg = await openTrash(user);
    expect(within(dlg).getAllByRole('option').map((o) => o.textContent)).toEqual(['RESTORE', 'EMPTY ALL', 'CANCEL']);
    await user.keyboard('{Enter}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(backend.callsOf('restore_item')[0].args).toEqual({ id: 't1' });
    expect(rowTitles('TRASH')).toEqual(['捨てた完了']);
  });

  it('CANCEL と Esc は何もせずに閉じる', async () => {
    const { user, backend } = await renderApp(seed);
    await openTrash(user);
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await openTrash(user);
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(backend.calls.filter((c) => c.cmd !== 'list_all')).toHaveLength(0);
  });

  it('EMPTY ALL は確認の窓を出し、承認すると empty_trash を呼んで件数を出す', async () => {
    const { user, backend } = await renderApp(seed);
    await openTrash(user);
    await user.keyboard('{ArrowDown}{Enter}');
    const confirm = await screen.findByRole('alertdialog');
    expect(backend.callsOf('empty_trash')).toHaveLength(0);
    await user.click(within(confirm).getByRole('button', { name: 'EMPTY' }));
    await waitFor(() => expect(backend.callsOf('empty_trash')).toHaveLength(1));
    expect(await screen.findByText('2 件を消しました')).toBeInTheDocument();
    expect(rows('TRASH')).toHaveLength(0);
    // D17: 完了していた 1 件の EXP は残る
    expect(screen.getByTestId('exp-total')).toHaveTextContent('10');
  });

  it('確認の窓で CANCEL を押すと消さない', async () => {
    const { user, backend } = await renderApp(seed);
    await openTrash(user);
    await user.keyboard('{ArrowDown}{Enter}');
    const confirm = await screen.findByRole('alertdialog');
    await user.click(within(confirm).getByRole('button', { name: 'CANCEL' }));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(backend.callsOf('empty_trash')).toHaveLength(0);
  });

  it('TRASH では Backspace も S も効かない', async () => {
    const { user, backend } = await renderApp(seed);
    await user.click(menuItem('TRASH'));
    await user.keyboard('{Backspace}s');
    expect(backend.calls.filter((c) => c.cmd !== 'list_all')).toHaveLength(0);
    expect(list('TRASH').querySelector('[data-grabbed]')).toBeNull();
  });
});
