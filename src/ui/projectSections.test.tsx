// DONE と TRASH の下段のプロジェクト(D19、engage-filter-projects)
import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { item, project } from '../domain/fixtures';
import { highlighted, list, menuItem, renderApp, rows, rowTitles } from '../test/renderApp';

const seed = {
  projects: [
    project({ id: 'a', title: 'Active P', status: 'active', sortOrder: 1 }),
    project({ id: 'd2', title: 'Done 2', status: 'done', sortOrder: 3 }),
    project({ id: 'd1', title: 'Done 1', status: 'done', sortOrder: 2 }),
    project({ id: 't1', title: 'Trash P', status: 'trash', sortOrder: 4 }),
  ],
  items: [
    item({ id: 'x', title: '終えた', status: 'done', completedAt: '2026-12-01T00:00:00Z' }),
    item({ id: 'y', title: '捨てた', status: 'trash', trashedFrom: 'next', sortOrder: 1 }),
  ],
};

describe('DONE の下段のプロジェクト', () => {
  it('項目の下に PROJECTS の区切りを置き、done のプロジェクトを sort_order 順に出す', async () => {
    const { user } = await renderApp(seed);
    await user.click(menuItem('DONE'));
    expect(rowTitles('DONE')).toEqual(['終えた', 'Done 1', 'Done 2']);
    expect(within(list('DONE')).getByText('PROJECTS')).toHaveClass('ql-separator');
  });

  it('プロジェクトの行で Enter → [RESTORE / CANCEL]。RESTORE で active に戻す', async () => {
    const { user, backend } = await renderApp(seed);
    await user.click(menuItem('DONE'));
    await user.keyboard('{ArrowDown}');
    expect(highlighted('DONE')).toHaveTextContent('Done 1');
    await user.keyboard('{Enter}');
    const dlg = await screen.findByRole('dialog', { name: 'Done 1' });
    expect(within(dlg).getAllByRole('option').map((o) => o.textContent)).toEqual(['RESTORE', 'CANCEL']);
    await user.keyboard('{Enter}');
    await waitFor(() => expect(rowTitles('DONE')).toEqual(['終えた', 'Done 2']));
    expect(backend.callsOf('update_project')[0].args).toEqual({ id: 'd1', patch: { status: 'active' } });
    await user.click(menuItem('PROJECTS'));
    expect(rowTitles('PROJECTS')).toEqual(['Active P', 'Done 1', '+ NEW PROJECT']);
  });

  it('項目の行はこれまでどおり詳細の窓。プロジェクトの行では Space・Backspace・S は効かない', async () => {
    const { user, backend } = await renderApp(seed);
    await user.click(menuItem('DONE'));
    await user.keyboard('{Enter}');
    expect(within(await screen.findByRole('dialog')).getByRole('textbox', { name: 'TITLE' })).toHaveValue('終えた');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await user.keyboard('{ArrowDown} {Backspace}s');
    expect(backend.calls.filter((c) => c.cmd !== 'list_all')).toHaveLength(0);
    expect(list('DONE').querySelector('[data-grabbed]')).toBeNull();
  });

  it('done のプロジェクトが無ければ区切りを出さない', async () => {
    const { user } = await renderApp({ items: seed.items });
    await user.click(menuItem('DONE'));
    expect(within(list('DONE')).queryByText('PROJECTS')).toBeNull();
  });
});

describe('TRASH の下段のプロジェクト', () => {
  it('ゴミ箱の項目の下に trash のプロジェクトを出し、クリック → RESTORE で active に戻す', async () => {
    const { user, backend } = await renderApp(seed);
    await user.click(menuItem('TRASH'));
    expect(rowTitles('TRASH')).toEqual(['捨てた', 'Trash P']);
    const projRow = rows('TRASH')[1];
    await user.click(projRow);
    const dlg = await screen.findByRole('dialog', { name: 'Trash P' });
    expect(within(dlg).getAllByRole('option').map((o) => o.textContent)).toEqual(['RESTORE', 'EMPTY ALL', 'CANCEL']);
    await user.click(within(dlg).getByRole('option', { name: 'RESTORE' }));
    await waitFor(() => expect(rowTitles('TRASH')).toEqual(['捨てた']));
    expect(backend.callsOf('update_project')[0].args).toEqual({ id: 't1', patch: { status: 'active' } });
  });

  it('CANCEL は何もせずに閉じる。項目の行は [RESTORE / EMPTY ALL / CANCEL] のまま', async () => {
    const { user, backend } = await renderApp(seed);
    await user.click(menuItem('TRASH'));
    await user.keyboard('{ArrowDown}{Enter}');
    await screen.findByRole('dialog', { name: 'Trash P' });
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(backend.calls.filter((c) => c.cmd !== 'list_all')).toHaveLength(0);
    await user.keyboard('{ArrowUp}{Enter}');
    const dlg = await screen.findByRole('dialog', { name: 'TRASH' });
    expect(within(dlg).getAllByRole('option').map((o) => o.textContent)).toEqual(['RESTORE', 'EMPTY ALL', 'CANCEL']);
  });

  it('項目が空でもプロジェクトだけを出し、「ゴミ箱は空です」は出さない', async () => {
    const { user } = await renderApp({ projects: seed.projects });
    await user.click(menuItem('TRASH'));
    expect(rowTitles('TRASH')).toEqual(['Trash P']);
    expect(screen.queryByText('ゴミ箱は空です')).toBeNull();
  });
});

// D23a: プロジェクトだけが残るゴミ箱も空にできる
describe('TRASH のプロジェクトの行から EMPTY ALL(D23a)', () => {
  const only = { projects: [project({ id: 't1', title: 'Trash P', status: 'trash', sortOrder: 4 })] };

  it('キーボード: Enter → EMPTY ALL → 確認で empty_trash を呼び、プロジェクトが消える', async () => {
    const { user, backend } = await renderApp(only);
    await user.click(menuItem('TRASH'));
    await user.keyboard('{Enter}');
    await screen.findByRole('dialog', { name: 'Trash P' });
    await user.keyboard('{ArrowDown}{Enter}');
    const confirm = await screen.findByRole('alertdialog');
    expect(backend.callsOf('empty_trash')).toHaveLength(0);
    await user.click(within(confirm).getByRole('button', { name: 'EMPTY' }));
    await waitFor(() => expect(backend.callsOf('empty_trash')).toHaveLength(1));
    await waitFor(() => expect(rows('TRASH')).toHaveLength(0));
  });

  it('マウス: 行クリック → EMPTY ALL をクリック → 確認で EMPTY', async () => {
    const { user, backend } = await renderApp(only);
    await user.click(menuItem('TRASH'));
    await user.click(rows('TRASH')[0]);
    const dlg = await screen.findByRole('dialog', { name: 'Trash P' });
    await user.click(within(dlg).getByRole('option', { name: 'EMPTY ALL' }));
    const confirm = await screen.findByRole('alertdialog');
    await user.click(within(confirm).getByRole('button', { name: 'EMPTY' }));
    await waitFor(() => expect(backend.callsOf('empty_trash')).toHaveLength(1));
    await waitFor(() => expect(rows('TRASH')).toHaveLength(0));
  });
});

// D23b: メニューにフォーカスがあるとき、左の窓の行をクリックしたらフォーカスが左に移る
describe('左の窓の行のクリックでフォーカスが移る(D23b)', () => {
  const data = {
    items: [item({ id: 'i1', title: 'I1', status: 'inbox' }), item({ id: 'i2', title: 'I2', status: 'inbox', sortOrder: 2 })],
    projects: [project({ id: 'a', title: 'A', status: 'active', sortOrder: 1 }), project({ id: 'b', title: 'B', status: 'active', sortOrder: 2 })],
  };

  // メニューにフォーカスを戻すため、いったん入って Esc で出る
  async function menuFocused(label: string) {
    const r = await renderApp(data);
    await r.user.click(menuItem(label));
    await r.user.keyboard('{Escape}');
    expect(list(label)).toHaveAttribute('data-focused', 'false');
    return r;
  }

  const closeDialog = async (user: Awaited<ReturnType<typeof renderApp>>['user']) => {
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  };

  it('INBOX', async () => {
    const { user } = await menuFocused('INBOX');
    await user.click(rows('INBOX')[1]);
    await closeDialog(user);
    await user.keyboard('{ArrowDown}');
    expect(highlighted('INBOX')).toHaveTextContent('I2');
  });

  it('PROJECTS', async () => {
    const { user } = await menuFocused('PROJECTS');
    await user.click(rows('PROJECTS')[0]);
    await closeDialog(user);
    await user.keyboard('{ArrowDown}');
    expect(highlighted('PROJECTS')).toHaveTextContent('B');
  });

  it('CONFIG', async () => {
    const { user } = await menuFocused('CONFIG');
    await user.click(rows('CONFIG')[0]);
    await user.keyboard('{ArrowDown}');
    expect(highlighted('CONFIG')).toHaveTextContent('+ NEW');
  });
});
