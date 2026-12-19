import { invoke } from '@tauri-apps/api/core';
import type { Context, Item, ItemStatus, ListAll, Project, ProjectStatus } from '../domain/types';

export interface CreateItemInput {
  title: string;
  status?: ItemStatus;
  projectId?: string | null;
  contextId?: string | null;
  date?: string | null;
}
/** absent = unchanged, null = clear */
export interface ItemPatch {
  title?: string;
  notes?: string;
  status?: ItemStatus;
  projectId?: string | null;
  contextId?: string | null;
  waitingFor?: string | null;
  date?: string | null;
}
export interface CreateProjectInput { title: string; status?: ProjectStatus }
export interface ProjectPatch { title?: string; status?: ProjectStatus }

export const listAll = () => invoke<ListAll>('list_all');
export const createItem = (input: CreateItemInput) => invoke<Item>('create_item', { input });
export const updateItem = (id: string, patch: ItemPatch) => invoke<Item>('update_item', { input: { id, patch } });
export const restoreItem = (id: string) => invoke<Item>('restore_item', { input: { id } });
export const emptyTrash = () => invoke<number>('empty_trash');
export const reorderItems = (ids: string[]) => invoke<void>('reorder_items', { input: { ids } });
export const createProject = (input: CreateProjectInput) => invoke<Project>('create_project', { input });
export const updateProject = (id: string, patch: ProjectPatch) => invoke<Project>('update_project', { input: { id, patch } });
export const reorderProjects = (ids: string[]) => invoke<void>('reorder_projects', { input: { ids } });
export const createContext = (name: string) => invoke<Context>('create_context', { input: { name } });
export const renameContext = (id: string, name: string) => invoke<Context>('rename_context', { input: { id, name } });
export const deleteContext = (id: string) => invoke<void>('delete_context', { input: { id } });
export const setSetting = (key: string, value: string) => invoke<void>('set_setting', { input: { key, value } });
