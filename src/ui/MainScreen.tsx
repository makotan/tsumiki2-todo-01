// メイン画面(screen-main)。右のメニュー・左の一覧・下の情報の帯と、フォーカスの持ち場(menu ↔ list)を持つ。
// キーは keys.tsx の 1 つの keydown から受ける。窓(収集・詳細・命令の窓・確認)が開いている間は窓が受ける。
import { Window } from '@bruceblay/materia-ui';
import { useRef, useState, type ReactNode } from 'react';
import type { KeyAction } from '../domain/keymap';
import { totalExp } from '../domain/exp';
import { selectView } from '../domain/lists';
import { isOverdueForReview } from '../domain/review';
import { swap } from '../domain/reorder';
import type { View } from '../domain/types';
import { CaptureDialog } from './CaptureDialog';
import { ClarifyDialog } from './clarify/ClarifyDialog';
import { CommandWindow } from './CommandWindow';
import { EmptyTrashConfirm } from './EmptyTrashConfirm';
import { InfoBar } from './InfoBar';
import { ItemDetailDialog } from './ItemDetailDialog';
import { useGlobalKeys } from './keys';
import { ItemList } from './list/ItemList';
import { COMPLETABLE, EMPTY_TEXT, isItemView, MENU, REORDERABLE } from './menu';
import { sfx } from './sound';
import { errorMessage, useData, useStore } from './store';
import { localYmd, todayString } from './today';
import { ViewKeysContext, type ViewKeyHandler, type ViewProps } from './viewKeys';
import { ConfigView } from './views/ConfigView';
import { ProjectsView } from './views/ProjectsView';
import { ReviewView } from './views/ReviewView';

type Zone = 'menu' | 'list';
type Notice = { error: boolean; text: string };

const OTHER_VIEWS: Partial<Record<View, (p: ViewProps) => ReactNode>> = {
  projects: ProjectsView,
  review: ReviewView,
  config: ConfigView,
};

export function MainScreen() {
  const store = useStore();
  const data = useData();
  const [zone, setZone] = useState<Zone>('menu');
  const [menuIndex, setMenuIndex] = useState(0);
  const [view, setView] = useState<View>('inbox');
  const [cursor, setCursor] = useState(0);
  const [contextId, setContextId] = useState<string | null>(null);
  const [grabbed, setGrabbed] = useState<string | null>(null);
  const [captureOpen, setCaptureOpen] = useState(false);
  const [clarifyOpen, setClarifyOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [trashFor, setTrashFor] = useState<string | null>(null);
  const [restoreProject, setRestoreProject] = useState<string | null>(null);
  const [confirmEmpty, setConfirmEmpty] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const viewKeys = useRef<ViewKeyHandler | null>(null);

  // 消えたコンテキストで絞っていたら ALL に戻す
  const filter = contextId && data.contexts.some((c) => c.id === contextId) ? contextId : null;
  const items = isItemView(view) ? selectView(data, view, { contextId: view === 'next' ? filter : null }) : [];
  const processRow = view === 'inbox';
  const offset = processRow ? 1 : 0;
  // D19: DONE / TRASH の下段のプロジェクト(sort_order 順)
  const lowerProjects = view === 'done' || view === 'trash'
    ? data.projects.filter((p) => p.status === view).sort((a, b) => a.sortOrder - b.sortOrder)
    : [];
  const rowCount = items.length + offset + lowerProjects.length;
  const cur = Math.max(0, Math.min(cursor, rowCount - 1));
  const itemAt = (i: number) => items[i - offset];

  const run = (p: Promise<unknown>) =>
    p.catch((e) => {
      sfx.error();
      setNotice({ error: true, text: errorMessage(e) });
    });

  const enterView = (index: number) => {
    setMenuIndex(index);
    setView(MENU[index].view);
    setZone('list');
    setCursor(0);
    setGrabbed(null);
    sfx.confirm();
  };
  const toMenu = () => {
    setZone('menu');
    setGrabbed(null);
    sfx.cancel();
  };
  const openClarify = () => {
    sfx.confirm();
    setClarifyOpen(true);
  };
  const cycleContext = (dir: 1 | -1) => {
    const order = [null, ...data.contexts.map((c) => c.id)];
    const i = order.indexOf(filter);
    setContextId(order[(i + dir + order.length) % order.length]);
    setCursor(0);
    sfx.cursor();
  };
  const complete = (id: string) => {
    sfx.confirm();
    void run(store.updateItem(id, { status: 'done' }));
  };

  /** 行で決定する(Enter・クリック) */
  const confirmAt = (i: number) => {
    setZone('list');
    setCursor(i);
    const target = itemAt(i);
    if (grabbed) {
      if (target && target.id !== grabbed) {
        void run(store.reorderItems(swap(items.map((x) => x.id), grabbed, target.id)));
        sfx.confirm();
      } else {
        sfx.cancel();
      }
      setGrabbed(null);
      return;
    }
    if (processRow && i === 0) return openClarify();
    const lower = lowerProjects[i - offset - items.length];
    if (lower) {
      sfx.confirm();
      setRestoreProject(lower.id);
      return;
    }
    if (!target) return;
    sfx.confirm();
    if (view === 'trash') setTrashFor(target.id);
    else setDetailId(target.id);
  };

  const listKey = (action: KeyAction): boolean => {
    const it = itemAt(cur);
    switch (action) {
      case 'up':
      case 'down': {
        const min = grabbed && processRow ? 1 : 0;
        const next = Math.max(min, Math.min(rowCount - 1, cur + (action === 'up' ? -1 : 1)));
        if (next !== cur) sfx.cursor();
        setCursor(next);
        return true;
      }
      case 'left':
      case 'right':
        if (view !== 'next') return false;
        cycleContext(action === 'right' ? 1 : -1);
        return true;
      case 'confirm':
        confirmAt(cur);
        return true;
      case 'back':
        if (grabbed) {
          setGrabbed(null);
          sfx.cancel();
        } else toMenu();
        return true;
      case 'complete':
        if (!grabbed && it && COMPLETABLE.includes(view)) complete(it.id);
        return true;
      case 'trash':
        if (!grabbed && it && view !== 'trash') {
          sfx.confirm();
          void run(store.updateItem(it.id, { status: 'trash' }));
        }
        return true;
      case 'swap':
        if (!grabbed && it && REORDERABLE.includes(view)) {
          sfx.confirm();
          setGrabbed(it.id);
        }
        return true;
      case 'process':
        if (view !== 'inbox') return false;
        openClarify();
        return true;
      default:
        return false;
    }
  };

  useGlobalKeys((action, e) => {
    setNotice(null);
    if (action === 'capture') {
      sfx.confirm();
      setCaptureOpen(true);
      return true;
    }
    if (zone === 'menu') {
      if (action === 'up' || action === 'down') {
        const n = MENU.length;
        setMenuIndex((i) => (i + (action === 'up' ? -1 : 1) + n) % n);
        sfx.cursor();
        return true;
      }
      if (action === 'confirm') {
        enterView(menuIndex);
        return true;
      }
      return false;
    }
    if (!isItemView(view)) {
      if (viewKeys.current?.(action, e)) return true;
      if (action === 'back') {
        toMenu();
        return true;
      }
      return false;
    }
    return listKey(action);
  });

  const lastReview = data.settings.last_review_at ? localYmd(new Date(data.settings.last_review_at)) : null;
  const Other = OTHER_VIEWS[view];
  const detailItem = detailId ? data.items.find((i) => i.id === detailId) : undefined;

  return (
    <div className="ql-main">
      <Window role="status" aria-label="HELP" className="ql-help" compact>
        {MENU[menuIndex].help}
      </Window>

      {/* D23b: メニューにフォーカスがあるとき、左の窓をクリックしたらフォーカスを左へ移す */}
      <div className="ql-left" onPointerDownCapture={() => zone === 'menu' && setZone('list')}>
        {isItemView(view) ? (
          <ItemList
            label={MENU.find((m) => m.view === view)!.label}
            items={items}
            processRow={processRow}
            cursor={cur}
            focused={zone === 'list'}
            grabbedId={grabbed}
            sortable={REORDERABLE.includes(view)}
            completable={COMPLETABLE.includes(view)}
            contexts={data.contexts}
            today={todayString()}
            emptyText={lowerProjects.length > 0 ? '' : EMPTY_TEXT[view]}
            extraRows={lowerProjects}
            extraLabel="PROJECTS"
            onRowClick={confirmAt}
            onComplete={complete}
            onReorder={(ids) => run(store.reorderItems(ids))}
          />
        ) : (
          Other && (
            <ViewKeysContext.Provider value={viewKeys}>
              <Other focused={zone === 'list'} onExit={toMenu} />
            </ViewKeysContext.Provider>
          )
        )}
      </div>

      <Window className="ql-menu">
        <p className="ql-app-name">QUESTLOG</p>
        <div role="listbox" aria-label="MENU" className="mako-list" data-focused={zone === 'menu'}>
          {MENU.map((m, i) => (
            <div
              key={m.view}
              role="option"
              aria-selected={zone === 'menu' && i === menuIndex}
              data-highlighted={zone === 'menu' && i === menuIndex ? '' : undefined}
              data-selected={zone === 'list' && m.view === view ? '' : undefined}
              // FF7 の止めた手:フォーカスの無い側のカーソルは動かさず薄くする
              data-cursor={zone === 'menu' && i === menuIndex ? 'active' : zone === 'list' && m.view === view ? 'inactive' : undefined}
              data-current={m.view === view ? 'true' : undefined}
              className="mako-list-item"
              onClick={() => enterView(i)}
            >
              {m.label}
            </div>
          ))}
        </div>
      </Window>

      {(notice || store.loadError) && (
        <Window role={notice && !notice.error ? 'status' : 'alert'} className="ql-notice" compact>
          {notice?.text ?? store.loadError}
        </Window>
      )}

      <InfoBar
        exp={totalExp(data.items, data.settings)}
        lastReview={lastReview}
        overdue={isOverdueForReview(data.settings.last_review_at, new Date())}
        contextName={data.contexts.find((c) => c.id === filter)?.name ?? null}
        onCycleContext={() => cycleContext(1)}
        onCapture={() => setCaptureOpen(true)}
      />

      <CaptureDialog open={captureOpen} onClose={() => setCaptureOpen(false)} />
      <ClarifyDialog open={clarifyOpen} onClose={() => setClarifyOpen(false)} />
      {detailItem && <ItemDetailDialog item={detailItem} data={data} onClose={() => setDetailId(null)} />}
      {trashFor && (
        <CommandWindow
          title="TRASH"
          commands={[
            { value: 'restore', label: 'RESTORE' },
            { value: 'empty', label: 'EMPTY ALL' },
            { value: 'cancel', label: 'CANCEL' },
          ]}
          onSelect={(v) => {
            const id = trashFor;
            setTrashFor(null);
            if (v === 'restore') void run(store.restoreItem(id));
            if (v === 'empty') setConfirmEmpty(true);
          }}
          onClose={() => setTrashFor(null)}
        />
      )}
      {restoreProject && (
        <CommandWindow
          title={data.projects.find((p) => p.id === restoreProject)?.title ?? 'PROJECT'}
          commands={[
            { value: 'restore', label: 'RESTORE' },
            // D23a: TRASH の下段のプロジェクトだけが残っても空にできる
            ...(view === 'trash' ? [{ value: 'empty', label: 'EMPTY ALL' }] : []),
            { value: 'cancel', label: 'CANCEL' },
          ]}
          onSelect={(v) => {
            const id = restoreProject;
            setRestoreProject(null);
            if (v === 'restore') void run(store.updateProject(id, { status: 'active' }));
            if (v === 'empty') setConfirmEmpty(true);
          }}
          onClose={() => setRestoreProject(null)}
        />
      )}
      <EmptyTrashConfirm
        open={confirmEmpty}
        onClose={() => setConfirmEmpty(false)}
        onConfirm={() =>
          void run(store.emptyTrash().then((n) => setNotice({ error: false, text: `${n} 件を消しました` })))
        }
      />
    </div>
  );
}
