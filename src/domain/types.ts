export type ItemStatus = 'inbox' | 'next' | 'waiting' | 'someday' | 'calendar' | 'done' | 'trash';
export type ProjectStatus = 'active' | 'someday' | 'done' | 'trash';

export interface Item {
  id: string;
  title: string;
  notes: string;
  status: ItemStatus;
  projectId: string | null;
  contextId: string | null;
  waitingFor: string | null;
  /** YYYY-MM-DD */
  date: string | null;
  sortOrder: number;
  createdAt: string;
  completedAt: string | null;
  trashedFrom: ItemStatus | null;
}

export interface Project {
  id: string;
  title: string;
  status: ProjectStatus;
  sortOrder: number;
  createdAt: string;
}

export interface Context {
  id: string;
  name: string;
}

export type Settings = Record<string, string>;

export interface ListAll {
  items: Item[];
  projects: Project[];
  contexts: Context[];
  settings: Settings;
}

export type View =
  | 'inbox' | 'next' | 'projects' | 'waiting' | 'someday'
  | 'calendar' | 'review' | 'done' | 'trash' | 'config';
