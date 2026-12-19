// 左の一覧のウィンドウ。行のカーソルは親(MainScreen)が持ち、ここは描くだけ。
// 並べ替えの対象の一覧では、行をドラッグで動かせる(dnd-kit、ポインタイベント)。
import { closestCenter, DndContext, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Checkbox, Cursor, Progress, Window } from '@bruceblay/materia-ui';
import type { Context, Item } from '../../domain/types';
import { atbFor } from '../../domain/atb';
import { onDragEndFor } from './dragEnd';

export interface ItemListProps {
  label: string;
  items: Item[];
  /** INBOX の先頭の「▶ PROCESS INBOX」の行(D20) */
  processRow: boolean;
  /** 行のカーソル(processRow があれば 0 がその行) */
  cursor: number;
  focused: boolean;
  grabbedId: string | null;
  sortable: boolean;
  completable: boolean;
  contexts: Context[];
  today: string;
  emptyText: string;
  onRowClick: (index: number) => void;
  onComplete: (id: string) => void;
  onReorder: (ids: string[]) => unknown;
  /** 項目の後に続ける行(DONE / TRASH の下段のプロジェクト、+ ADD ACTION)。行の番号は項目の続き */
  extraRows?: ExtraRow[];
  /** extraRows の前に置く区切りの名前(無ければ区切りを置かない) */
  extraLabel?: string;
}

export interface ExtraRow { id: string; title: string }

export const PROCESS_LABEL = '▶ PROCESS INBOX';

export function ItemList(p: ItemListProps) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
  const ids = p.items.map((i) => i.id);
  const offset = p.processRow ? 1 : 0;
  const ctxName = (id: string | null) => p.contexts.find((c) => c.id === id)?.name;

  return (
    <Window className="ql-list-window">
      <p className="mako-window-title">{p.label}</p>
      <div role="listbox" aria-label={p.label} className="mako-list ql-list" data-focused={p.focused}>
        {p.processRow && (
          <div
            role="option"
            aria-selected={p.focused && p.cursor === 0}
            data-highlighted={p.focused && p.cursor === 0 ? '' : undefined}
            data-cursor={p.focused && p.cursor === 0 ? 'active' : undefined}
            className="mako-list-item ql-row ql-process"
            onClick={() => p.onRowClick(0)}
          >
            <span className="row-title">{PROCESS_LABEL}</span>
          </div>
        )}
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEndFor(ids, p.onReorder)}>
          <SortableContext items={ids} strategy={verticalListSortingStrategy} disabled={!p.sortable}>
            {p.items.map((it, i) => (
              <Row
                key={it.id}
                item={it}
                highlighted={p.focused && p.cursor === i + offset}
                grabbed={p.grabbedId === it.id}
                sortable={p.sortable}
                completable={p.completable}
                contextName={ctxName(it.contextId)}
                today={p.today}
                onClick={() => p.onRowClick(i + offset)}
                onComplete={() => p.onComplete(it.id)}
              />
            ))}
          </SortableContext>
        </DndContext>
        {p.items.length === 0 && p.emptyText && <p className="ql-empty">{p.emptyText}</p>}
        {p.extraLabel && (p.extraRows?.length ?? 0) > 0 && <p className="ql-separator">{p.extraLabel}</p>}
        {p.extraRows?.map((r, j) => {
          const index = offset + p.items.length + j;
          const on = p.focused && p.cursor === index;
          return (
            <div
              key={r.id}
              role="option"
              aria-selected={on}
              data-highlighted={on ? '' : undefined}
              data-cursor={on ? 'active' : undefined}
              className="mako-list-item ql-row"
              onClick={() => p.onRowClick(index)}
            >
              <span className="row-title">{r.title}</span>
            </div>
          );
        })}
      </div>
    </Window>
  );
}

interface RowProps {
  item: Item;
  highlighted: boolean;
  grabbed: boolean;
  sortable: boolean;
  completable: boolean;
  contextName: string | undefined;
  today: string;
  onClick: () => void;
  onComplete: () => void;
}

function Row({ item, highlighted, grabbed, sortable, completable, contextName, today, onClick, onComplete }: RowProps) {
  // attributes(role="button" など)は使わない。キーでの並べ替えは S の入れ替えで行う
  const { setNodeRef, listeners, transform, transition, isDragging } = useSortable({ id: item.id, disabled: !sortable });
  const atb = atbFor(item, today);
  return (
    <div
      ref={setNodeRef}
      {...(sortable ? listeners : {})}
      role="option"
      aria-selected={highlighted}
      data-highlighted={highlighted ? '' : undefined}
      data-cursor={highlighted ? 'active' : undefined}
      data-grabbed={grabbed ? 'true' : undefined}
      data-sortable={sortable ? 'true' : undefined}
      data-dragging={isDragging ? 'true' : undefined}
      className="mako-list-item ql-row"
      style={{ transform: CSS.Transform.toString(transform), transition }}
      onClick={onClick}
    >
      {grabbed && <Cursor className="ql-grab-cursor" />}
      {completable && (
        <span className="ql-check" onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()}>
          <Checkbox aria-label="完了にする" checked={false} onCheckedChange={(c) => c && onComplete()} />
        </span>
      )}
      <span className="row-title">{item.title}</span>
      {item.status === 'waiting' && item.waitingFor && <span className="row-waiting">→ {item.waitingFor}</span>}
      {contextName && <span className="row-ctx">{contextName}</span>}
      {item.date && <span className="row-date">{item.date}</span>}
      {atb && (
        <span className={atb.overdue ? 'ql-atb atb-overdue' : 'ql-atb'}>
          <Progress variant="atb" value={atb.percent} aria-label="ATB" />
        </span>
      )}
    </div>
  );
}
