import type { Item, ListAll, Project, View } from './types';

const bySort = (a: { sortOrder: number }, b: { sortOrder: number }) => a.sortOrder - b.sortOrder;

export function selectView(data: ListAll, view: View, opts: { contextId?: string | null } = {}): Item[] {
  const of = (s: Item['status']) => data.items.filter((i) => i.status === s);
  switch (view) {
    case 'inbox': case 'waiting': case 'someday': case 'trash':
      return of(view).sort(bySort);
    case 'next': {
      const c = opts.contextId;
      return of('next').filter((i) => !c || i.contextId === c).sort(bySort);
    }
    case 'calendar':
      return of('calendar').sort((a, b) => (a.date ?? '').localeCompare(b.date ?? '') || bySort(a, b));
    case 'done':
      return of('done').sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''));
    default:
      return [];
  }
}

export interface ProjectRow extends Project {
  nextActionCount: number;
  noNextAction: boolean;
}

export function projectsWithStatus(data: ListAll): ProjectRow[] {
  return data.projects
    .filter((p) => p.status === 'active')
    .sort(bySort)
    .map((p) => {
      const n = data.items.filter((i) => i.projectId === p.id && i.status === 'next').length;
      return { ...p, nextActionCount: n, noNextAction: n === 0 };
    });
}

export function projectActions(data: ListAll, projectId: string): Item[] {
  return data.items
    .filter((i) => i.projectId === projectId && i.status !== 'done' && i.status !== 'trash')
    .sort(bySort);
}
