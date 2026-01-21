import { format } from 'date-fns';

type EventType = 'noticia' | 'vencimiento' | 'dato';

export type EconomicEvent = {
  id: string;
  title: string;
  source?: string;
  time?: string;
  impact?: 'low' | 'medium' | 'high';
  type: EventType;
};

export const mockEconomicEventsByDate: Record<string, EconomicEvent[]> = {
  '2025-11-20': [
    {
      id: 'n1',
      title: 'FOMC Minutes',
      source: 'Fed',
      time: '14:00',
      impact: 'high',
      type: 'dato',
    },
    {
      id: 'n2',
      title: 'Opcion mensual SPY (Venc.)',
      source: 'CBOE',
      time: '16:00',
      impact: 'medium',
      type: 'vencimiento',
    },
    {
      id: 'n3',
      title: 'Apple presenta nuevo chip M-Series',
      source: 'Bloomberg',
      time: '09:00',
      impact: 'medium',
      type: 'noticia',
    },
  ],
  '2025-11-21': [
    {
      id: 'n4',
      title: 'PMI Manufacturero (flash)',
      source: 'S&P Global',
      time: '09:45',
      impact: 'medium',
      type: 'dato',
    },
    {
      id: 'n5',
      title: 'Venc. semanal opciones QQQ',
      source: 'CBOE',
      time: '16:00',
      impact: 'medium',
      type: 'vencimiento',
    },
  ],
};

type EconomicNewsWidgetProps = {
  date: Date;
  eventsByDate?: Record<string, EconomicEvent[]>;
};

const typeLabels: Record<EventType, string> = {
  noticia: 'Noticia',
  vencimiento: 'Vencimiento',
  dato: 'Dato eco.',
};

const typeStyles: Record<EventType, string> = {
  noticia: 'bg-sky-500/15 text-sky-200 border-sky-500/40',
  vencimiento: 'bg-amber-500/15 text-amber-200 border-amber-500/40',
  dato: 'bg-emerald-500/15 text-emerald-200 border-emerald-500/40',
};

const impactStyles: Record<NonNullable<EconomicEvent['impact']>, string> = {
  low: 'text-slate-400',
  medium: 'text-amber-300',
  high: 'text-rose-300',
};

export function EconomicNewsWidget({ date, eventsByDate }: EconomicNewsWidgetProps) {
  const key = format(date, 'yyyy-MM-dd');
  const events = (eventsByDate ?? mockEconomicEventsByDate)[key] ?? [];

  return (
    <section className="h-full overflow-y-auto rounded-[20px] border border-white/5 bg-slate-950/60 p-2 text-slate-100 shadow-xl shadow-black/30">
      {events.length === 0 ? (
        <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/5 p-4 text-center text-xs text-slate-400">
          No events.
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {events.map(event => (
            <article
              key={event.id}
              className="group relative flex flex-col gap-1 rounded-xl border border-white/5 bg-white/5 px-3 py-2 transition-colors hover:bg-white/10"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={`rounded-md border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${typeStyles[event.type]}`}>
                    {typeLabels[event.type]}
                  </span>
                  <span className="text-xs font-medium text-slate-400">{event.time}</span>
                </div>
                {event.impact && (
                  <div className={`h-1.5 w-1.5 rounded-full ${event.impact === 'high' ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]' : event.impact === 'medium' ? 'bg-amber-500' : 'bg-slate-500'}`} />
                )}
              </div>

              <h4 className="line-clamp-2 text-xs font-medium text-slate-200 group-hover:text-white">
                {event.title}
              </h4>

              <div className="flex items-center justify-between text-[10px] text-slate-500">
                <span>{event.source}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
