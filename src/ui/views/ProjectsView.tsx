// PROJECTS 画面(screen-projects、row-commands D19、engage-filter-projects D18、D8、D22a)。
// active を先に、someday を後に薄く出す。行で Enter → 命令の窓。OPEN で中の行動の一覧に入る(Esc で戻る)。
// 並べ替え(S・ドラッグ)は同じ群(active / someday)の中だけ。
import { closestCenter, DndContext, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Cursor, Window } from '@bruceblay/materia-ui';
import { useState } from 'react';
import type { KeyAction } from '../../domain/keymap';
import { projectActions, projectsWithStatus, type ProjectRow } from '../../domain/lists';
import { swap } from '../../domain/reorder';
import type { ListAll } from '../../domain/types';
import { CommandWindow } from '../CommandWindow';
import { ItemDetailDialog } from '../ItemDetailDialog';
import { ItemList } from '../list/ItemList';
import { onDragEndFor } from '../list/dragEnd';
import { PromptDialog } from '../PromptDialog';
import { sfx } from '../sound';
import { errorMessage, useData, useStore } from '../store';
import { todayString } from '../today';
import { useViewKeys, type ViewProps } from '../viewKeys';

export const NEW_PROJECT_LABEL = '+ NEW PROJECT';
export const ADD_ACTION_LABEL = '+ ADD ACTION';

type Modal =
  | { kind: 'command'; id: string }
  | { kind: 'rename'; id: string }
  | { kind: 'new' }
  | { kind: 'add' }
  | { kind: 'detail'; id: string }
  | null;

/** someday のプロジェクト(印は付けない。D8 の判定は active だけ) */
function somedayRows(data: ListAll): ProjectRow[] {
  return data.projects
    .filter((p) => p.status === 'someday')
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((p) => ({
      ...p,
      nextActionCount: data.items.filter((i) => i.projectId === p.id && i.status === 'next').length,
      noNextAction: false,
    }));
}

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

export function ProjectsView({ focused }: ViewProps) {
  const store = useStore();
  const data = useData();
  const [listCursor, setListCursor] = useState(0);
  const [actionCursor, setActionCursor] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);
  const [grabbed, setGrabbed] = useState<string | null>(null);
  const [modal, setModal] = useState<Modal>(null);
  const [error, setError] = useState<string | null>(null);

  const active = projectsWithStatus(data);
  const someday = somedayRows(data);
  const projects = [...active, ...someday];
  const groupIds = (id: string) => {
    const g = active.some((p) => p.id === id) ? active : someday;
    return g.map((p) => p.id);
  };
  const groupRange = (id: string): [number, number] =>
    active.some((p) => p.id === id) ? [0, active.length - 1] : [active.length, projects.length - 1];

  const openProject = openId ? data.projects.find((p) => p.id === openId) : undefined;
  const actions = openProject ? projectActions(data, openProject.id) : [];

  const run = (p: Promise<unknown>) =>
    p.catch((e) => {
      sfx.error();
      setError(errorMessage(e));
    });

  // ---- プロジェクトの一覧 ----
  const listCount = projects.length + 1;
  const lc = clamp(listCursor, 0, listCount - 1);

  const confirmProjectAt = (i: number) => {
    setListCursor(i);
    const target = projects[i];
    if (grabbed) {
      if (target && target.id !== grabbed && groupIds(grabbed).includes(target.id)) {
        sfx.confirm();
        void run(store.reorderProjects(swap(groupIds(grabbed), grabbed, target.id)));
      } else {
        sfx.cancel();
      }
      setGrabbed(null);
      return;
    }
    sfx.confirm();
    setModal(target ? { kind: 'command', id: target.id } : { kind: 'new' });
  };

  const listKey = (action: KeyAction): boolean => {
    switch (action) {
      case 'up':
      case 'down': {
        const [min, max] = grabbed ? groupRange(grabbed) : [0, listCount - 1];
        const next = clamp(lc + (action === 'up' ? -1 : 1), min, max);
        if (next !== lc) sfx.cursor();
        setListCursor(next);
        return true;
      }
      case 'confirm':
        confirmProjectAt(lc);
        return true;
      case 'back':
        if (!grabbed) return false;
        setGrabbed(null);
        sfx.cancel();
        return true;
      case 'swap':
        if (!grabbed && projects[lc]) {
          sfx.confirm();
          setGrabbed(projects[lc].id);
        }
        return true;
      default:
        return false;
    }
  };

  const onProjectCommand = (id: string, v: string) => {
    setModal(null);
    const p = data.projects.find((x) => x.id === id);
    if (!p) return;
    switch (v) {
      case 'open':
        setOpenId(id);
        setActionCursor(0);
        setGrabbed(null);
        return;
      case 'rename':
        setModal({ kind: 'rename', id });
        return;
      case 'toggle':
        void run(store.updateProject(id, { status: p.status === 'someday' ? 'active' : 'someday' }));
        return;
      case 'done':
      case 'trash':
        void run(store.updateProject(id, { status: v }));
        return;
    }
  };

  // ---- プロジェクトの中の行動 ----
  const actionCount = actions.length + 1;
  const ac = clamp(actionCursor, 0, actionCount - 1);

  const leaveProject = () => {
    const i = projects.findIndex((p) => p.id === openId);
    setOpenId(null);
    setGrabbed(null);
    setListCursor(i >= 0 ? i : 0);
    sfx.cancel();
  };

  const confirmActionAt = (i: number) => {
    setActionCursor(i);
    const target = actions[i];
    if (grabbed) {
      if (target && target.id !== grabbed) {
        sfx.confirm();
        void run(store.reorderItems(swap(actions.map((a) => a.id), grabbed, target.id)));
      } else {
        sfx.cancel();
      }
      setGrabbed(null);
      return;
    }
    sfx.confirm();
    setModal(target ? { kind: 'detail', id: target.id } : { kind: 'add' });
  };

  const complete = (id: string) => {
    sfx.confirm();
    void run(store.updateItem(id, { status: 'done' }));
  };

  const actionKey = (action: KeyAction): boolean => {
    const it = actions[ac];
    switch (action) {
      case 'up':
      case 'down': {
        const max = grabbed ? actions.length - 1 : actionCount - 1;
        const next = clamp(ac + (action === 'up' ? -1 : 1), 0, max);
        if (next !== ac) sfx.cursor();
        setActionCursor(next);
        return true;
      }
      case 'confirm':
        confirmActionAt(ac);
        return true;
      case 'back':
        if (grabbed) {
          setGrabbed(null);
          sfx.cancel();
        } else leaveProject();
        return true;
      case 'complete':
        if (!grabbed && it) complete(it.id);
        return true;
      case 'trash':
        if (!grabbed && it) {
          sfx.confirm();
          void run(store.updateItem(it.id, { status: 'trash' }));
        }
        return true;
      case 'swap':
        if (!grabbed && it) {
          sfx.confirm();
          setGrabbed(it.id);
        }
        return true;
      default:
        return false;
    }
  };

  useViewKeys((action) => {
    setError(null);
    return openProject ? actionKey(action) : listKey(action);
  });

  const commandFor = (id: string) => {
    const p = data.projects.find((x) => x.id === id);
    if (!p) return null;
    return (
      <CommandWindow
        title={p.title}
        commands={[
          { value: 'open', label: 'OPEN' },
          { value: 'rename', label: 'RENAME' },
          { value: 'toggle', label: p.status === 'someday' ? 'ACTIVE' : 'SOMEDAY' },
          { value: 'done', label: 'DONE' },
          { value: 'trash', label: 'TRASH' },
          { value: 'cancel', label: 'CANCEL' },
        ]}
        onSelect={(v) => onProjectCommand(id, v)}
        onClose={() => setModal(null)}
      />
    );
  };
  const close = () => setModal(null);
  const detailItem = modal?.kind === 'detail' ? data.items.find((i) => i.id === modal.id) : undefined;

  return (
    <>
      {openProject ? (
        <ItemList
          label={openProject.title}
          items={actions}
          processRow={false}
          cursor={ac}
          focused={focused}
          grabbedId={grabbed}
          sortable
          completable
          contexts={data.contexts}
          today={todayString()}
          emptyText=""
          extraRows={[{ id: '__add_action', title: ADD_ACTION_LABEL }]}
          onRowClick={confirmActionAt}
          onComplete={complete}
          onReorder={(ids) => run(store.reorderItems(ids))}
        />
      ) : (
        <Window role="region" aria-label="PROJECTS" className="ql-list-window">
          <p className="mako-window-title">PROJECTS</p>
          <div role="listbox" aria-label="PROJECTS" className="mako-list ql-list" data-focused={focused}>
            <ProjectGroup
              rows={active}
              start={0}
              cursor={focused ? lc : -1}
              grabbed={grabbed}
              onRowClick={confirmProjectAt}
              onReorder={(ids) => run(store.reorderProjects(ids))}
            />
            {someday.length > 0 && <p className="ql-separator">SOMEDAY</p>}
            <ProjectGroup
              rows={someday}
              start={active.length}
              cursor={focused ? lc : -1}
              grabbed={grabbed}
              dim
              onRowClick={confirmProjectAt}
              onReorder={(ids) => run(store.reorderProjects(ids))}
            />
            <div
              role="option"
              aria-selected={focused && lc === projects.length}
              data-highlighted={focused && lc === projects.length ? '' : undefined}
              data-cursor={focused && lc === projects.length ? 'active' : undefined}
              className="mako-list-item ql-row"
              onClick={() => confirmProjectAt(projects.length)}
            >
              <span className="row-title">{NEW_PROJECT_LABEL}</span>
            </div>
          </div>
        </Window>
      )}
      {error && <p role="alert" className="ql-error">{error}</p>}

      {modal?.kind === 'command' && commandFor(modal.id)}
      {modal?.kind === 'rename' && (
        <PromptDialog
          title="RENAME"
          label="TITLE"
          initial={data.projects.find((p) => p.id === modal.id)?.title}
          onSubmit={(title) => store.updateProject(modal.id, { title })}
          onClose={close}
        />
      )}
      {modal?.kind === 'new' && (
        <PromptDialog title="NEW PROJECT" label="TITLE" onSubmit={(title) => store.createProject({ title })} onClose={close} />
      )}
      {modal?.kind === 'add' && openProject && (
        <PromptDialog
          title="ADD ACTION"
          label="TITLE"
          onSubmit={(title) => store.createItem({ title, status: 'next', projectId: openProject.id })}
          onClose={close}
        />
      )}
      {detailItem && <ItemDetailDialog item={detailItem} data={data} onClose={close} />}
    </>
  );
}

interface ProjectGroupProps {
  rows: ProjectRow[];
  /** この群の最初の行の番号 */
  start: number;
  cursor: number;
  grabbed: string | null;
  dim?: boolean;
  onRowClick: (index: number) => void;
  onReorder: (ids: string[]) => unknown;
}

/** 1 つの群(active / someday)。群ごとに DndContext を分け、群をまたいでドラッグできないようにする(D22a) */
function ProjectGroup({ rows, start, cursor, grabbed, dim, onRowClick, onReorder }: ProjectGroupProps) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
  const ids = rows.map((r) => r.id);
  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEndFor(ids, onReorder)}>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        {rows.map((p, i) => (
          <ProjectRowView
            key={p.id}
            project={p}
            highlighted={cursor === start + i}
            grabbed={grabbed === p.id}
            dim={!!dim}
            onClick={() => onRowClick(start + i)}
          />
        ))}
      </SortableContext>
    </DndContext>
  );
}

interface ProjectRowViewProps {
  project: ProjectRow;
  highlighted: boolean;
  grabbed: boolean;
  dim: boolean;
  onClick: () => void;
}

function ProjectRowView({ project, highlighted, grabbed, dim, onClick }: ProjectRowViewProps) {
  // ItemList の行と同じく、attributes は使わない(キーでの並べ替えは S)
  const { setNodeRef, listeners, transform, transition, isDragging } = useSortable({ id: project.id });
  return (
    <div
      ref={setNodeRef}
      {...listeners}
      role="option"
      aria-selected={highlighted}
      data-highlighted={highlighted ? '' : undefined}
      data-cursor={highlighted ? 'active' : undefined}
      data-grabbed={grabbed ? 'true' : undefined}
      data-sortable="true"
      data-dragging={isDragging ? 'true' : undefined}
      data-dim={dim ? 'true' : undefined}
      className="mako-list-item ql-row"
      style={{ transform: CSS.Transform.toString(transform), transition }}
      onClick={onClick}
    >
      {grabbed && <Cursor className="ql-grab-cursor" />}
      <span className="row-title">{project.title}</span>
      <span className="row-count">NEXT {project.nextActionCount}</span>
      {project.noNextAction && <span className="row-marker">NO NEXT ACTION</span>}
    </div>
  );
}
