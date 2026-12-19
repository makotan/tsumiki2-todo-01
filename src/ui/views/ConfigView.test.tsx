// CONFIG 画面(screen-config、mouse-and-fields D20、sound-setting)
import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { item } from '../../domain/fixtures';
import { highlighted, list, menuItem, renderApp, rows, rowTitles } from '../../test/renderApp';

const CL = 'CONFIG';
const seed = {
  contexts: [{ id: 'pc', name: '@PC' }, { id: 'home', name: '@自宅' }],
  items: [item({ id: 'n1', title: 'N1', status: 'next', contextId: 'pc' })],
};
type User = Awaited<ReturnType<typeof renderApp>>['user'];
const openConfig = async (user: User) => {
  await user.click(menuItem('CONFIG'));
  return list(CL);
};
const row = (title: string) => rows(CL).find((r) => r.querySelector('.row-title')?.textContent === title)!;

describe('CONFIG の一覧', () => {
  it('SOUND の行、CONTEXTS の区切りとコンテキスト、末尾に + NEW を出す', async () => {
    const { user } = await renderApp(seed);
    await openConfig(user);
    expect(rowTitles(CL)).toEqual(['SOUND', '@PC', '@自宅', '+ NEW']);
    expect(within(list(CL)).getByText('CONTEXTS')).toHaveClass('ql-separator');
    expect(row('SOUND')).toHaveTextContent('ON');
    expect(highlighted(CL)).toHaveTextContent('SOUND');
  });

  it('Esc でメニューに戻る', async () => {
    const { user } = await renderApp(seed);
    await openConfig(user);
    await user.keyboard('{Escape}');
    expect(list(CL)).toHaveAttribute('data-focused', 'false');
  });
});

describe('SOUND(sound-setting)', () => {
  it('Enter で ON / OFF を切り替え、sound_enabled を保存する', async () => {
    const { user, backend } = await renderApp(seed);
    await openConfig(user);
    await user.keyboard('{Enter}');
    await waitFor(() => expect(row('SOUND')).toHaveTextContent('OFF'));
    expect(backend.db.settings.sound_enabled).toBe('false');
    await user.keyboard('{Enter}');
    await waitFor(() => expect(row('SOUND')).toHaveTextContent('ON'));
    expect(backend.db.settings.sound_enabled).toBe('true');
  });

  it('保存された OFF を出し、クリックで ON にする', async () => {
    const { user, backend } = await renderApp({ settings: { sound_enabled: 'false' } });
    await openConfig(user);
    expect(row('SOUND')).toHaveTextContent('OFF');
    await user.click(row('SOUND'));
    await waitFor(() => expect(row('SOUND')).toHaveTextContent('ON'));
    expect(backend.callsOf('set_setting')[0].args).toEqual({ key: 'sound_enabled', value: 'true' });
  });

  it('保存に失敗したら知らせる', async () => {
    const { user, backend } = await renderApp(seed);
    await openConfig(user);
    backend.failNext('set_setting', '書けない設定です');
    await user.keyboard('{Enter}');
    expect(await screen.findByRole('alert')).toHaveTextContent('書けない設定です');
    expect(row('SOUND')).toHaveTextContent('ON');
  });
});

describe('CONTEXTS', () => {
  it('+ NEW で一行の入力を出し、create_context で作る', async () => {
    const { user, backend } = await renderApp(seed);
    await openConfig(user);
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{Enter}');
    const dlg = await screen.findByRole('dialog', { name: 'NEW CONTEXT' });
    const input = within(dlg).getByRole('textbox', { name: 'NAME' });
    await waitFor(() => expect(input).toHaveFocus());
    await user.keyboard('@外出{Enter}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(backend.callsOf('create_context')[0].args).toEqual({ name: '@外出' });
    expect(rowTitles(CL)).toEqual(['SOUND', '@PC', '@自宅', '@外出', '+ NEW']);
  });

  it('同じ名前はバックエンドのエラーを窓に出し、閉じない', async () => {
    const { user } = await renderApp(seed);
    await openConfig(user);
    await user.click(row('+ NEW'));
    const dlg = await screen.findByRole('dialog', { name: 'NEW CONTEXT' });
    await user.type(within(dlg).getByRole('textbox', { name: 'NAME' }), '@PC');
    await user.click(within(dlg).getByRole('button', { name: 'OK' }));
    expect(await within(dlg).findByRole('alert')).toHaveTextContent('同じ名前のコンテキストがあります: @PC');
    expect(rowTitles(CL)).toEqual(['SOUND', '@PC', '@自宅', '+ NEW']);
  });

  it('コンテキストで Enter → [RENAME / DELETE / CANCEL]。RENAME で名前を変える', async () => {
    const { user, backend } = await renderApp(seed);
    await openConfig(user);
    await user.keyboard('{ArrowDown}{Enter}');
    const cmd = await screen.findByRole('dialog', { name: '@PC' });
    expect(within(cmd).getAllByRole('option').map((o) => o.textContent)).toEqual(['RENAME', 'DELETE', 'CANCEL']);
    await user.keyboard('{Enter}');
    const dlg = await screen.findByRole('dialog', { name: 'RENAME' });
    const input = within(dlg).getByRole('textbox', { name: 'NAME' });
    await waitFor(() => expect(input).toHaveFocus());
    expect(input).toHaveValue('@PC');
    await user.clear(input);
    await user.keyboard('@パソコン{Enter}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(backend.callsOf('rename_context')[0].args).toEqual({ id: 'pc', name: '@パソコン' });
    expect(rowTitles(CL)).toEqual(['SOUND', '@パソコン', '@自宅', '+ NEW']);
  });

  it('DELETE は確認の窓を出し、承認すると消す。付いていた項目の印は外れる', async () => {
    const { user, backend } = await renderApp(seed);
    await openConfig(user);
    await user.click(row('@PC'));
    const cmd = await screen.findByRole('dialog', { name: '@PC' });
    await user.click(within(cmd).getByRole('option', { name: 'DELETE' }));
    const confirm = await screen.findByRole('alertdialog');
    expect(backend.callsOf('delete_context')).toHaveLength(0);
    await user.click(within(confirm).getByRole('button', { name: 'DELETE' }));
    await waitFor(() => expect(rowTitles(CL)).toEqual(['SOUND', '@自宅', '+ NEW']));
    expect(backend.callsOf('delete_context')[0].args).toEqual({ id: 'pc' });
    expect(backend.db.items[0].contextId).toBeNull();
  });

  it('確認の窓の CANCEL では消さない', async () => {
    const { user, backend } = await renderApp(seed);
    await openConfig(user);
    await user.keyboard('{ArrowDown}{Enter}');
    await screen.findByRole('dialog', { name: '@PC' });
    await user.keyboard('{ArrowDown}{Enter}');
    const confirm = await screen.findByRole('alertdialog');
    await user.click(within(confirm).getByRole('button', { name: 'CANCEL' }));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(backend.callsOf('delete_context')).toHaveLength(0);
  });

  it('Backspace でも消せる(確認の窓を通す)。SOUND と + NEW では効かない', async () => {
    const { user, backend } = await renderApp(seed);
    await openConfig(user);
    await user.keyboard('{Backspace}');
    expect(screen.queryByRole('alertdialog')).toBeNull();
    await user.keyboard('{ArrowDown}{ArrowDown}{Backspace}');
    const confirm = await screen.findByRole('alertdialog');
    expect(confirm).toHaveTextContent('@自宅');
    await user.click(within(confirm).getByRole('button', { name: 'DELETE' }));
    await waitFor(() => expect(rowTitles(CL)).toEqual(['SOUND', '@PC', '+ NEW']));
    expect(backend.callsOf('delete_context')[0].args).toEqual({ id: 'home' });
    await user.keyboard('{ArrowDown}{Backspace}');
    expect(highlighted(CL)).toHaveTextContent('+ NEW');
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });

  it('CANCEL は何もせずに閉じる', async () => {
    const { user, backend } = await renderApp(seed);
    await openConfig(user);
    await user.keyboard('{ArrowDown}{Enter}');
    await screen.findByRole('dialog', { name: '@PC' });
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(backend.calls.filter((c) => c.cmd !== 'list_all')).toHaveLength(0);
  });
});
