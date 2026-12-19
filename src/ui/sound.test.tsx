import { act, render, screen, waitFor } from '@testing-library/react';
import { useSound } from '@bruceblay/materia-ui';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { installFakeBackend } from '../test/fakeBackend';
import { renderApp } from '../test/renderApp';
import { item } from '../domain/fixtures';

const played = vi.hoisted(() => [] as string[]);
vi.mock('@bruceblay/materia-ui', async (orig) => {
  const m = await orig<typeof import('@bruceblay/materia-ui')>();
  return { ...m, playSound: (s: string) => { played.push(s); m.playSound(s as never); } };
});
beforeEach(() => { played.length = 0; });

describe('音(item 11)', () => {
  it('カーソル移動・決定・取り消しで、ライブラリの効果音を鳴らす', async () => {
    const { user } = await renderApp({ items: [item({ id: 'n1', status: 'next' })] });
    await user.keyboard('{ArrowDown}');
    expect(played).toContain('cursor');
    await user.keyboard('{Enter}');
    expect(played).toContain('confirm');
    await user.keyboard('{Escape}');
    expect(played).toContain('cancel');
  });

  it('sound_enabled = "false" なら SoundProvider を切った状態で包む(D2: 無ければ鳴らす)', async () => {
    let enabled: boolean | undefined;
    const Probe = () => { enabled = useSound()?.enabled; return null; };
    const { SoundGate } = await import('./SoundGate');
    const { StoreProvider } = await import('./store');
    installFakeBackend({ settings: { sound_enabled: 'false' } });
    render(<StoreProvider><SoundGate><Probe /><p>ready</p></SoundGate></StoreProvider>);
    await screen.findByText('ready');
    await waitFor(() => expect(enabled).toBe(false));
  });

  it('設定が無いときは鳴らす', async () => {
    let enabled: boolean | undefined;
    const Probe = () => { enabled = useSound()?.enabled; return null; };
    const { SoundGate } = await import('./SoundGate');
    const { StoreProvider, useStore } = await import('./store');
    let store: ReturnType<typeof useStore>;
    const Grab = () => { store = useStore(); return null; };
    installFakeBackend();
    render(<StoreProvider><Grab /><SoundGate><Probe /><p>ready</p></SoundGate></StoreProvider>);
    await screen.findByText('ready');
    await waitFor(() => expect(enabled).toBe(true));
    // CONFIG(T6)から切り替えると、すぐに効く
    await act(() => store.setSoundEnabled(false));
    await waitFor(() => expect(enabled).toBe(false));
  });
});
