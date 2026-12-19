import type { Item, Project } from './types';

export const item = (o: Partial<Item> & { id: string }): Item => ({
  title: o.id, notes: '', status: 'inbox', projectId: null, contextId: null,
  waitingFor: null, date: null, sortOrder: 0, createdAt: '2026-12-01T00:00:00Z',
  completedAt: null, trashedFrom: null, ...o,
});

export const project = (o: Partial<Project> & { id: string }): Project => ({
  title: o.id, status: 'active', sortOrder: 0, createdAt: '2026-12-01T00:00:00Z', ...o,
});
