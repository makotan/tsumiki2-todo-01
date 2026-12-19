// 画面の状態:list_all の結果を 1 つ持ち、変更のたびに api を呼んでから読み直す(データは小さいので単純に)。
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import * as api from '../api';
import type { ListAll } from '../domain/types';

export const errorMessage = (e: unknown): string =>
  typeof e === 'string' ? e : e instanceof Error ? e.message : String(e);

export interface Store {
  data: ListAll | null;
  loading: boolean;
  /** list_all の失敗(バックエンドの日本語のメッセージ) */
  loadError: string | null;
  /** D2: sound_enabled が無ければ true */
  soundEnabled: boolean;
  reload: () => Promise<void>;
  createItem: (input: api.CreateItemInput) => Promise<unknown>;
  updateItem: (id: string, patch: api.ItemPatch) => Promise<unknown>;
  restoreItem: (id: string) => Promise<unknown>;
  emptyTrash: () => Promise<number>;
  reorderItems: (ids: string[]) => Promise<unknown>;
  createProject: (input: api.CreateProjectInput) => Promise<unknown>;
  updateProject: (id: string, patch: api.ProjectPatch) => Promise<unknown>;
  reorderProjects: (ids: string[]) => Promise<unknown>;
  createContext: (name: string) => Promise<unknown>;
  renameContext: (id: string, name: string) => Promise<unknown>;
  deleteContext: (id: string) => Promise<unknown>;
  setSetting: (key: string, value: string) => Promise<unknown>;
  setSoundEnabled: (enabled: boolean) => Promise<unknown>;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<ListAll | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setData(await api.listAll());
      setLoadError(null);
    } catch (e) {
      setLoadError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const store = useMemo<Store>(() => {
    /** 変更を呼び、成功したら読み直す。失敗はバックエンドの文字列のまま reject する */
    const mutate = <A extends unknown[], R>(fn: (...a: A) => Promise<R>) => async (...a: A): Promise<R> => {
      let r: R;
      try {
        r = await fn(...a);
      } catch (e) {
        throw errorMessage(e);
      }
      await reload();
      return r;
    };
    return {
      data,
      loading,
      loadError,
      soundEnabled: data?.settings.sound_enabled !== 'false',
      reload,
      createItem: mutate(api.createItem),
      updateItem: mutate(api.updateItem),
      restoreItem: mutate(api.restoreItem),
      emptyTrash: mutate(api.emptyTrash),
      reorderItems: mutate(api.reorderItems),
      createProject: mutate(api.createProject),
      updateProject: mutate(api.updateProject),
      reorderProjects: mutate(api.reorderProjects),
      createContext: mutate(api.createContext),
      renameContext: mutate(api.renameContext),
      deleteContext: mutate(api.deleteContext),
      setSetting: mutate(api.setSetting),
      setSoundEnabled: mutate((on: boolean) => api.setSetting('sound_enabled', on ? 'true' : 'false')),
    };
  }, [data, loading, loadError, reload]);

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const s = useContext(StoreContext);
  if (!s) throw new Error('useStore must be used inside <StoreProvider>');
  return s;
}

/** 読み込み済みのデータ(StoreProvider の中で、読み込みの後に描く部品から使う) */
export function useData(): ListAll {
  const { data } = useStore();
  if (!data) throw new Error('data is not loaded');
  return data;
}
