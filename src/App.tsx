import { Window } from '@bruceblay/materia-ui';
import { KeysProvider } from './ui/keys';
import { MainScreen } from './ui/MainScreen';
import { SoundGate } from './ui/SoundGate';
import { StoreProvider, useStore } from './ui/store';

function Shell() {
  const { data, loading, loadError } = useStore();
  if (!data) {
    return (
      <Window role={loadError ? 'alert' : 'status'} className="ql-boot">
        <p className="ql-app-name">QUESTLOG</p>
        <p>{loadError ?? (loading ? 'NOW LOADING...' : '')}</p>
      </Window>
    );
  }
  return (
    <SoundGate>
      <KeysProvider>
        <MainScreen />
      </KeysProvider>
    </SoundGate>
  );
}

export default function App() {
  return (
    <div className="mako-root app-root">
      <StoreProvider>
        <Shell />
      </StoreProvider>
    </div>
  );
}
