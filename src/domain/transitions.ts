import type { ItemStatus } from './types';

export const ACTIVE_STATUSES: ItemStatus[] = ['inbox', 'next', 'waiting', 'someday', 'calendar'];

/** D3: the statuses an item may move to from `from` via update_item (current status included). */
export function allowedStatuses(from: ItemStatus): ItemStatus[] {
  if (ACTIVE_STATUSES.includes(from)) return [...ACTIVE_STATUSES, 'done', 'trash'];
  if (from === 'done') return ['done', 'next', 'trash'];
  return ['trash'];
}
