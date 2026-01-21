import React, { useEffect, useMemo, useRef, useState } from 'react';
import { addDays, addMonths, eachDayOfInterval, endOfMonth, format, isSameDay, isSameMonth, isWeekend, startOfMonth, subMonths } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { EconomicNewsWidget, type EconomicEvent } from '../news/EconomicNewsWidget';

type CalendarEvent = EconomicEvent;

type MonthData = {
  monthDate: Date;
  days: Date[];
};

type Ring = {
  id: 'prev' | 'current' | 'next';
  label: string;
  innerR: number;
  outerR: number;
  data: MonthData;
  muted: boolean;
};

type RadialCalendarProps = {
  value?: Date;
  onChange?: (date: Date) => void;
  eventsByDate?: Record<string, CalendarEvent[]>; // key: yyyy-MM-dd
};

const basePalette = [
  '#00BB2C',
  '#34d399',
  '#fb7185',
  '#fbbf24',
  '#c084fc',
  '#73A6AD',
  '#5949B6',
  '#981974',
  '#982219',
];

const pickColor = (index: number) => basePalette[index % basePalette.length];
const eventTypeColor: Record<NonNullable<CalendarEvent['type']>, string> = {
  noticia: '#38bdf8',
  vencimiento: '#fbbf24',
  dato: '#22c55e',
};

type TooltipData = {
  date: Date;
  ring: Ring['id'];
  events: CalendarEvent[];
  x: number;
  y: number;
};

function CalendarTooltip({ data }: { data: TooltipData }) {
  return (
    <div
      className="pointer-events-none absolute z-10"
      style={{ left: data.x, top: data.y }}
    >
      <div className="rounded-full border border-white/30 bg-slate-900/95 px-3 py-1 text-xs text-slate-100 shadow-2xl shadow-black/50 backdrop-blur">
        {format(data.date, 'EEE d MMM')} - {data.events.length} eventos
      </div>
    </div>
  );
}

/** ==== Helpers para el arco en SVG ==== */

function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  angle: number, // radianes
) {
  return {
    x: cx + radius * Math.cos(angle),
    y: cy + radius * Math.sin(angle),
  };
}

function ringSegmentPath(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startAngle: number,
  endAngle: number,
) {
  const startOuter = polarToCartesian(cx, cy, outerR, startAngle);
  const endOuter = polarToCartesian(cx, cy, outerR, endAngle);
  const startInner = polarToCartesian(cx, cy, innerR, endAngle);
  const endInner = polarToCartesian(cx, cy, innerR, startAngle);

  const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;

  return [
    `M ${startOuter.x} ${startOuter.y}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${endOuter.x} ${endOuter.y}`,
    `L ${startInner.x} ${startInner.y}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${endInner.x} ${endInner.y}`,
    'Z',
  ].join(' ');
}

/** ==== Componente principal ==== */

export const RadialCalendar: React.FC<RadialCalendarProps> = ({
  value,
  onChange,
  eventsByDate = {},
}) => {
  const today = useMemo(() => new Date(), []);
  const normalizeWeekday = (date: Date, direction: 'back' | 'forward' = 'back') => {
    let current = date;
    while (isWeekend(current)) current = addDays(current, direction === 'forward' ? 1 : -1);
    return current;
  };

  const initialSelected = normalizeWeekday(value ?? today);

  const [selectedDate, setSelectedDate] = useState<Date>(initialSelected);
  const [centerMonth, setCenterMonth] = useState<Date>(startOfMonth(initialSelected));
  const [hoveredDate, setHoveredDate] = useState<Date | null>(null);
  const [tooltip, setTooltip] = useState<TooltipData | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);

  const months = useMemo(() => {
    const prev = startOfMonth(subMonths(centerMonth, 1));
    const next = startOfMonth(addMonths(centerMonth, 1));

    const build = (monthDate: Date) => {
      const start = startOfMonth(monthDate);
      const end = endOfMonth(monthDate);
      const days = eachDayOfInterval({ start, end }).filter(day => !isWeekend(day));
      return { monthDate, days };
    };

    return {
      prev: build(prev),
      current: build(centerMonth),
      next: build(next),
    };
  }, [centerMonth]);

  // Config SVG
  const size = 280;
  const cx = size / 2;
  const cy = size / 2;
  const ringGap = 2;
  const ringThickness = 22;

  const currentInner = 70; // primer anillo util
  const rings = [
    {
      id: 'prev',
      label: format(months.prev.monthDate, 'MMM'),
      innerR: currentInner - (ringThickness + ringGap),
      outerR: currentInner - ringGap - 4,
      data: months.prev,
      muted: true,
    },
    {
      id: 'current',
      label: format(months.current.monthDate, 'MMM'),
      innerR: currentInner,
      outerR: currentInner + ringThickness + 6,
      data: months.current,
      muted: false,
    },
    {
      id: 'next',
      label: format(months.next.monthDate, 'MMM'),
      innerR: currentInner + ringThickness + ringGap + 6,
      outerR: currentInner + 2 * ringThickness + ringGap,
      data: months.next,
      muted: true,
    },
  ] as const;

  function handleSelect(date: Date) {
    const normalized = normalizeWeekday(date);
    if (onChange) onChange(normalized);
    setSelectedDate(normalized);
    setCenterMonth(startOfMonth(normalized));
    setTooltip(null);
  }

  useEffect(() => {
    if (!value) return;
    const normalized = normalizeWeekday(value);
    setSelectedDate(normalized);
    setCenterMonth(startOfMonth(normalized));
  }, [value]);

  return (
    <section className="flex h-full flex-col rounded-[32px] border border-white/5 bg-gradient-to-br from-slate-950/80 via-slate-950/70 to-slate-900/60 p-2 text-slate-100 shadow-xl shadow-black/30 backdrop-blur">
      <div className="grid h-full w-full items-stretch gap-4 grid-cols-[auto_1fr]">
        <div className="flex flex-col items-center gap-2 p-2">
          <header className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  const target = startOfMonth(subMonths(centerMonth, 1));
                  setCenterMonth(target);
                  const fallback = normalizeWeekday(target, 'forward');
                  const newSelected = isSameMonth(target, today)
                    ? normalizeWeekday(today)
                    : fallback;
                  setSelectedDate(newSelected);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-slate-900/80 text-slate-100 shadow-lg shadow-black/30 transition hover:-translate-y-px hover:border-sky-500/40 hover:bg-sky-900/60"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => {
                  const target = startOfMonth(addMonths(centerMonth, 1));
                  setCenterMonth(target);
                  const fallback = normalizeWeekday(target, 'forward');
                  const newSelected = isSameMonth(target, today)
                    ? normalizeWeekday(today)
                    : fallback;
                  setSelectedDate(newSelected);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-slate-900/80 text-slate-100 shadow-lg shadow-black/30 transition hover:-translate-y-px hover:border-sky-500/40 hover:bg-sky-900/60"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.28em] text-slate-400">
                Calendario radial
              </p>
              <h2 className="text-base font-semibold text-white">
                {format(centerMonth, 'MMMM yyyy')}
              </h2>
              <p className="text-[11px] text-slate-400">
                {format(selectedDate, "EEEE d 'de' MMMM")}
              </p>
            </div>
          </header>

          <div className="relative flex items-center justify-center">
            <svg ref={svgRef} width={size} height={size}>
              {/* Fondo */}
              <defs>
                <radialGradient id="rc-center-grad" r="65%">
                  <stop offset="0%" stopColor="#0f172a" />
                  <stop offset="100%" stopColor="#020617" />
                </radialGradient>
                <filter id="rc-glow-soft" x="-50%" y="-50%" width="200%" height="200%">
                  <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#38bdf8" floodOpacity="0.10" />
                </filter>
                <filter id="rc-glow-strong" x="-50%" y="-50%" width="200%" height="200%">
                  <feDropShadow dx="0" dy="0" stdDeviation="10" floodColor="#38bdf8" floodOpacity="0.10" />
                </filter>
                <filter id="rc-raise" x="-60%" y="-60%" width="220%" height="220%">
                  <feDropShadow dx="0" dy="1.5" stdDeviation="2" floodColor="#38bdf8" floodOpacity="0.18" />
                  <feDropShadow dx="0" dy="5" stdDeviation="7" floodColor="#000000" floodOpacity="0.35" />
                </filter>
                <filter id="rc-raise-strong" x="-70%" y="-70%" width="240%" height="240%">
                  <feDropShadow dx="0" dy="2.5" stdDeviation="2.4" floodColor="#8be4ff" floodOpacity="0.35" />
                  <feDropShadow dx="0" dy="8" stdDeviation="9" floodColor="#000000" floodOpacity="0.5" />
                </filter>
              </defs>

              {/* Anillos de meses */}
              {rings.map((ring, ringIndex) => {
                const days = ring.data.days;
                const selectedIdx =
                  ring.id === 'current'
                    ? days.findIndex(d => isSameDay(d, selectedDate))
                    : -1;
                const weights =
                  ring.id === 'current'
                    ? days.map((_, idx) => {
                      if (selectedIdx === -1) return 1;
                      if (idx === selectedIdx) return 3;
                      if (Math.abs(idx - selectedIdx) === 1) return 1.8;
                      if (Math.abs(idx - selectedIdx) === 2) return 1.5;
                      return 1;
                    })
                    : days.map(() => 1);

                const totalWeight = weights.reduce((acc, val) => acc + val, 0);
                const baseStep = (2 * Math.PI) / totalWeight;
                let cursor = -Math.PI / 2;

                return (
                  <g key={ring.id}>
                    {days.map((day, idx) => {
                      const arc = baseStep * weights[idx];
                      const startAngle = cursor;
                      const endAngle = cursor + arc;
                      cursor = endAngle;
                      const path = ringSegmentPath(
                        cx,
                        cy,
                        ring.innerR,
                        ring.outerR,
                        startAngle,
                        endAngle,
                      );

                      const isSelected = isSameDay(day, selectedDate);
                      const isHovered =
                        hoveredDate && isSameDay(day, hoveredDate);
                      const raised = isSelected || isHovered;
                      const key = format(day, 'yyyy-MM-dd');
                      const events = eventsByDate[key] ?? [];
                      const eventsCount = events.length;
                      const eventTypes = Array.from(
                        new Set(
                          events
                            .map(e => e.type)
                            .filter((t): t is NonNullable<CalendarEvent['type']> => Boolean(t)),
                        ),
                      );

                      let fill = pickColor(idx + ringIndex * 3);
                      let opacity = ring.muted ? 0.35 : 0.9;
                      const dimmed = hoveredDate && !isHovered && !isSelected;

                      if (eventsCount > 0) {
                        fill = '#22c55e'; // emerald para dias con evento
                        opacity = ring.muted ? 0.7 : 1;
                      }
                      if (isSelected) {
                        fill = '#fbbf24';
                        opacity = 1;
                      }
                      if (isHovered) {
                        fill = '#9ae6ff';
                        opacity = 1;
                      }
                      if (dimmed) {
                        fill = '#1f2937';
                        opacity = 0.55;
                      }

                      const pathFilter = raised
                        ? 'url(#rc-raise-strong)'
                        : !ring.muted
                          ? 'url(#rc-raise)'
                          : undefined;

                      return (
                        <g key={key}>
                          <path
                            d={path}
                            fill={fill}
                            fillOpacity={opacity}
                            stroke={raised ? '#ffffff' : dimmed ? '#475569' : '#e2e8f0'}
                            strokeOpacity={raised ? 1 : dimmed ? 0.8 : ring.muted ? 0.25 : 0.6}
                            strokeWidth={raised ? 2 : 1.4}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="cursor-pointer transition-transform duration-150"
                            filter={pathFilter}
                            style={
                              raised
                                ? { transform: 'scale(1.02)', transformOrigin: 'center', transformBox: 'fill-box' }
                                : undefined
                            }
                            onMouseEnter={event => {
                              setHoveredDate(day);
                              if (svgRef.current) {
                                const rect = svgRef.current.getBoundingClientRect();
                                setTooltip({
                                  date: day,
                                  ring: ring.id,
                                  events,
                                  x: event.clientX - rect.left + 10,
                                  y: event.clientY - rect.top - 10,
                                });
                              }
                            }}
                            onMouseMove={event => {
                              if (svgRef.current) {
                                const rect = svgRef.current.getBoundingClientRect();
                                setTooltip(prev =>
                                  prev
                                    ? { ...prev, x: event.clientX - rect.left + 10, y: event.clientY - rect.top - 10 }
                                    : prev,
                                );
                              }
                            }}
                            onMouseLeave={() => {
                              setHoveredDate(null);
                              setTooltip(null);
                            }}
                            onClick={() => handleSelect(day)}
                          />
                          {eventsCount > 0 && ring.id === 'current' &&
                            (eventTypes.length > 0 ? eventTypes : [null]).map((type, idx) => {
                              const midRadius = ring.innerR + (ring.outerR - ring.innerR) * 0.3 + idx * 6;
                              const angle = (startAngle + endAngle) / 2;
                              const color = type ? eventTypeColor[type] : '#22c55e';
                              return (
                                <circle
                                  key={`${key}-dot-${idx}`}
                                  cx={cx + midRadius * Math.cos(angle)}
                                  cy={cy + midRadius * Math.sin(angle)}
                                  r={2.4}
                                  fill={color}
                                  stroke="#0f172a"
                                  strokeWidth={0.9}
                                  opacity={dimmed ? 0.8 : 1}
                                />
                              );
                            })}
                        </g>
                      );
                    })}
                  </g>
                );
              })}

              {/* Circulo central (dia actual) */}
              <circle
                cx={cx}
                cy={cy}
                r={currentInner - ringThickness - ringGap}
                fill="url(#rc-center-grad)"
                stroke="#0ea5e9"
                strokeWidth={2}
              />
              <text
                x={cx}
                y={cy - 6}
                textAnchor="middle"
                className="fill-slate-50 text-[20px] font-semibold drop-shadow-[0_1px_6px_rgba(56,189,248,0.35)]"
              >
                {format(selectedDate, 'd')}
              </text>
              <text
                x={cx}
                y={cy + 14}
                textAnchor="middle"
                className="fill-slate-300 text-[11px] uppercase tracking-[0.24em]"
              >
                {format(selectedDate, 'MMM').toUpperCase()}
              </text>
            </svg>
            {tooltip && <CalendarTooltip data={tooltip} />}
          </div>

        </div>

        <div className="h-full w-full">
          <EconomicNewsWidget date={selectedDate} eventsByDate={eventsByDate} />
        </div>
      </div>

    </section>
  );
};
