// 項目の詳細の窓(screen-item-detail + screen-mouse-and-fields + keymap-v2)。
// Tab / ⇧Tab で欄を移る。メモ以外の欄の Enter と ⌘Enter・SAVE で保存して閉じる。Esc は保存せずに閉じる。
import {
  Button, Dialog, DialogContent, DialogTitle, Input, Label, Textarea,
} from '@bruceblay/materia-ui';
import { useId, useState, type KeyboardEvent, type SelectHTMLAttributes } from 'react';
import type { ItemPatch } from '../api';
import { allowedStatuses } from '../domain/transitions';
import type { Item, ItemStatus, ListAll } from '../domain/types';
import { forwardInitialFocus } from './dialogFocus';
import { useModalLock } from './keys';
import { sfx } from './sound';
import { useStore } from './store';

export interface ItemDetailDialogProps {
  item: Item;
  data: ListAll;
  onClose: () => void;
}

/** 入力から、変わった欄だけのパッチを作る(空の欄は null = 消す) */
function diff(item: Item, f: Fields): ItemPatch {
  const patch: ItemPatch = {};
  const orNull = (s: string) => (s.trim() === '' ? null : s.trim());
  if (f.title !== item.title) patch.title = f.title;
  if (f.notes !== item.notes) patch.notes = f.notes;
  if (f.status !== item.status) patch.status = f.status;
  if (orNull(f.projectId) !== item.projectId) patch.projectId = orNull(f.projectId);
  if (orNull(f.contextId) !== item.contextId) patch.contextId = orNull(f.contextId);
  if (orNull(f.date) !== item.date) patch.date = orNull(f.date);
  if (orNull(f.waitingFor) !== item.waitingFor) patch.waitingFor = orNull(f.waitingFor);
  return patch;
}

interface Fields {
  title: string; notes: string; status: ItemStatus; projectId: string;
  contextId: string; date: string; waitingFor: string;
}

export function ItemDetailDialog({ item, data, onClose }: ItemDetailDialogProps) {
  useModalLock(true);
  const { updateItem } = useStore();
  const id = useId();
  const [f, setF] = useState<Fields>({
    title: item.title, notes: item.notes, status: item.status, projectId: item.projectId ?? '',
    contextId: item.contextId ?? '', date: item.date ?? '', waitingFor: item.waitingFor ?? '',
  });
  const [error, setError] = useState<string | null>(null);
  const set = <K extends keyof Fields>(k: K) => (v: Fields[K]) => setF((x) => ({ ...x, [k]: v }));

  const run = async (patch: ItemPatch) => {
    if (Object.keys(patch).length === 0) {
      onClose();
      return;
    }
    try {
      await updateItem(item.id, patch);
      sfx.confirm();
      onClose();
    } catch (e) {
      sfx.error();
      setError(String(e));
    }
  };
  const save = () => run(diff(item, f));

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
    const t = e.target as HTMLElement;
    const mod = e.metaKey || e.ctrlKey;
    if (!mod && (t instanceof HTMLTextAreaElement || t instanceof HTMLButtonElement)) return;
    e.preventDefault();
    void save();
  };

  // プロジェクトは active のものと、なし。今付いているものが active でなくても残す
  const projects = data.projects.filter((p) => p.status === 'active' || p.id === item.projectId);
  const statuses = allowedStatuses(item.status);
  const field = (name: string) => `${id}-${name}`;

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="ql-detail" onKeyDown={onKeyDown} onFocus={forwardInitialFocus}>
        <DialogTitle>ITEM</DialogTitle>
        <div className="ql-fields">
          <Label htmlFor={field('title')}>TITLE</Label>
          <Input id={field('title')} value={f.title} data-autofocus onChange={(e) => set('title')(e.target.value)} />
          <Label htmlFor={field('notes')}>NOTES</Label>
          <Textarea id={field('notes')} value={f.notes} rows={3} onChange={(e) => set('notes')(e.target.value)} />
          <Label htmlFor={field('status')}>STATUS</Label>
          <CycleSelect id={field('status')} value={f.status} disabled={item.status === 'trash'}
            onValue={(v) => set('status')(v as ItemStatus)}>
            {statuses.map((s) => <option key={s} value={s}>{s.toUpperCase()}</option>)}
          </CycleSelect>
          <Label htmlFor={field('project')}>PROJECT</Label>
          <CycleSelect id={field('project')} value={f.projectId} onValue={set('projectId')}>
            <option value="">(なし)</option>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
          </CycleSelect>
          <Label htmlFor={field('context')}>CONTEXT</Label>
          <CycleSelect id={field('context')} value={f.contextId} onValue={set('contextId')}>
            <option value="">(なし)</option>
            {data.contexts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </CycleSelect>
          <Label htmlFor={field('date')}>DATE</Label>
          <Input id={field('date')} value={f.date} placeholder="YYYY-MM-DD" onChange={(e) => set('date')(e.target.value)} />
          <Label htmlFor={field('waiting')}>WAITING FOR</Label>
          <Input id={field('waiting')} value={f.waitingFor} onChange={(e) => set('waitingFor')(e.target.value)} />
        </div>
        {error && <p role="alert" className="ql-error">{error}</p>}
        <div className="ql-buttons">
          <Button onClick={() => void save()}>SAVE</Button>
          {item.status !== 'trash' && (
            <Button variant="destructive" onClick={() => void run({ status: 'trash' })}>TRASH</Button>
          )}
          <Button variant="ghost" sound="cancel" onClick={onClose}>CANCEL</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/**
 * ネイティブの select に、←/→ で選びを回す操作を足したもの(FF7 の設定の窓に倣う)。
 * ライブラリの Select は Enter で一覧を開くため、「Enter で保存」(D20)とぶつかるので使わない。
 */
function CycleSelect({ value, onValue, children, ...rest }:
  Omit<SelectHTMLAttributes<HTMLSelectElement>, 'onChange'> & { value: string; onValue: (v: string) => void }) {
  const onKeyDown = (e: KeyboardEvent<HTMLSelectElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const opts = Array.from(e.currentTarget.options);
    const i = opts.findIndex((o) => o.value === value);
    const n = opts.length;
    const next = opts[(i + (e.key === 'ArrowRight' ? 1 : -1) + n) % n];
    sfx.cursor();
    onValue(next.value);
  };
  return (
    <select className="mako-input ql-select" value={value} onChange={(e) => onValue(e.target.value)} onKeyDown={onKeyDown} {...rest}>
      {children}
    </select>
  );
}
