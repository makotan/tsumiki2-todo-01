import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import * as api from '../api';
import { item } from '../domain/fixtures';
import { installFakeBackend } from '../test/fakeBackend';
import { highlighted, list, menuItem, renderApp, rowTitles } from '../test/renderApp';
import { onDragEndFor } from './list/dragEnd';

const seed = {
  contexts: [{ id: 'pc', name: '@PC' }],
  items: [
    item({ id: 'a', title: 'A', status: 'next', sortOrder: 1, contextId: 'pc' }),
    item({ id: 'b', title: 'B', status: 'next', sortOrder: 2 }),
    item({ id: 'c', title: 'C', status: 'next', sortOrder: 3, contextId: 'pc' }),
  ],
};

describe('キーの入れ替え(item 10)', () => {
  it('S でつかみ(手が 2 つ)、↓ で移動先を選び、Enter で入れ替える', async () => {
    const { user, backend } = await renderApp(seed);
    await user.keyboard('{ArrowDown}{Enter}s');
    const grabbed = list('NEXT').querySelector('[data-grabbed="true"]');
    expect(grabbed).toHaveTextContent('A');
    expect(list('NEXT').querySelectorAll('.mako-cursor')).toHaveLength(1); // つかんだ行の 2 つ目の手
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(highlighted('NEXT')).toHaveTextContent('C');
    await user.keyboard('{Enter}');
    await waitFor(() => expect(rowTitles('NEXT')).toEqual(['C', 'B', 'A']));
    expect(backend.callsOf('reorder_items')[0].args).toEqual({ ids: ['c', 'b', 'a'] });
    expect(list('NEXT').querySelector('[data-grabbed]')).toBeNull();
    // 入れ替えの Enter で詳細は開かない
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('Esc で取りやめ、並びは変わらない(一覧からは出ない)', async () => {
    const { user, backend } = await renderApp(seed);
    await user.keyboard('{ArrowDown}{Enter}s{ArrowDown}{Escape}');
    expect(list('NEXT').querySelector('[data-grabbed]')).toBeNull();
    expect(list('NEXT')).toHaveAttribute('data-focused', 'true');
    expect(backend.callsOf('reorder_items')).toHaveLength(0);
  });

  it('絞り込んだ NEXT では、見えている id だけを渡す(D9)', async () => {
    const { user, backend } = await renderApp(seed);
    await user.keyboard('{ArrowDown}{Enter}{ArrowRight}s{ArrowDown}{Enter}');
    await waitFor(() => expect(backend.callsOf('reorder_items')).toHaveLength(1));
    expect(backend.callsOf('reorder_items')[0].args).toEqual({ ids: ['c', 'a'] });
    // 渡していない B の位置は変わらない
    expect(backend.db.items.find((i) => i.id === 'b')!.sortOrder).toBe(2);
  });

  it('INBOX では PROCESS INBOX の行は入れ替えの相手にならない', async () => {
    const { user, backend } = await renderApp({
      items: [item({ id: 'i1', title: 'X', status: 'inbox', sortOrder: 1 }), item({ id: 'i2', title: 'Y', status: 'inbox', sortOrder: 2 })],
    });
    await user.keyboard('{Enter}{ArrowDown}{ArrowDown}s{ArrowUp}{ArrowUp}{ArrowUp}');
    expect(highlighted('INBOX')).toHaveTextContent('X');
    await user.keyboard('{Enter}');
    await waitFor(() => expect(backend.callsOf('reorder_items')[0].args).toEqual({ ids: ['i2', 'i1'] }));
  });

  it('CALENDAR / DONE では S は効かない', async () => {
    const { user } = await renderApp({
      items: [item({ id: 'c1', status: 'calendar', date: '2026-12-30' }), item({ id: 'd1', status: 'done', completedAt: '2026-12-01T00:00:00Z' })],
    });
    await user.click(menuItem('CALENDAR'));
    await user.keyboard('s');
    expect(list('CALENDAR').querySelector('[data-grabbed]')).toBeNull();
    await user.click(menuItem('DONE'));
    await user.keyboard('s');
    expect(list('DONE').querySelector('[data-grabbed]')).toBeNull();
  });

  it('並べ替えの対象の一覧だけがドラッグの取っ手を持つ', async () => {
    const { user } = await renderApp({
      items: [item({ id: 'n1', status: 'next' }), item({ id: 'c1', status: 'calendar', date: '2026-12-30' })],
    });
    await user.click(menuItem('NEXT'));
    expect(list('NEXT').querySelector('[data-sortable="true"]')).not.toBeNull();
    await user.click(menuItem('CALENDAR'));
    expect(list('CALENDAR').querySelector('[data-sortable="true"]')).toBeNull();
  });
});

describe('ドラッグの終了(item 10)', () => {
  it('見えている id の並びを動かして reorder_items を呼ぶ', async () => {
    const be = installFakeBackend(seed);
    const handler = onDragEndFor(['a', 'b', 'c'], api.reorderItems);
    await handler({ active: { id: 'a' }, over: { id: 'c' } });
    expect(be.callsOf('reorder_items')[0].args).toEqual({ ids: ['b', 'c', 'a'] });
  });

  it('動かなかったとき・外に落としたときは呼ばない', () => {
    const reorder = vi.fn();
    const handler = onDragEndFor(['a', 'b'], reorder);
    handler({ active: { id: 'a' }, over: null });
    handler({ active: { id: 'a' }, over: { id: 'a' } });
    expect(reorder).not.toHaveBeenCalled();
  });
});
