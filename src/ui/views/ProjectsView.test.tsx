// PROJECTS 画面(screen-projects、row-commands D19、engage-filter-projects D18、D8、D22a)
import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { item, project } from '../../domain/fixtures';
import { highlighted, list, menuItem, renderApp, rows, rowTitles } from '../../test/renderApp';
import { onDragEndFor } from '../list/dragEnd';

const seed = {
  projects: [
    project({ id: 'p1', title: 'Alpha', status: 'active', sortOrder: 1 }),
    project({ id: 'p2', title: 'Beta', status: 'active', sortOrder: 2 }),
    project({ id: 'p3', title: 'Gamma', status: 'someday', sortOrder: 3 }),
    project({ id: 'p4', title: 'Delta', status: 'someday', sortOrder: 4 }),
    project({ id: 'p5', title: 'Done P', status: 'done', sortOrder: 5 }),
    project({ id: 'p6', title: 'Trash P', status: 'trash', sortOrder: 6 }),
  ],
  items: [
    item({ id: 'a1', title: 'A1', status: 'next', projectId: 'p1', sortOrder: 1 }),
    item({ id: 'a2', title: 'A2', status: 'waiting', projectId: 'p1', sortOrder: 2 }),
    item({ id: 'a3', title: 'A3', status: 'done', projectId: 'p1', sortOrder: 3, completedAt: '2026-12-01T00:00:00Z' }),
    item({ id: 'a4', title: 'A4', status: 'next', projectId: 'p1', sortOrder: 4 }),
  ],
};
type User = Awaited<ReturnType<typeof renderApp>>['user'];

const PL = 'PROJECTS';
const row = (title: string) => rows(PL).find((r) => r.querySelector('.row-title')?.textContent === title)!;
const openProjects = async (user: User) => {
  await user.click(menuItem('PROJECTS'));
  return list(PL);
};
const commandsOf = (dlg: HTMLElement) => within(dlg).getAllByRole('option').map((o) => o.textContent);
const others = (backend: Awaited<ReturnType<typeof renderApp>>['backend']) =>
  backend.calls.filter((c) => c.cmd !== 'list_all');

describe('PROJECTS の一覧(D19・D8)', () => {
  it('active を先に、someday を SOMEDAY の区切りの下に薄く出し、末尾に + NEW PROJECT を置く', async () => {
    const { user } = await renderApp(seed);
    await openProjects(user);
    expect(rowTitles(PL)).toEqual(['Alpha', 'Beta', 'Gamma', 'Delta', '+ NEW PROJECT']);
    expect(within(list(PL)).getByText('SOMEDAY')).toHaveClass('ql-separator');
    expect(row('Gamma')).toHaveAttribute('data-dim', 'true');
    expect(row('Alpha')).not.toHaveAttribute('data-dim');
    // 次の行動の数と NO NEXT ACTION の印(active だけ)
    expect(row('Alpha').querySelector('.row-count')).toHaveTextContent('NEXT 2');
    expect(row('Alpha')).not.toHaveTextContent('NO NEXT ACTION');
    expect(row('Beta')).toHaveTextContent('NO NEXT ACTION');
    expect(row('Gamma')).not.toHaveTextContent('NO NEXT ACTION');
    expect(highlighted(PL)).toHaveTextContent('Alpha');
  });

  it('someday が無ければ区切りを出さない', async () => {
    const { user } = await renderApp({ projects: [project({ id: 'p1', title: 'Alpha' })] });
    await openProjects(user);
    expect(within(list(PL)).queryByText('SOMEDAY')).toBeNull();
  });

  it('Esc でメニューに戻る', async () => {
    const { user } = await renderApp(seed);
    await openProjects(user);
    await user.keyboard('{Escape}');
    expect(list(PL)).toHaveAttribute('data-focused', 'false');
    expect(screen.getByRole('listbox', { name: 'MENU' })).toHaveAttribute('data-focused', 'true');
  });
});

describe('PROJECTS の命令の窓(D19)', () => {
  it('Enter で [OPEN / RENAME / SOMEDAY / DONE / TRASH / CANCEL] を出す。someday では ACTIVE', async () => {
    const { user } = await renderApp(seed);
    await openProjects(user);
    await user.keyboard('{Enter}');
    let dlg = await screen.findByRole('dialog', { name: 'Alpha' });
    expect(commandsOf(dlg)).toEqual(['OPEN', 'RENAME', 'SOMEDAY', 'DONE', 'TRASH', 'CANCEL']);
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    dlg = await screen.findByRole('dialog', { name: 'Gamma' });
    expect(commandsOf(dlg)).toEqual(['OPEN', 'RENAME', 'ACTIVE', 'DONE', 'TRASH', 'CANCEL']);
  });

  it('SOMEDAY で someday にし、someday の群の末尾に移る', async () => {
    const { user, backend } = await renderApp(seed);
    await openProjects(user);
    await user.keyboard('{Enter}');
    await screen.findByRole('dialog', { name: 'Alpha' });
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    await waitFor(() => expect(rowTitles(PL)).toEqual(['Beta', 'Gamma', 'Delta', 'Alpha', '+ NEW PROJECT']));
    expect(backend.callsOf('update_project')[0].args).toEqual({ id: 'p1', patch: { status: 'someday' } });
    expect(row('Alpha')).toHaveAttribute('data-dim', 'true');
  });

  it('ACTIVE で someday から active に戻す(マウス)', async () => {
    const { user, backend } = await renderApp(seed);
    await openProjects(user);
    await user.click(row('Gamma'));
    const dlg = await screen.findByRole('dialog', { name: 'Gamma' });
    await user.click(within(dlg).getByRole('option', { name: 'ACTIVE' }));
    await waitFor(() => expect(rowTitles(PL)).toEqual(['Alpha', 'Beta', 'Gamma', 'Delta', '+ NEW PROJECT']));
    expect(backend.callsOf('update_project')[0].args).toEqual({ id: 'p3', patch: { status: 'active' } });
    expect(row('Gamma')).not.toHaveAttribute('data-dim');
    expect(row('Gamma')).toHaveTextContent('NO NEXT ACTION');
  });

  it('DONE と TRASH で状態を変え、一覧から消える。行動には触らない', async () => {
    const { user, backend } = await renderApp(seed);
    await openProjects(user);
    await user.keyboard('{Enter}');
    await screen.findByRole('dialog', { name: 'Alpha' });
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{Enter}');
    await waitFor(() => expect(rowTitles(PL)).toEqual(['Beta', 'Gamma', 'Delta', '+ NEW PROJECT']));
    expect(backend.callsOf('update_project')[0].args).toEqual({ id: 'p1', patch: { status: 'done' } });

    await user.click(row('Beta'));
    const dlg = await screen.findByRole('dialog', { name: 'Beta' });
    await user.click(within(dlg).getByRole('option', { name: 'TRASH' }));
    await waitFor(() => expect(rowTitles(PL)).toEqual(['Gamma', 'Delta', '+ NEW PROJECT']));
    expect(backend.callsOf('update_project')[1].args).toEqual({ id: 'p2', patch: { status: 'trash' } });
    expect(backend.callsOf('update_item')).toHaveLength(0);
  });

  it('RENAME で一行の入力を出し、Enter で名前を変える', async () => {
    const { user, backend } = await renderApp(seed);
    await openProjects(user);
    await user.keyboard('{Enter}');
    await screen.findByRole('dialog', { name: 'Alpha' });
    await user.keyboard('{ArrowDown}{Enter}');
    const dlg = await screen.findByRole('dialog', { name: 'RENAME' });
    const input = within(dlg).getByRole('textbox', { name: 'TITLE' });
    await waitFor(() => expect(input).toHaveFocus());
    expect(input).toHaveValue('Alpha');
    await user.clear(input);
    await user.keyboard('Alpha 2{Enter}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(backend.callsOf('update_project')[0].args).toEqual({ id: 'p1', patch: { title: 'Alpha 2' } });
    expect(rowTitles(PL)[0]).toBe('Alpha 2');
  });

  it('RENAME で空にするとバックエンドのエラーを窓に出し、閉じない', async () => {
    const { user } = await renderApp(seed);
    await openProjects(user);
    await user.keyboard('{Enter}');
    await screen.findByRole('dialog', { name: 'Alpha' });
    await user.keyboard('{ArrowDown}{Enter}');
    const dlg = await screen.findByRole('dialog', { name: 'RENAME' });
    await user.clear(within(dlg).getByRole('textbox', { name: 'TITLE' }));
    await user.keyboard('{Enter}');
    expect(await within(dlg).findByRole('alert')).toHaveTextContent('題を入力してください');
    expect(screen.getByRole('dialog', { name: 'RENAME' })).toBeInTheDocument();
  });

  it('CANCEL は何もせずに閉じる', async () => {
    const { user, backend } = await renderApp(seed);
    await openProjects(user);
    await user.keyboard('{Enter}');
    const dlg = await screen.findByRole('dialog', { name: 'Alpha' });
    await user.click(within(dlg).getByRole('option', { name: 'CANCEL' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(others(backend)).toHaveLength(0);
  });

  it('バックエンドの失敗を知らせる', async () => {
    const { user, backend } = await renderApp(seed);
    await openProjects(user);
    backend.failNext('update_project', '見つかりません: projects p1');
    await user.keyboard('{Enter}');
    await screen.findByRole('dialog', { name: 'Alpha' });
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{Enter}');
    expect(await screen.findByRole('alert')).toHaveTextContent('見つかりません: projects p1');
  });
});

describe('+ NEW PROJECT(要望 6)', () => {
  it('Enter で一行の入力を出し、create_project で作る。active の末尾に並ぶ', async () => {
    const { user, backend } = await renderApp(seed);
    await openProjects(user);
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}');
    expect(highlighted(PL)).toHaveTextContent('+ NEW PROJECT');
    await user.keyboard('{Enter}');
    const dlg = await screen.findByRole('dialog', { name: 'NEW PROJECT' });
    await waitFor(() => expect(within(dlg).getByRole('textbox', { name: 'TITLE' })).toHaveFocus());
    await user.keyboard('引っ越し{Enter}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(backend.callsOf('create_project')[0].args).toEqual({ title: '引っ越し' });
    expect(rowTitles(PL)).toEqual(['Alpha', 'Beta', '引っ越し', 'Gamma', 'Delta', '+ NEW PROJECT']);
    expect(row('引っ越し')).toHaveTextContent('NO NEXT ACTION');
  });

  it('マウスでも作れる(クリックと OK)。Esc で作らずに閉じる', async () => {
    const { user, backend } = await renderApp();
    await openProjects(user);
    await user.click(row('+ NEW PROJECT'));
    let dlg = await screen.findByRole('dialog', { name: 'NEW PROJECT' });
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(backend.callsOf('create_project')).toHaveLength(0);
    await user.click(row('+ NEW PROJECT'));
    dlg = await screen.findByRole('dialog', { name: 'NEW PROJECT' });
    await user.type(within(dlg).getByRole('textbox', { name: 'TITLE' }), '旅行');
    await user.click(within(dlg).getByRole('button', { name: 'OK' }));
    await waitFor(() => expect(rowTitles(PL)).toEqual(['旅行', '+ NEW PROJECT']));
  });
});

describe('プロジェクトの中の行動(D18)', () => {
  const openAlpha = async (user: User) => {
    await openProjects(user);
    await user.keyboard('{Enter}');
    await screen.findByRole('dialog', { name: 'Alpha' });
    await user.keyboard('{Enter}'); // OPEN
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    return list('Alpha');
  };

  it('OPEN で done と trash を除いた行動を sort_order 順に出し、末尾に + ADD ACTION。Esc で一覧に戻る', async () => {
    const { user } = await renderApp(seed);
    await openAlpha(user);
    expect(rowTitles('Alpha')).toEqual(['A1', 'A2', 'A4', '+ ADD ACTION']);
    expect(highlighted('Alpha')).toHaveTextContent('A1');
    await user.keyboard('{Escape}');
    expect(rowTitles(PL)).toEqual(['Alpha', 'Beta', 'Gamma', 'Delta', '+ NEW PROJECT']);
    expect(highlighted(PL)).toHaveTextContent('Alpha');
    expect(list(PL)).toHaveAttribute('data-focused', 'true');
  });

  it('Enter で項目の詳細の窓を開く', async () => {
    const { user } = await renderApp(seed);
    await openAlpha(user);
    await user.keyboard('{ArrowDown}{Enter}');
    const dlg = await screen.findByRole('dialog');
    expect(within(dlg).getByRole('textbox', { name: 'TITLE' })).toHaveValue('A2');
  });

  it('+ ADD ACTION で next の行動を作り、NO NEXT ACTION の印が消える', async () => {
    const { user, backend } = await renderApp(seed);
    await openProjects(user);
    expect(row('Beta')).toHaveTextContent('NO NEXT ACTION');
    await user.click(row('Beta'));
    const cmd = await screen.findByRole('dialog', { name: 'Beta' });
    await user.click(within(cmd).getByRole('option', { name: 'OPEN' }));
    await waitFor(() => expect(rowTitles('Beta')).toEqual(['+ ADD ACTION']));
    await user.keyboard('{Enter}');
    const dlg = await screen.findByRole('dialog', { name: 'ADD ACTION' });
    await waitFor(() => expect(within(dlg).getByRole('textbox', { name: 'TITLE' })).toHaveFocus());
    await user.keyboard('見積もりを取る{Enter}');
    await waitFor(() => expect(rowTitles('Beta')).toEqual(['見積もりを取る', '+ ADD ACTION']));
    expect(backend.callsOf('create_item')[0].args).toEqual({ title: '見積もりを取る', status: 'next', projectId: 'p2' });
    await user.keyboard('{Escape}');
    expect(row('Beta')).not.toHaveTextContent('NO NEXT ACTION');
    expect(row('Beta').querySelector('.row-count')).toHaveTextContent('NEXT 1');
  });

  it('Space で完了にし、次の行動が 0 件になると NO NEXT ACTION の印が出る', async () => {
    const { user, backend } = await renderApp(seed);
    await openAlpha(user);
    await user.keyboard(' ');
    await waitFor(() => expect(rowTitles('Alpha')).toEqual(['A2', 'A4', '+ ADD ACTION']));
    expect(backend.callsOf('update_item')[0].args).toEqual({ id: 'a1', patch: { status: 'done' } });
    await user.keyboard('{ArrowDown}{Backspace}');
    await waitFor(() => expect(rowTitles('Alpha')).toEqual(['A2', '+ ADD ACTION']));
    expect(backend.callsOf('update_item')[1].args).toEqual({ id: 'a4', patch: { status: 'trash' } });
    await user.keyboard('{Escape}');
    expect(row('Alpha')).toHaveTextContent('NO NEXT ACTION');
  });

  it('行のチェックボックスでも完了にできる', async () => {
    const { user, backend } = await renderApp(seed);
    await openAlpha(user);
    const boxes = within(list('Alpha')).getAllByRole('checkbox', { name: '完了にする' });
    await user.click(boxes[1]);
    await waitFor(() => expect(backend.callsOf('update_item')[0].args).toEqual({ id: 'a2', patch: { status: 'done' } }));
  });

  it('S で入れ替え、行動の id だけを reorder_items に渡す', async () => {
    const { user, backend } = await renderApp(seed);
    await openAlpha(user);
    await user.keyboard('s{ArrowDown}{ArrowDown}');
    expect(list('Alpha').querySelector('[data-grabbed="true"]')).toHaveTextContent('A1');
    // + ADD ACTION の行は入れ替えの相手にならない
    await user.keyboard('{ArrowDown}');
    expect(highlighted('Alpha')).toHaveTextContent('A4');
    await user.keyboard('{Enter}');
    await waitFor(() => expect(rowTitles('Alpha')).toEqual(['A4', 'A2', 'A1', '+ ADD ACTION']));
    expect(backend.callsOf('reorder_items')[0].args).toEqual({ ids: ['a4', 'a2', 'a1'] });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('入れ替えの途中の Esc は取りやめるだけで、一覧からは出ない', async () => {
    const { user, backend } = await renderApp(seed);
    await openAlpha(user);
    await user.keyboard('s{Escape}');
    expect(list('Alpha').querySelector('[data-grabbed]')).toBeNull();
    expect(rowTitles('Alpha')[0]).toBe('A1');
    expect(backend.callsOf('reorder_items')).toHaveLength(0);
  });

  it('行動はドラッグで並べ替えられる(取っ手がある)', async () => {
    const { user } = await renderApp(seed);
    await openAlpha(user);
    expect(list('Alpha').querySelectorAll('[data-sortable="true"]')).toHaveLength(3);
  });
});

describe('プロジェクトの並べ替え(D22a)', () => {
  it('S で同じ群の中を入れ替え、reorder_projects にその群の id だけを渡す', async () => {
    const { user, backend } = await renderApp(seed);
    await openProjects(user);
    await user.keyboard('{ArrowDown}{ArrowDown}s{ArrowDown}{Enter}');
    await waitFor(() => expect(rowTitles(PL)).toEqual(['Alpha', 'Beta', 'Delta', 'Gamma', '+ NEW PROJECT']));
    expect(backend.callsOf('reorder_projects')[0].args).toEqual({ ids: ['p4', 'p3'] });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('つかんでいる間、カーソルは群の外に出ない(群をまたいで入れ替えられない)', async () => {
    const { user, backend } = await renderApp(seed);
    await openProjects(user);
    await user.keyboard('{ArrowDown}s{ArrowDown}{ArrowDown}');
    expect(highlighted(PL)).toHaveTextContent('Beta');
    await user.keyboard('{ArrowUp}{Enter}');
    await waitFor(() => expect(backend.callsOf('reorder_projects')[0].args).toEqual({ ids: ['p2', 'p1'] }));
    await user.keyboard('{ArrowDown}{ArrowDown}s{ArrowUp}{ArrowUp}{ArrowUp}');
    expect(highlighted(PL)).toHaveTextContent('Gamma');
  });

  it('群の外の行をクリックしても入れ替えず、つかみを外す', async () => {
    const { user, backend } = await renderApp(seed);
    await openProjects(user);
    await user.keyboard('s');
    await user.click(row('Gamma'));
    expect(list(PL).querySelector('[data-grabbed]')).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(backend.callsOf('reorder_projects')).toHaveLength(0);
  });

  it('群ごとにドラッグの取っ手がある(+ NEW PROJECT には無い)', async () => {
    const { user } = await renderApp(seed);
    await openProjects(user);
    expect(list(PL).querySelectorAll('[data-sortable="true"]')).toHaveLength(4);
    expect(row('+ NEW PROJECT')).not.toHaveAttribute('data-sortable');
  });

  it('ドラッグの終了で、見えている群の外へ落としたときは呼ばない', () => {
    const reorder = vi.fn();
    const handler = onDragEndFor(['p1', 'p2'], reorder);
    handler({ active: { id: 'p1' }, over: { id: 'p3' } });
    expect(reorder).not.toHaveBeenCalled();
    handler({ active: { id: 'p1' }, over: { id: 'p2' } });
    expect(reorder).toHaveBeenCalledWith(['p2', 'p1']);
  });
});
