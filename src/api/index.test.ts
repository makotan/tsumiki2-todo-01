import { mockIPC, clearMocks } from '@tauri-apps/api/mocks';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import * as api from './index';

let calls: { cmd: string; args: unknown }[];
let result: unknown;
beforeEach(() => {
  calls = [];
  result = null;
  mockIPC((cmd, args) => { calls.push({ cmd, args }); return result; });
});
afterEach(() => clearMocks());

const last = () => calls[calls.length - 1];

describe('api', () => {
  it('listAll', async () => {
    result = { items: [], projects: [], contexts: [], settings: {} };
    expect(await api.listAll()).toEqual(result);
    expect(last().cmd).toBe('list_all');
  });
  it('createItem', async () => {
    await api.createItem({ title: 'x', status: 'next', projectId: 'p', contextId: null, date: '2026-12-20' });
    expect(last()).toEqual({ cmd: 'create_item', args: { input: { title: 'x', status: 'next', projectId: 'p', contextId: null, date: '2026-12-20' } } });
  });
  it('updateItem passes patch (absent unchanged, null clears)', async () => {
    await api.updateItem('i1', { status: 'waiting', waitingFor: 'Bob', date: null });
    expect(last()).toEqual({ cmd: 'update_item', args: { input: { id: 'i1', patch: { status: 'waiting', waitingFor: 'Bob', date: null } } } });
    expect(Object.keys((last().args as any).input.patch)).not.toContain('title');
  });
  it('restoreItem', async () => {
    await api.restoreItem('i1');
    expect(last()).toEqual({ cmd: 'restore_item', args: { input: { id: 'i1' } } });
  });
  it('emptyTrash', async () => {
    result = 3;
    expect(await api.emptyTrash()).toBe(3);
    expect(last().cmd).toBe('empty_trash');
  });
  it('reorderItems', async () => {
    await api.reorderItems(['a', 'b']);
    expect(last()).toEqual({ cmd: 'reorder_items', args: { input: { ids: ['a', 'b'] } } });
  });
  it('project commands', async () => {
    await api.createProject({ title: 'P' });
    expect(last()).toEqual({ cmd: 'create_project', args: { input: { title: 'P' } } });
    await api.updateProject('p1', { status: 'done' });
    expect(last()).toEqual({ cmd: 'update_project', args: { input: { id: 'p1', patch: { status: 'done' } } } });
    await api.reorderProjects(['p2', 'p1']);
    expect(last()).toEqual({ cmd: 'reorder_projects', args: { input: { ids: ['p2', 'p1'] } } });
  });
  it('context commands', async () => {
    await api.createContext('@PC');
    expect(last()).toEqual({ cmd: 'create_context', args: { input: { name: '@PC' } } });
    await api.renameContext('c1', '@Home');
    expect(last()).toEqual({ cmd: 'rename_context', args: { input: { id: 'c1', name: '@Home' } } });
    await api.deleteContext('c1');
    expect(last()).toEqual({ cmd: 'delete_context', args: { input: { id: 'c1' } } });
  });
  it('setSetting', async () => {
    await api.setSetting('sound_enabled', 'false');
    expect(last()).toEqual({ cmd: 'set_setting', args: { input: { key: 'sound_enabled', value: 'false' } } });
  });
});
