import type { UniqueIdentifier } from '@dnd-kit/core';
import { moveById } from '../../domain/reorder';

interface DragEndLike {
  active: { id: UniqueIdentifier };
  over: { id: UniqueIdentifier } | null;
}

/**
 * ドラッグを放したときの処理。見えている id(絞り込んだ一覧なら絞った分だけ。D9)を動かして保存する。
 */
export function onDragEndFor<R>(visibleIds: string[], reorder: (ids: string[]) => R) {
  return ({ active, over }: DragEndLike): R | undefined => {
    if (!over || active.id === over.id) return undefined;
    return reorder(moveById(visibleIds, String(active.id), String(over.id)));
  };
}
