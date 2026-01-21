import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from 'lucide-react';

import { useWatchlists } from '@/features/dashboardMain/hooks/useWatchlists';
import { usePortfolioReport } from '@/features/dashboardMain/hooks/usePortfolioReport';
import type {
  Watchlist,
  WatchlistDraftInstrument,
  WatchlistType,
} from '@/features/dashboardMain/services/watchlists.service';
import type { PortfolioValuation } from '@/features/portfolio/services/portfolio.api';
import { formatCurrency, formatPercent } from '@/features/portfolio/utils/formatting';
import TradingViewMiniSymbol from './TradingViewMiniSymbol';

// --- Props ---
type Props = {
  className?: string;
  activeId: string; // Recibe el ID activo del padre
  onActiveIdChange: (id: string) => void; // Callback para cambiarlo
};

type DraftItem = {
  localId: string;
  id?: string;
  symbol: string;
  name: string;
};

type ModalMode = 'create' | 'edit';

type ModalState =
  | { open: false }
  | { open: true; mode: 'create' }
  | { open: true; mode: 'edit'; initial: Watchlist };

type ModalConfirmPayload = {
  name: string;
  type: WatchlistType;
  items: DraftItem[];
  description: string;
};

const typeOptions: Array<{ value: WatchlistType; label: string }> = [
  { value: 'stocks', label: 'Stocks' },
  { value: 'indices', label: 'Indices' },
];

const ACTION_BUTTON_BASE =
  'inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.25em] transition focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/40';
const ICON_NAV_BUTTON =
  'inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/70 transition hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-white/5';
const TAB_BUTTON_BASE =
  'flex-shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wide transition';

function toDraftItems(source?: Watchlist): DraftItem[] {
  if (!source) return [];
  return source.items.map(item => ({
    localId: item.id,
    id: item.id,
    symbol: item.symbol,
    name: item.name,
  }));
}

// =================== MODAL ===================

function WatchlistEditorModal({
  open,
  mode,
  initial,
  onConfirm,
  onClose,
}: {
  open: boolean;
  mode: ModalMode;
  initial?: Watchlist;
  onConfirm: (payload: ModalConfirmPayload) => Promise<void>;
  onClose: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [type, setType] = useState<WatchlistType>(initial?.type ?? 'stocks');
  const [draftItems, setDraftItems] = useState<DraftItem[]>(toDraftItems(initial));
  const [description, setDescription] = useState(initial?.description ?? '');
  const [newSymbol, setNewSymbol] = useState('');
  const [newName, setNewName] = useState('');
  const [editing, setEditing] = useState<DraftItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open || typeof document === 'undefined') return;
    document.body.classList.add('overflow-hidden');
    return () => document.body.classList.remove('overflow-hidden');
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setName(initial?.name ?? '');
    setType(initial?.type ?? 'stocks');
    setDraftItems(toDraftItems(initial));
    setDescription(initial?.description ?? '');
    setNewSymbol('');
    setNewName('');
    setEditing(null);
    setError(null);
  }, [open, initial, mode]);

  const disabledType = mode === 'edit';

  const addItem = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newSymbol.trim() || !newName.trim()) {
      setError('Completa simbolo y nombre antes de agregar.');
      return;
    }
    const symbol = newSymbol.trim().toUpperCase();
    const nameValue = newName.trim();
    const localId = `tmp-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    setDraftItems(prev => [...prev, { localId, symbol, name: nameValue }]);
    setNewSymbol('');
    setNewName('');
    setError(null);
  };

  const handleEdit = (item: DraftItem) => {
    setEditing({ ...item });
    setError(null);
  };

  const saveEdit = () => {
    if (!editing) return;
    if (!editing.symbol.trim() || !editing.name.trim()) {
      setError('Completa simbolo y nombre antes de guardar.');
      return;
    }
    const symbol = editing.symbol.trim().toUpperCase();
    const nameValue = editing.name.trim();
    setDraftItems(prev =>
      prev.map(item =>
        item.localId === editing.localId ? { ...item, symbol, name: nameValue } : item,
      ),
    );
    setEditing(null);
    setError(null);
  };

  const removeItem = (localId: string) => {
    setDraftItems(prev => prev.filter(item => item.localId !== localId));
    if (editing?.localId === localId) setEditing(null);
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError('El nombre es obligatorio.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onConfirm({
        name: name.trim(),
        type,
        items: draftItems,
        description: description.trim(),
      });
      onClose();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'No se pudo guardar la watchlist.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative max-h-[95vh] w-[min(520px,95vw)] space-y-5 overflow-hidden rounded-[28px] border border-white/10 bg-slate-950/95 p-6 text-slate-100 shadow-2xl shadow-black/50">
        <header className="space-y-1">
          <h3 className="text-base font-semibold leading-none">
            {mode === 'create' ? 'Nueva watchlist' : 'Editar watchlist'}
          </h3>
          <p className="text-xs text-slate-400">
            Define el nombre, tipo, descripción e instrumentos que quieres seguir desde el
            dashboard.
          </p>
        </header>

        <div className="space-y-5 text-xs overflow-y-auto pr-1 scrollbar-thin scrollbar-track-slate-900 scrollbar-thumb-white/10">
          <div className="space-y-2">
            <label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Tipo
            </label>
            <div className="flex gap-2">
              {typeOptions.map(option => (
                <button
                  key={option.value}
                  type="button"
                  disabled={disabledType && option.value !== type}
                  className={clsx(
                    'h-9 flex-1 rounded-lg border px-3 font-semibold transition',
                    option.value === type
                      ? 'border-primary bg-primary/10 text-primary shadow-sm'
                      : 'border-border/60 bg-background text-muted-foreground hover:bg-muted',
                    disabledType && option.value !== type ? 'opacity-60' : '',
                  )}
                  onClick={() => !disabledType && setType(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Nombre de la lista
            </label>
            <input
              className="w-full rounded-lg border bg-background px-3 py-2 text-xs outline-none focus-visible:ring-2 focus-visible:ring-primary"
              placeholder={type === 'stocks' ? 'Ej: Energia' : 'Ej: Mercados globales'}
              value={name}
              onChange={event => setName(event.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Descripcion (tooltip)
            </label>
            <textarea
              className="h-20 w-full resize-none rounded-lg border bg-background px-3 py-2 text-xs outline-none focus-visible:ring-2 focus-visible:ring-primary"
              placeholder="Breve descripcion para mostrar en tooltips."
              value={description}
              onChange={event => setDescription(event.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Instrumentos
            </label>
            <form
              className="grid grid-cols-1 gap-2 rounded-xl border border-dashed border-border/60 bg-muted/20 p-3 md:grid-cols-[140px_minmax(0,1fr)_auto]"
              onSubmit={addItem}
            >
              <input
                className="rounded-lg border bg-background px-2 py-1 text-xs outline-none focus-visible:ring-2 focus-visible:ring-primary"
                placeholder={type === 'stocks' ? 'NYSE:EGY' : 'FOREXCOM:SPXUSD'}
                value={newSymbol}
                onChange={event => setNewSymbol(event.target.value)}
              />
              <input
                className="rounded-lg border bg-background px-2 py-1 text-xs outline-none focus-visible:ring-2 focus-visible:ring-primary md:col-span-2"
                placeholder="Nombre"
                value={newName}
                onChange={event => setNewName(event.target.value)}
              />
              <button
                type="submit"
                className="rounded-lg bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60 md:w-[120px]"
                disabled={submitting}
              >
                Agregar
              </button>
              <p className="col-span-full text-[11px] text-muted-foreground md:col-span-3">
                Usa el formato TradingView (por ejemplo NYSE:EGY o FOREXCOM:SPXUSD).
              </p>
            </form>

            {draftItems.length === 0 ? (
              <div className="rounded-xl border border-border/60 bg-muted/20 px-4 py-3 text-xs text-muted-foreground">
                Aun no agregas instrumentos a esta watchlist.
              </div>
            ) : (
              <ul className="max-h-[20vh] space-y-2 overflow-y-auto pr-1">
                {draftItems.map(item => {
                  const isEditing = editing?.localId === item.localId;
                  return (
                    <li
                      key={item.localId}
                      className="rounded-xl border border-border/60 bg-background/70 px-3 py-2"
                    >
                      {isEditing ? (
                        <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-3">
                          <input
                            className="rounded-lg border bg-background px-2 py-1 text-xs outline-none focus-visible:ring-2 focus-visible:ring-primary md:w-[140px]"
                            value={editing.symbol}
                            onChange={event =>
                              setEditing(current =>
                                current ? { ...current, symbol: event.target.value } : current,
                              )
                            }
                          />
                          <input
                            className="flex-1 rounded-lg border bg-background px-2 py-1 text-xs outline-none focus-visible:ring-2 focus-visible:ring-primary"
                            value={editing.name}
                            onChange={event =>
                              setEditing(current =>
                                current ? { ...current, name: event.target.value } : current,
                              )
                            }
                          />
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              className="rounded-lg bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60"
                              onClick={saveEdit}
                              disabled={submitting}
                            >
                              Guardar
                            </button>
                            <button
                              type="button"
                              className="rounded-lg border border-border/60 px-3 py-1 text-xs font-semibold text-muted-foreground transition hover:border-primary hover:text-primary"
                              onClick={() => setEditing(null)}
                              disabled={submitting}
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1 text-sm font-semibold text-white">
                              <span className="truncate">{item.symbol}</span>
                            </div>
                            <p className="truncate text-xs text-muted-foreground">
                              {item.name}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              className="rounded-lg border border-border/60 px-3 py-1 text-xs font-semibold text-muted-foreground transition hover:border-primary hover:text-primary"
                              onClick={() => handleEdit(item)}
                              disabled={submitting}
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-1 text-xs font-semibold text-destructive transition hover:border-destructive hover:bg-destructive/20 disabled:opacity-60"
                              onClick={() => removeItem(item.localId)}
                              disabled={submitting}
                            >
                              Eliminar
                            </button>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {error && (
          <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            className="rounded-lg border border-border/60 px-4 py-2 text-xs font-semibold text-muted-foreground transition hover:border-primary hover:text-primary"
            onClick={onClose}
            disabled={submitting}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {mode === 'create' ? 'Crear watchlist' : 'Guardar cambios'}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

// =================== PANEL PRINCIPAL ===================

export default function WatchlistPanel({
  className,
  activeId,
  onActiveIdChange,
}: Props) {
  const {
    lists,
    loading,
    error: listsError,
    createList,
    updateList,
    deleteList,
  } = useWatchlists();

  const {
    report,
    loading: reportLoading,
    error: reportError,
  } = usePortfolioReport({ profile: 'real', taxRate: 0.1 });

  const [modalState, setModalState] = useState<ModalState>({ open: false });
  const [hoverPreview, setHoverPreview] = useState<{
    symbol: string;
    top: number;
    left: number;
  } | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const activeList = useMemo(
    () => lists.find(list => list.id === activeId) ?? null,
    [lists, activeId],
  );

  const canNavigate = lists.length > 1;
  const activeIndex = activeList ? lists.findIndex(list => list.id === activeList.id) : -1;

  const navigate = (step: number) => {
    if (!lists.length) return;
    const baseIndex = activeIndex >= 0 ? activeIndex : 0;
    const nextIndex = (baseIndex + step + lists.length) % lists.length;
    onActiveIdChange(lists[nextIndex].id);
  };

  const openCreateModal = () => setModalState({ open: true, mode: 'create' });
  const openEditModal = () => {
    if (activeList) {
      setModalState({ open: true, mode: 'edit', initial: activeList });
    }
  };
  const closeModal = () => setModalState({ open: false });

  const mapDraftToService = (items: DraftItem[]): WatchlistDraftInstrument[] =>
    items.map(item => ({
      id: item.id,
      symbol: item.symbol,
      name: item.name,
    }));

  const handleModalConfirm = async (payload: ModalConfirmPayload) => {
    if (modalState.open && modalState.mode === 'create') {
      await createList(
        payload.name,
        payload.type,
        mapDraftToService(payload.items),
        payload.description,
      );
    } else if (modalState.open && modalState.mode === 'edit' && 'initial' in modalState) {
      await updateList(modalState.initial.id, {
        name: payload.name,
        items: mapDraftToService(payload.items),
        description: payload.description,
      });
    }
  };

  const handleDelete = async () => {
    if (!activeList) return;
    const ok = window.confirm(`Eliminar la watchlist "${activeList.name}"?`);
    if (!ok) return;
    await deleteList(activeList.id);
  };

  useEffect(() => {
    if (activeList) return;
    if (lists.length > 0) {
      onActiveIdChange(lists[0].id);
    }
  }, [lists, activeList, onActiveIdChange]);

  // === MAPEO DE VALUACIONES POR TICKER ===
  const valuationsBySymbol = useMemo(() => {
    const result = new Map<string, PortfolioValuation>();
    (report?.items ?? []).forEach(item => {
      result.set(item.symbol.toUpperCase(), item);
    });
    return result;
  }, [report?.items]);

  const watchlistRows = useMemo(() => {
    if (!activeList) return [];

    return activeList.items.map(instrument => {
      const [, tickerRaw] = instrument.symbol.split(':');
      const tickerKey = (tickerRaw ?? instrument.symbol).toUpperCase();
      const valuation = valuationsBySymbol.get(tickerKey) ?? null;

      return {
        instrument,
        valuation,
      };
    });
  }, [activeList, valuationsBySymbol]);

  useEffect(() => {
    if (!watchlistRows.length) {
      setHoverPreview(null);
      return;
    }
    setHoverPreview(prev => {
      if (prev && watchlistRows.some(row => row.instrument.symbol === prev.symbol)) {
        return prev;
      }
      return null;
    });
  }, [watchlistRows]);

  const showPreview = (symbol: string, target: HTMLButtonElement) => {
    const targetRect = target.getBoundingClientRect();
    const popupHeight = 220;
    const popupWidth = 260;

    // Coordenadas relativas a la ventana (viewport)
    const rawTop = targetRect.top + targetRect.height / 2 - popupHeight / 2;
    const rawLeft = targetRect.right + 16;

    const boundedTop = Math.max(8, Math.min(rawTop, window.innerHeight - popupHeight - 8));
    const boundedLeft = Math.max(8, Math.min(rawLeft, window.innerWidth - popupWidth - 8));

    setHoverPreview({
      symbol,
      top: boundedTop,
      left: boundedLeft,
    });
  };


  const hidePreview = () => setHoverPreview(null);

  return (
    <section
      className={clsx(
        'w-full rounded-[24px] border border-white/10 bg-slate-950/65 text-slate-100 shadow-[0_25px_50px_rgba(2,6,23,0.55)] md:flex-1',
        className,
      )}
    >
      {/* CONTENEDOR DOS COLUMNAS */}
      <div className="flex flex-col md:flex-row md:gap-4 md:divide-x md:divide-white/10">
        {/* ========== MENU IZQUIERDA ========== */}
        <aside className="md:w-80 flex-shrink-0 border-b border-white/5 px-4 py-4 md:border-b-0 md:px-6 space-y-4">
          <div className="space-y-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold text-white">
                  {activeList?.name ?? 'Mis watchlists'}
                </h2>
                {activeList && (
                  <span className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.3em] text-slate-200">
                    {activeList.type === 'stocks' ? 'Stocks' : 'Indices'}
                  </span>
                )}
                <span className="text-[11px] text-slate-500">
                  {lists.length ? `${lists.length} listas` : 'Sin listas'}
                </span>
              </div>
              <p
                className="text-xs text-slate-400"
                title={activeList?.description ?? undefined}
              >
                {activeList?.description ??
                  'Gestiona tus watchlists personalizadas para indices o acciones desde aqui.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className={clsx(
                  ACTION_BUTTON_BASE,
                  'border-white/20 text-slate-200 hover:border-white/50 hover:text-white',
                  (!activeList || loading) && 'opacity-50',
                )}
                onClick={openEditModal}
                disabled={!activeList || loading}
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Editar</span>
              </button>
              <button
                type="button"
                className={clsx(
                  ACTION_BUTTON_BASE,
                  'border-dashed border-white/20 text-white hover:border-white/50',
                  loading && 'opacity-50',
                )}
                onClick={openCreateModal}
                disabled={loading}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Lista</span>
              </button>
              {activeList && (
                <button
                  type="button"
                  className={clsx(
                    ACTION_BUTTON_BASE,
                    'border-rose-400/50 text-rose-200 hover:border-rose-300 hover:text-rose-100',
                    loading && 'opacity-50',
                  )}
                  onClick={handleDelete}
                  disabled={loading}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Eliminar</span>
                </button>
              )}
            </div>
          </div>

          {/* Navegación de watchlists */}
          <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-2 py-1">
            <button
              type="button"
              className={ICON_NAV_BUTTON}
              onClick={() => navigate(-1)}
              disabled={!canNavigate || loading}
              aria-label="Anterior watchlist"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div
              className="flex flex-1 items-center gap-1 overflow-x-auto px-1 py-1 scrollbar-none"
              role="tablist"
              aria-label="Watchlists"
            >
              {lists.map(list => {
                const isActive = list.id === activeId;
                return (
                  <button
                    key={list.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`watchlist-panel-${list.id}`}
                    tabIndex={isActive ? 0 : -1}
                    className={clsx(
                      TAB_BUTTON_BASE,
                      isActive
                        ? 'bg-white text-slate-900 shadow-[0_12px_30px_rgba(15,23,42,0.4)]'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white',
                    )}
                    onClick={() => onActiveIdChange(list.id)}
                  >
                    {list.name}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              className={ICON_NAV_BUTTON}
              onClick={() => navigate(1)}
              disabled={!canNavigate || loading}
              aria-label="Siguiente watchlist"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </aside>

        {/* ========== TABLA DERECHA ========== */}
        <main className="flex-1 md:min-h-[230px]">
          <div className="space-y-2 px-1 pb-1 pt-2 md:px-2">
            {loading && (
              <div className="text-[11px] text-slate-400">Sincronizando watchlists...</div>
            )}
            {listsError && (
              <div className="rounded-2xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {listsError}
              </div>
            )}
            {reportLoading && (
              <div className="text-[11px] text-slate-400">
                Actualizando valuaciones del portafolio...
              </div>
            )}
            {reportError && (
              <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                {reportError}
              </div>
            )}

            {!activeList ? (
              <div className="rounded-2xl border border-dashed border-white/15 bg-white/5 px-2 py-6 text-center text-xs text-slate-300">
                No hay watchlists creadas. Usa "+ Lista" para definir tu primera configuracion.
              </div>
            ) : !watchlistRows.length ? (
              <div className="rounded-2xl border border-dashed border-white/15 bg-white/5 px-2 py-6 text-center text-xs text-slate-400">
                <p>Esta lista aun no tiene instrumentos. Empieza agregando tus simbolos favoritos.</p>
                <p className="text-[11px]">
                  Usa el boton "+ Lista" para crear configuraciones y agrega simbolos en el modal.
                </p>
              </div>
            ) : (
              <div className="relative" id={`watchlist-panel-${activeList.id}`} role="tabpanel ">
                <div
                  className="rounded-[28px] border border-white/10 bg-white/5 text-sm text-slate-100 max-h-[360px] overflow-hidden"
                  ref={listRef}
                  onMouseLeave={hidePreview}
                >
                  <div className="divide-y divide-white/5 max-h-[320px] overflow-y-auto scrollbar-hide">
                    {/* HEADER tabla */}
                    <div className="grid grid-cols-[auto_minmax(0,2.4fr)_repeat(4,1fr)] gap-x-4 px-4 pt-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.35em] text-slate-500">
                      <span />
                      <span className="text-left">Ticker</span>
                      <span className="text-right">OF</span>
                      <span className="text-right">BP</span>
                      <span className="text-right">IP</span>
                      <span className="text-right">PnL</span>
                    </div>

                    {watchlistRows.map(({ instrument, valuation }) => {
                      const [venueRaw, tickerRaw] = instrument.symbol.split(':');
                      const ticker = tickerRaw ?? instrument.symbol;
                      const venue = venueRaw ?? '';
                      const stockOutflow =
                        valuation?.stockCostOutflow != null
                          ? Math.abs(valuation.stockCostOutflow)
                          : null;
                      const adjustedCost = valuation?.adjustedCostBasis ?? null;
                      const marketValue = valuation?.marketValue ?? null;
                      const perfRatio =
                        adjustedCost && adjustedCost !== 0 && marketValue != null
                          ? (marketValue - adjustedCost) / adjustedCost
                          : null;
                      const perfTone =
                        perfRatio == null
                          ? 'text-slate-400'
                          : perfRatio > 0
                            ? 'text-emerald-400'
                            : perfRatio < 0
                              ? 'text-rose-400'
                              : 'text-slate-400';

                      return (
                        <button
                          key={instrument.id}
                          type="button"
                          onMouseEnter={event =>
                            showPreview(instrument.symbol, event.currentTarget)
                          }
                          className="grid w-full grid-cols-[auto_minmax(0,2.5fr)_repeat(4,1fr)] gap-x-4 px-4 py-2.5 text-left text-xs transition hover:bg-white/5"
                        >
                          {/* avatar */}
                          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 text-[11px] font-semibold text-white">
                            {ticker.slice(0, 2)}
                          </div>

                          {/* info ticker */}
                          <div className="min-w-0">
                            <div className="flex items-center gap-1 text-sm font-semibold text-white">
                              <span className="truncate max-w-[60px]">{ticker}</span>
                              <span className="shrink-0 text-[10px] text-slate-400">D</span>
                            </div>
                            <p className="text-[11px] text-slate-400 truncate max-w-[150px]">
                              {instrument.name}
                            </p>
                            {venue && (
                              <p className="text-[9px] uppercase tracking-[0.35em] text-slate-500">
                                {venue}
                              </p>
                            )}
                          </div>

                          {/* OF */}
                          <div className="flex items-center justify-end text-right">
                            <p className="text-xs text-slate-200 tabular-nums">
                              {stockOutflow == null ? '-' : formatCurrency(stockOutflow)}
                            </p>
                          </div>

                          {/* BP */}
                          <div className="flex items-center justify-end text-right">
                            <p className="text-xs text-slate-200 tabular-nums">
                              {adjustedCost == null ? '-' : formatCurrency(adjustedCost)}
                            </p>
                          </div>

                          {/* IP */}
                          <div className="flex items-center justify-end text-right">
                            <p className="text-xs text-white tabular-nums">
                              {marketValue == null ? '-' : formatCurrency(marketValue)}
                            </p>
                          </div>

                          {/* PnL */}
                          <div className="flex items-center justify-end text-right">
                            <p className={clsx('text-xs font-semibold tabular-nums', perfTone)}>
                              {perfRatio == null ? '-' : formatPercent(perfRatio)}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {hoverPreview &&
                  typeof document !== 'undefined' &&
                  createPortal(
                    <div
                      className="pointer-events-none fixed z-[70] w-64 max-w-[90vw] rounded-3xl border border-white/10 bg-slate-950/90 p-1 shadow-2xl shadow-black/60"
                      style={{ top: hoverPreview.top, left: hoverPreview.left }}
                    >
                      <div className="h-44 overflow-hidden rounded-2xl border border-white/10 bg-slate-900/80">
                        <TradingViewMiniSymbol symbol={hoverPreview.symbol} />
                      </div>
                    </div>,
                    document.body,
                  )}

              </div>
            )}
          </div>
        </main>
      </div>

      <WatchlistEditorModal
        open={modalState.open}
        mode={modalState.open ? modalState.mode : 'create'}
        initial={modalState.open && modalState.mode === 'edit' ? modalState.initial : undefined}
        onConfirm={handleModalConfirm}
        onClose={closeModal}
      />
    </section>
  );
}
