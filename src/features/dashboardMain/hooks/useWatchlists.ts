import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  createWatchlist,
  deleteWatchlist,
  fetchWatchlists,
  updateWatchlist,
  Watchlist,
  WatchlistDraftInstrument,
  WatchlistType,
} from '@/features/dashboardMain/services/watchlists.service';

interface UseWatchlistsResult {
  lists: Watchlist[];
  loading: boolean;
  error: string | null;
  activeId: string | null;
  setActiveId: (id: string) => void;
  createList: (
    name: string,
    type: WatchlistType,
    items?: WatchlistDraftInstrument[],
    description?: string
  ) => Promise<void>;
  updateList: (
    id: string,
    updates: { name?: string; items?: WatchlistDraftInstrument[]; description?: string }
  ) => Promise<void>;
  deleteList: (id: string) => Promise<void>;
}

export function useWatchlists(): UseWatchlistsResult {
  const [lists, setLists] = useState<Watchlist[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeId, setActiveIdState] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchWatchlists();
      setLists(response);
      if (!activeId && response.length > 0) {
        setActiveIdState(response[0].id);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudieron cargar las watchlists';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [activeId]);

  useEffect(() => {
    void load();
  }, [load]);

  const setActiveId = useCallback((id: string) => {
    setActiveIdState(id);
  }, []);

  const createList: UseWatchlistsResult['createList'] = useCallback(
    async (name, type, items = [], description = '') => {
      const trimmed = name.trim();
      if (!trimmed) return;
      setLoading(true);
      setError(null);
      try {
        const response = await createWatchlist(trimmed, type, items, description);
        setLists(response);
        setActiveIdState(response[response.length - 1]?.id ?? null);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'No se pudo crear la watchlist';
        setError(message);
        throw (err instanceof Error ? err : new Error(message));
      } finally {
        setLoading(false);
      }
    },
  []);

  const updateList: UseWatchlistsResult['updateList'] = useCallback(
    async (id, updates) => {
      setLoading(true);
      setError(null);
      try {
        const response = await updateWatchlist(id, updates);
        setLists(response);
        setActiveIdState(id);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'No se pudo actualizar la watchlist';
        setError(message);
        throw (err instanceof Error ? err : new Error(message));
      } finally {
        setLoading(false);
      }
    },
  []);

  const deleteList: UseWatchlistsResult['deleteList'] = useCallback(
    async (id) => {
      setLoading(true);
      setError(null);
      try {
        const prevIndex = lists.findIndex(list => list.id === id);
        const response = await deleteWatchlist(id);

        let nextActive: string | null = null;
        if (activeId !== id) {
          nextActive = activeId && response.some(list => list.id === activeId)
            ? activeId
            : (response[0]?.id ?? null);
        } else if (response.length === 0) {
          nextActive = null;
        } else {
          const candidate = response[prevIndex] ?? response[prevIndex - 1] ?? response[0];
          nextActive = candidate?.id ?? null;
        }

        setLists(response);
        setActiveIdState(nextActive);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'No se pudo eliminar la watchlist';
        setError(message);
        throw (err instanceof Error ? err : new Error(message));
      } finally {
        setLoading(false);
      }
    },
  [lists, activeId]);

  return useMemo(
    () => ({
      lists,
      loading,
      error,
      activeId,
      setActiveId,
      createList,
      updateList,
      deleteList,
    }),
    [lists, loading, error, activeId, setActiveId, createList, updateList, deleteList],
  );
}
