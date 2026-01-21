export type WatchlistType = 'indices' | 'stocks';

export type WatchlistInstrument = {
  id: string;
  symbol: string;
  name: string;
  createdAt: number;
  logoId?: string;
  currencyLogoId?: string;
};

export type Watchlist = {
  id: string;
  name: string;
  type: WatchlistType;
  items: WatchlistInstrument[];
  createdAt: number;
  updatedAt: number;
  description?: string;
};

export type NewInstrumentPayload = {
  symbol: string;
  name: string;
  logoId?: string;
  currencyLogoId?: string;
};

export type WatchlistDraftInstrument = {
  id?: string;
  symbol: string;
  name: string;
  logoId?: string;
  currencyLogoId?: string;
};

const DB_NAME = 'trading-dashboard';
const STORE_NAME = 'watchlists';
const DB_VERSION = 1;

let memoryStore: Watchlist[] = [];

function normalizeList(raw: Watchlist): Watchlist {
  const createdAt =
    typeof raw.createdAt === 'number' && Number.isFinite(raw.createdAt)
      ? raw.createdAt
      : Date.now();
  const updatedAt =
    typeof raw.updatedAt === 'number' && Number.isFinite(raw.updatedAt)
      ? raw.updatedAt
      : createdAt;
  const type: WatchlistType = raw.type === 'indices' ? 'indices' : raw.type === 'stocks' ? 'stocks' : 'stocks';
  const items = Array.isArray(raw.items) ? raw.items : [];

  const normalizedItems = items.map((item, index) => {
    const itemCreatedAt =
      typeof item.createdAt === 'number' && Number.isFinite(item.createdAt)
        ? item.createdAt
        : updatedAt + index;
    return {
      ...item,
      createdAt: itemCreatedAt,
      symbol: normalizeSymbol(item.symbol ?? ''),
      name: (item.name ?? '').trim(),
    };
  });
  const description =
    typeof (raw as any).description === 'string'
      ? (raw as any).description.trim()
      : '';

  return {
    id: raw.id,
    name: raw.name,
    type,
    items: normalizedItems,
    createdAt,
    updatedAt,
    description,
  };
}

function cloneWatchlists(source: Watchlist[]): Watchlist[] {
  return source.map(list => {
    const normalized = normalizeList(list);
    return {
      ...normalized,
      items: normalized.items.map(item => ({ ...item })),
    };
  });
}

function hasIndexedDb(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

async function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'));
  });
}

async function dbGetAll(): Promise<Watchlist[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const request = store.getAll();
    request.onsuccess = () => resolve((request.result as Watchlist[]) ?? []);
    request.onerror = () => reject(request.error ?? new Error('No se pudo leer IndexedDB'));
    tx.oncomplete = () => db.close();
    tx.onerror = () => reject(tx.error ?? new Error('Transaccion IndexedDB fallida'));
  });
}

async function dbPut(list: Watchlist): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const request = store.put(list);
    request.onerror = () => reject(request.error ?? new Error('No se pudo guardar watchlist'));
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => reject(tx.error ?? new Error('Transaccion IndexedDB fallida'));
  });
}

async function readAll(): Promise<Watchlist[]> {
  if (!hasIndexedDb()) {
    return cloneWatchlists(memoryStore);
  }
  try {
    const lists = await dbGetAll();
    memoryStore = cloneWatchlists(lists);
    return cloneWatchlists(lists);
  } catch (error) {
    console.warn('[watchlists] IndexedDB error, usando memoria', error);
    return cloneWatchlists(memoryStore);
  }
}

async function saveList(list: Watchlist): Promise<void> {
  const normalized = normalizeList(list);
  if (hasIndexedDb()) {
    try {
      await dbPut(normalized);
    } catch (error) {
      console.warn('[watchlists] no se pudo guardar en IndexedDB', error);
    }
  }
  const existingIndex = memoryStore.findIndex(entry => entry.id === normalized.id);
  const copy: Watchlist = {
    ...normalized,
    items: normalized.items.map(item => ({ ...item })),
  };
  if (existingIndex !== -1) {
    memoryStore.splice(existingIndex, 1, copy);
  } else {
    memoryStore.push(copy);
  }
}
function normalizeSymbol(value: string): string {
  return value.trim().toUpperCase();
}

function buildInstrumentFromDraft(
  draft: WatchlistDraftInstrument,
  fallbackId: string,
  fallbackCreatedAt: number,
  previous?: WatchlistInstrument,
): WatchlistInstrument {
  const symbol = normalizeSymbol(draft.symbol ?? previous?.symbol ?? '');
  const name = (draft.name ?? previous?.name ?? '').trim();
  return {
    id: draft.id ?? previous?.id ?? fallbackId,
    symbol,
    name,
    createdAt: previous?.createdAt ?? fallbackCreatedAt,
    logoId: draft.logoId ?? previous?.logoId,
    currencyLogoId: draft.currencyLogoId ?? previous?.currencyLogoId,
  };
}

function generateId(name: string, type: WatchlistType, timestamp: number): string {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug ? `${type}-${slug}-${timestamp}` : `${type}-watchlist-${timestamp}`;
}

export async function fetchWatchlists(): Promise<Watchlist[]> {
  const lists = await readAll();
  return cloneWatchlists(
    lists.sort((a, b) => a.createdAt - b.createdAt || a.name.localeCompare(b.name)),
  );
}

export async function createWatchlist(
  name: string,
  type: WatchlistType,
  drafts: WatchlistDraftInstrument[] = [],
  description: string = '',
): Promise<Watchlist[]> {
  const trimmed = name.trim();
  const now = Date.now();
  const descriptionValue = description.trim();
  const items = drafts.map((draft, index) =>
    buildInstrumentFromDraft(
      draft,
      `${normalizeSymbol(draft.symbol)}-${now + index}`,
      now + index,
    ),
  );
  const list: Watchlist = {
    id: generateId(trimmed || 'watchlist', type, now),
    name: trimmed || `Nueva lista (${type})`,
    type,
    items,
    createdAt: now,
    updatedAt: now,
    description: descriptionValue,
  };

  await saveList(list);
  return fetchWatchlists();
}

export async function updateWatchlist(
  id: string,
  updates: { name?: string; items?: WatchlistDraftInstrument[]; description?: string },
): Promise<Watchlist[]> {
  const lists = await readAll();
  const target = lists.find(list => list.id === id);
  if (!target) {
    return fetchWatchlists();
  }
  const now = Date.now();
  const name =
    updates.name && updates.name.trim().length > 0 ? updates.name.trim() : target.name;
  const items = updates.items
    ? updates.items.map((draft, index) =>
        buildInstrumentFromDraft(
          draft,
          `${normalizeSymbol(draft.symbol)}-${now + index}`,
          now + index,
          draft.id ? target.items.find(item => item.id === draft.id) : undefined,
        ),
      )
    : target.items;

  const updated: Watchlist = {
    ...target,
    name,
    items,
    updatedAt: now,
    description:
      typeof updates.description === 'string'
        ? updates.description.trim()
        : (target.description ?? ''),
  };

  await saveList(updated);
  return fetchWatchlists();
}

export async function addInstrumentToWatchlist(
  watchlistId: string,
  payload: NewInstrumentPayload,
): Promise<Watchlist[]> {
  const lists = await readAll();
  const target = lists.find(list => list.id === watchlistId);
  if (!target) {
    return fetchWatchlists();
  }

  const now = Date.now();
  const instrument: WatchlistInstrument = {
    id: `${normalizeSymbol(payload.symbol)}-${now}`,
    symbol: normalizeSymbol(payload.symbol),
    name: payload.name.trim(),
    createdAt: now,
    logoId: payload.logoId,
    currencyLogoId: payload.currencyLogoId,
  };

  const updated: Watchlist = {
    ...target,
    items: [instrument, ...target.items],
    updatedAt: now,
    description: target.description,
  };

  await saveList(updated);
  return fetchWatchlists();
}

async function dbDelete(id: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.delete(id);
    req.onerror = () => reject(req.error ?? new Error('No se pudo eliminar watchlist'));
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => reject(tx.error ?? new Error('Transaccion IndexedDB fallida'));
  });
}

async function removeListFromStore(id: string): Promise<void> {
  if (hasIndexedDb()) {
    try { await dbDelete(id); }
    catch (err) { console.warn('[watchlists] no se pudo borrar en IndexedDB', err); }
  }
  memoryStore = memoryStore.filter(l => l.id !== id);
}


export async function deleteWatchlist(id: string): Promise<Watchlist[]> {
  await removeListFromStore(id);
  return fetchWatchlists(); // devuelve el arreglo actualizado y normalizado
}


