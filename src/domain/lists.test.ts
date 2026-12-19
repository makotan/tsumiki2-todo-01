import { describe, expect, it } from 'vitest';
import { item, project } from './fixtures';
import { projectActions, projectsWithStatus, selectView } from './lists';
import type { ListAll } from './types';

const data = (items: ListAll['items'], projects: ListAll['projects'] = []): ListAll =>
  ({ items, projects, contexts: [], settings: {} });
const ids = (xs: { id: string }[]) => xs.map((x) => x.id);

describe('selectView', () => {
  const d = data([
    item({ id: 'i2', status: 'inbox', sortOrder: 2 }),
    item({ id: 'i1', status: 'inbox', sortOrder: 1 }),
    item({ id: 'n2', status: 'next', sortOrder: 2, contextId: 'pc' }),
    item({ id: 'n1', status: 'next', sortOrder: 1, contextId: 'home' }),
    item({ id: 'np', status: 'next', sortOrder: 3, projectId: 'p1', contextId: 'pc' }),
    item({ id: 'w', status: 'waiting' }),
    item({ id: 's', status: 'someday' }),
    item({ id: 'c2', status: 'calendar', date: '2026-12-25', sortOrder: 1 }),
    item({ id: 'c1', status: 'calendar', date: '2026-12-20', sortOrder: 5 }),
    item({ id: 'c1b', status: 'calendar', date: '2026-12-20', sortOrder: 2 }),
    item({ id: 'd1', status: 'done', completedAt: '2026-12-10T00:00:00Z' }),
    item({ id: 'd2', status: 'done', completedAt: '2026-12-12T00:00:00Z' }),
    item({ id: 't2', status: 'trash', sortOrder: 2 }),
    item({ id: 't1', status: 'trash', sortOrder: 1 }),
  ]);
  it('inbox by sortOrder', () => expect(ids(selectView(d, 'inbox'))).toEqual(['i1', 'i2']));
  it('next includes project actions', () => expect(ids(selectView(d, 'next'))).toEqual(['n1', 'n2', 'np']));
  it('next filters by context', () => expect(ids(selectView(d, 'next', { contextId: 'pc' }))).toEqual(['n2', 'np']));
  it('waiting / someday', () => {
    expect(ids(selectView(d, 'waiting'))).toEqual(['w']);
    expect(ids(selectView(d, 'someday'))).toEqual(['s']);
  });
  it('calendar by date then sortOrder', () => expect(ids(selectView(d, 'calendar'))).toEqual(['c1b', 'c1', 'c2']));
  it('done newest first', () => expect(ids(selectView(d, 'done'))).toEqual(['d2', 'd1']));
  it('trash by sortOrder', () => expect(ids(selectView(d, 'trash'))).toEqual(['t1', 't2']));
  it('non-item views return empty', () => expect(selectView(d, 'projects')).toEqual([]));
  it('does not mutate input', () => {
    const before = ids(d.items);
    selectView(d, 'inbox');
    expect(ids(d.items)).toEqual(before);
  });
});

describe('projects', () => {
  const d = data(
    [
      item({ id: 'a1', status: 'next', projectId: 'p1' }),
      item({ id: 'a2', status: 'waiting', projectId: 'p1', sortOrder: 2 }),
      item({ id: 'a3', status: 'done', projectId: 'p1' }),
      item({ id: 'a4', status: 'trash', projectId: 'p1' }),
      item({ id: 'b1', status: 'waiting', projectId: 'p2' }),
    ],
    [
      project({ id: 'p2', sortOrder: 2 }),
      project({ id: 'p1', sortOrder: 1 }),
      project({ id: 'p3', status: 'someday', sortOrder: 0 }),
    ],
  );
  it('active projects with counts and flags', () => {
    expect(projectsWithStatus(d).map((p) => [p.id, p.nextActionCount, p.noNextAction])).toEqual([
      ['p1', 1, false],
      ['p2', 0, true],
    ]);
  });
  it('projectActions excludes done/trash', () => {
    expect(ids(projectActions(d, 'p1'))).toEqual(['a1', 'a2']);
  });
});
