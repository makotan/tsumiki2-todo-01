// src-tauri/COMMANDS.md の規則を、画面のテストに要る範囲で真似たメモリ上のバックエンド。
// mockIPC で invoke を受け、実物と同じく失敗は日本語の文字列で reject する。
import { clearMocks, mockIPC } from '@tauri-apps/api/mocks';
import type { Context, Item, ItemStatus, ListAll, Project } from '../domain/types';

const ACTIVE: ItemStatus[] = ['inbox', 'next', 'waiting', 'someday', 'calendar'];

export interface FakeCall { cmd: string; args: unknown }
export interface FakeBackend {
  db: ListAll;
  calls: FakeCall[];
  /** 次の 1 回だけ、その命令を失敗させる */
  failNext: (cmd: string, message: string) => void;
  callsOf: (cmd: string) => FakeCall[];
}

let seq = 0;
const newId = (p: string) => `${p}-${++seq}`;
const now = () => new Date().toISOString();

const fail = (msg: string): never => {
  throw msg;
};

const validTitle = (t: string) => {
  const s = (t ?? '').trim();
  if (!s) fail('題を入力してください');
  return s;
};
const validDate = (d: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || Number.isNaN(Date.parse(`${d}T00:00:00Z`))) {
    fail(`日付は YYYY-MM-DD で、実在する日にしてください: ${d}`);
  }
};

export function installFakeBackend(seed: Partial<ListAll> = {}): FakeBackend {
  const db: ListAll = {
    items: seed.items ? structuredClone(seed.items) : [],
    projects: seed.projects ? structuredClone(seed.projects) : [],
    contexts: seed.contexts ? structuredClone(seed.contexts) : [],
    settings: seed.settings ? { ...seed.settings } : {},
  };
  const calls: FakeCall[] = [];
  const failures = new Map<string, string>();

  const nextOrder = (rows: { sortOrder: number }[]) => rows.reduce((m, r) => Math.max(m, r.sortOrder), 0) + 1;
  const getItem = (id: string): Item => db.items.find((i) => i.id === id) ?? fail(`見つかりません: items ${id}`);
  const exists = (rows: { id: string }[], table: string, id: string) => {
    if (!rows.some((r) => r.id === id)) fail(`見つかりません: ${table} ${id}`);
  };
  const reorder = (rows: { id: string; sortOrder: number }[], table: string, ids: string[]) => {
    if (new Set(ids).size !== ids.length) fail('同じ id が 2 回あります');
    const targets = ids.map((id) => rows.find((r) => r.id === id) ?? fail(`見つかりません: ${table} ${id}`));
    const orders = targets.map((t) => t.sortOrder).sort((a, b) => a - b);
    targets.forEach((t, i) => (t.sortOrder = orders[i]));
  };
  const sorted = () => ({
    items: [...db.items].sort((a, b) => a.sortOrder - b.sortOrder),
    projects: [...db.projects].sort((a, b) => a.sortOrder - b.sortOrder),
    contexts: [...db.contexts],
    settings: { ...db.settings },
  });

  const handlers: Record<string, (input: any) => unknown> = {
    list_all: () => structuredClone(sorted()),
    create_item: (input) => {
      const status: ItemStatus = input.status ?? 'inbox';
      if (!ACTIVE.includes(status)) fail(`${status} の状態では作れません`);
      if (input.date) validDate(input.date);
      if (status === 'calendar' && !input.date) fail('日付指定(calendar)には日付が要ります');
      if (input.projectId) exists(db.projects, 'projects', input.projectId);
      if (input.contextId) exists(db.contexts, 'contexts', input.contextId);
      const it: Item = {
        id: newId('item'), title: validTitle(input.title), notes: '', status,
        projectId: input.projectId ?? null, contextId: input.contextId ?? null, waitingFor: null,
        date: input.date ?? null, sortOrder: nextOrder(db.items), createdAt: now(),
        completedAt: null, trashedFrom: null,
      };
      db.items.push(it);
      return structuredClone(it);
    },
    update_item: ({ id, patch }) => {
      const cur = getItem(id);
      const to: ItemStatus = patch.status ?? cur.status;
      const ok = cur.status !== 'trash' && (to === cur.status || ACTIVE.includes(cur.status)
        || (cur.status === 'done' && (to === 'next' || to === 'trash')));
      if (!ok) fail(`その状態には移せません: ${cur.status} → ${to}`);
      const next: Item = { ...cur };
      if (patch.title !== undefined) next.title = validTitle(patch.title);
      if (patch.notes !== undefined) next.notes = patch.notes;
      if (patch.projectId !== undefined) {
        if (patch.projectId) exists(db.projects, 'projects', patch.projectId);
        next.projectId = patch.projectId;
      }
      if (patch.contextId !== undefined) {
        if (patch.contextId) exists(db.contexts, 'contexts', patch.contextId);
        next.contextId = patch.contextId;
      }
      if (patch.waitingFor !== undefined) next.waitingFor = patch.waitingFor;
      if (patch.date !== undefined) {
        if (patch.date) validDate(patch.date);
        next.date = patch.date;
      }
      if (to !== cur.status) {
        if (to === 'done') next.completedAt = now();
        else if (cur.status === 'done' && to === 'next') next.completedAt = null;
        if (to === 'trash') next.trashedFrom = cur.status;
        next.status = to;
        next.sortOrder = nextOrder(db.items);
      }
      if (next.status === 'calendar' && !next.date) fail('日付指定(calendar)には日付が要ります');
      Object.assign(cur, next);
      return structuredClone(cur);
    },
    restore_item: ({ id }) => {
      const it = getItem(id);
      if (it.status !== 'trash') fail(`その状態には移せません: ${it.status} → restore`);
      it.status = it.trashedFrom ?? 'inbox';
      it.trashedFrom = null;
      it.sortOrder = nextOrder(db.items);
      return structuredClone(it);
    },
    empty_trash: () => {
      const gone = db.items.filter((i) => i.status === 'trash');
      const goneProjects = new Set(db.projects.filter((p) => p.status === 'trash').map((p) => p.id));
      const add = gone.filter((i) => i.completedAt != null).length * 10;
      if (add > 0) db.settings.exp_archived = String(Number(db.settings.exp_archived ?? 0) + add);
      db.items = db.items.filter((i) => i.status !== 'trash');
      db.projects = db.projects.filter((p) => !goneProjects.has(p.id));
      db.items.forEach((i) => {
        if (i.projectId && goneProjects.has(i.projectId)) i.projectId = null;
      });
      return gone.length;
    },
    reorder_items: ({ ids }) => {
      reorder(db.items, 'items', ids);
      return null;
    },
    create_project: (input) => {
      const p: Project = {
        id: newId('project'), title: validTitle(input.title), status: input.status ?? 'active',
        sortOrder: nextOrder(db.projects), createdAt: now(),
      };
      db.projects.push(p);
      return structuredClone(p);
    },
    update_project: ({ id, patch }) => {
      const p = db.projects.find((x) => x.id === id) ?? fail(`見つかりません: projects ${id}`);
      if (patch.title !== undefined) p.title = validTitle(patch.title);
      if (patch.status !== undefined && patch.status !== p.status) {
        p.status = patch.status;
        p.sortOrder = nextOrder(db.projects);
      }
      return structuredClone(p);
    },
    reorder_projects: ({ ids }) => {
      reorder(db.projects, 'projects', ids);
      return null;
    },
    create_context: ({ name }) => {
      const n = (name ?? '').trim();
      if (!n) fail('コンテキストの名前を入力してください');
      if (db.contexts.some((c) => c.name === n)) fail(`同じ名前のコンテキストがあります: ${n}`);
      const c: Context = { id: newId('ctx'), name: n };
      db.contexts.push(c);
      return structuredClone(c);
    },
    rename_context: ({ id, name }) => {
      const c = db.contexts.find((x) => x.id === id) ?? fail(`見つかりません: contexts ${id}`);
      c.name = (name ?? '').trim() || fail('コンテキストの名前を入力してください');
      return structuredClone(c);
    },
    delete_context: ({ id }) => {
      db.contexts = db.contexts.filter((c) => c.id !== id);
      db.items.forEach((i) => {
        if (i.contextId === id) i.contextId = null;
      });
      return null;
    },
    set_setting: ({ key, value }) => {
      if (key !== 'sound_enabled' && key !== 'last_review_at') fail(`書けない設定です: ${key}`);
      db.settings[key] = value;
      return null;
    },
  };

  mockIPC((cmd, args) => {
    const a = (args ?? {}) as { input?: unknown };
    calls.push({ cmd, args: a.input });
    const f = failures.get(cmd);
    if (f !== undefined) {
      failures.delete(cmd);
      throw f;
    }
    const h = handlers[cmd] ?? fail(`unknown command ${cmd}`);
    return h(a.input);
  });

  return {
    db,
    calls,
    failNext: (cmd, message) => failures.set(cmd, message),
    callsOf: (cmd) => calls.filter((c) => c.cmd === cmd),
  };
}

export const uninstallFakeBackend = () => clearMocks();
