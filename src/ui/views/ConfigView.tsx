// CONFIG 画面(screen-config、mouse-and-fields D20、sound-setting)。
// SOUND の行(Enter・クリックで ON / OFF を切り替えて保存)、CONTEXTS の一覧と末尾の + NEW。
// コンテキストの行で Enter → [RENAME / DELETE / CANCEL]。Backspace でも削除する(どちらも確認の窓を通す)。
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, Window,
} from '@bruceblay/materia-ui';
import { useState } from 'react';
import type { Context } from '../../domain/types';
import { CommandWindow } from '../CommandWindow';
import { useModalLock } from '../keys';
import { PromptDialog } from '../PromptDialog';
import { sfx } from '../sound';
import { errorMessage, useData, useStore } from '../store';
import { useViewKeys, type ViewProps } from '../viewKeys';

export const NEW_CONTEXT_LABEL = '+ NEW';

type Modal =
  | { kind: 'command'; id: string }
  | { kind: 'rename'; id: string }
  | { kind: 'delete'; id: string }
  | { kind: 'new' }
  | null;

export function ConfigView({ focused }: ViewProps) {
  const store = useStore();
  const data = useData();
  const [cursor, setCursor] = useState(0);
  const [modal, setModal] = useState<Modal>(null);
  const [error, setError] = useState<string | null>(null);

  const contexts = data.contexts;
  const count = contexts.length + 2; // SOUND + コンテキスト + NEW
  const cur = Math.max(0, Math.min(cursor, count - 1));
  const contextAt = (i: number): Context | undefined => contexts[i - 1];
  const newIndex = contexts.length + 1;

  const run = (p: Promise<unknown>) =>
    p.catch((e) => {
      sfx.error();
      setError(errorMessage(e));
    });

  const confirmAt = (i: number) => {
    setCursor(i);
    sfx.confirm();
    if (i === 0) {
      void run(store.setSoundEnabled(!store.soundEnabled));
      return;
    }
    const c = contextAt(i);
    setModal(c ? { kind: 'command', id: c.id } : { kind: 'new' });
  };

  useViewKeys((action) => {
    setError(null);
    switch (action) {
      case 'up':
      case 'down': {
        const next = Math.max(0, Math.min(count - 1, cur + (action === 'up' ? -1 : 1)));
        if (next !== cur) sfx.cursor();
        setCursor(next);
        return true;
      }
      case 'confirm':
        confirmAt(cur);
        return true;
      case 'trash': {
        const c = contextAt(cur);
        if (c) {
          sfx.confirm();
          setModal({ kind: 'delete', id: c.id });
        }
        return true;
      }
      default:
        return false;
    }
  });

  const rowProps = (i: number) => ({
    role: 'option',
    'aria-selected': focused && cur === i,
    'data-highlighted': focused && cur === i ? '' : undefined,
    'data-cursor': focused && cur === i ? 'active' : undefined,
    className: 'mako-list-item ql-row',
    onClick: () => confirmAt(i),
  });
  const close = () => setModal(null);
  const target = modal && 'id' in modal ? contexts.find((c) => c.id === modal.id) : undefined;

  return (
    <>
      <Window role="region" aria-label="CONFIG" className="ql-list-window">
        <p className="mako-window-title">CONFIG</p>
        <div role="listbox" aria-label="CONFIG" className="mako-list ql-list" data-focused={focused}>
          <div {...rowProps(0)}>
            <span className="row-title">SOUND</span>
            <span className="row-value">{store.soundEnabled ? 'ON' : 'OFF'}</span>
          </div>
          <p className="ql-separator">CONTEXTS</p>
          {contexts.map((c, j) => (
            <div key={c.id} {...rowProps(j + 1)}>
              <span className="row-title">{c.name}</span>
            </div>
          ))}
          <div {...rowProps(newIndex)}>
            <span className="row-title">{NEW_CONTEXT_LABEL}</span>
          </div>
        </div>
      </Window>
      {error && <p role="alert" className="ql-error">{error}</p>}

      {modal?.kind === 'command' && target && (
        <CommandWindow
          title={target.name}
          commands={[
            { value: 'rename', label: 'RENAME' },
            { value: 'delete', label: 'DELETE' },
            { value: 'cancel', label: 'CANCEL' },
          ]}
          onSelect={(v) => setModal(v === 'cancel' ? null : { kind: v as 'rename' | 'delete', id: target.id })}
          onClose={close}
        />
      )}
      {modal?.kind === 'rename' && target && (
        <PromptDialog
          title="RENAME"
          label="NAME"
          initial={target.name}
          onSubmit={(name) => store.renameContext(target.id, name)}
          onClose={close}
        />
      )}
      {modal?.kind === 'new' && (
        <PromptDialog title="NEW CONTEXT" label="NAME" onSubmit={(name) => store.createContext(name)} onClose={close} />
      )}
      {modal?.kind === 'delete' && target && (
        <DeleteContextConfirm
          name={target.name}
          onConfirm={() => void run(store.deleteContext(target.id))}
          onClose={close}
        />
      )}
    </>
  );
}

/** コンテキストの削除の確認。付いていた項目の印が外れ、元に戻せないので確認する */
function DeleteContextConfirm({ name, onConfirm, onClose }: { name: string; onConfirm: () => void; onClose: () => void }) {
  useModalLock(true);
  return (
    <AlertDialog open onOpenChange={(o) => !o && onClose()}>
      <AlertDialogContent>
        <AlertDialogTitle>DELETE</AlertDialogTitle>
        <AlertDialogDescription>{name} を消します。付いていた項目の印は外れます。</AlertDialogDescription>
        <div className="ql-buttons">
          <AlertDialogAction onClick={onConfirm}>DELETE</AlertDialogAction>
          <AlertDialogCancel>CANCEL</AlertDialogCancel>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
