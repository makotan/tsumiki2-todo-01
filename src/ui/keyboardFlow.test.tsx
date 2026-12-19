import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { highlighted, list, renderApp, rowTitles } from '../test/renderApp';

describe('キーボードだけで通す', () => {
  it('収集 → INBOX の一覧 → 詳細で NEXT に移す → NEXT で完了 → DONE に出る', async () => {
    const { user } = await renderApp();
    // 収集
    await user.keyboard('c');
    const dlg = await screen.findByRole('dialog', { name: 'CAPTURE' });
    await waitFor(() => expect(within(dlg).getByRole('textbox', { name: 'TITLE' })).toHaveFocus());
    await user.keyboard('資料を印刷する{Enter}');
    await waitFor(() => expect(within(dlg).getByRole('textbox', { name: 'TITLE' })).toHaveValue(''));
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    // INBOX の一覧に入り、項目の行へ
    await user.keyboard('{Enter}{ArrowDown}');
    expect(highlighted('INBOX')).toHaveTextContent('資料を印刷する');
    // 詳細の窓で状態を next にして Enter で保存
    await user.keyboard('{Enter}');
    const detail = await screen.findByRole('dialog', { name: 'ITEM' });
    await waitFor(() => expect(within(detail).getByRole('textbox', { name: 'TITLE' })).toHaveFocus());
    await user.tab(); // NOTES
    await user.tab(); // STATUS
    expect(within(detail).getByRole('combobox', { name: 'STATUS' })).toHaveFocus();
    await user.keyboard('{ArrowRight}'); // ←/→ で選びを回す: inbox → next
    expect(within(detail).getByRole('combobox', { name: 'STATUS' })).toHaveValue('next');
    await user.keyboard('{Enter}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(rowTitles('INBOX')).toEqual(['▶ PROCESS INBOX']);
    // メニューに戻って NEXT へ
    await user.keyboard('{Escape}{ArrowDown}{Enter}');
    expect(highlighted('NEXT')).toHaveTextContent('資料を印刷する');
    await user.keyboard(' ');
    await waitFor(() => expect(list('NEXT')).toHaveTextContent('次の行動はありません'));
    expect(screen.getByTestId('exp-total')).toHaveTextContent('10');
    // DONE へ
    await user.keyboard('{Escape}' + '{ArrowDown}'.repeat(6) + '{Enter}');
    expect(rowTitles('DONE')).toEqual(['資料を印刷する']);
  });
});
