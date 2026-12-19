import { act, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { item } from '../domain/fixtures';
import { installFakeBackend, uninstallFakeBackend } from '../test/fakeBackend';
import { StoreProvider, useStore, type Store } from './store';

afterEach(() => uninstallFakeBackend());

let store: Store;
function Probe() {
  store = useStore();
  if (store.loading) return <p>loading</p>;
  if (store.loadError) return <p role="alert">{store.loadError}</p>;
  return <p>items={store.data!.items.length}</p>;
}
const mount = () => render(<StoreProvider><Probe /></StoreProvider>);

describe('store', () => {
  it('起動時に list_all を読み、読み込み中を出す', async () => {
    installFakeBackend({ items: [item({ id: 'a' })] });
    mount();
    expect(screen.getByText('loading')).toBeInTheDocument();
    expect(await screen.findByText('items=1')).toBeInTheDocument();
  });

  it('読み込みに失敗すると、日本語のメッセージを loadError に入れる', async () => {
    const be = installFakeBackend();
    be.failNext('list_all', 'データベースを開けません');
    mount();
    expect(await screen.findByRole('alert')).toHaveTextContent('データベースを開けません');
  });

  it('変更のたびに api を呼んでから list_all を読み直す', async () => {
    const be = installFakeBackend();
    mount();
    await screen.findByText('items=0');
    await act(() => store.createItem({ title: 'ミルクを買う' }));
    expect(screen.getByText('items=1')).toBeInTheDocument();
    expect(be.calls.map((c) => c.cmd)).toEqual(['list_all', 'create_item', 'list_all']);
  });

  it('変更が拒否されると、その日本語の文字列で reject する', async () => {
    installFakeBackend();
    mount();
    await screen.findByText('items=0');
    await expect(store.createItem({ title: '  ' })).rejects.toBe('題を入力してください');
  });

  it('setSoundEnabled は sound_enabled を "true"/"false" で保存する', async () => {
    const be = installFakeBackend();
    mount();
    await screen.findByText('items=0');
    await act(() => store.setSoundEnabled(false));
    expect(be.callsOf('set_setting')[0].args).toEqual({ key: 'sound_enabled', value: 'false' });
    await waitFor(() => expect(store.data!.settings.sound_enabled).toBe('false'));
    expect(store.soundEnabled).toBe(false);
  });

  it('sound_enabled が無いときは鳴らす側(D2)', async () => {
    installFakeBackend();
    mount();
    await screen.findByText('items=0');
    expect(store.soundEnabled).toBe(true);
  });
});
