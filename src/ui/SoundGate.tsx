import { SoundProvider } from '@bruceblay/materia-ui';
import type { ReactNode } from 'react';
import { useStore } from './store';

/** sound_enabled(D2: 無ければ true)で SoundProvider を包む。CONFIG で切り替えるとすぐに効く */
export function SoundGate({ children }: { children: ReactNode }) {
  const { soundEnabled } = useStore();
  return <SoundProvider enabled={soundEnabled}>{children}</SoundProvider>;
}
