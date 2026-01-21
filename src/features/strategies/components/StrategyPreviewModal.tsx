import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { type StrategySummary } from '@/features/strategies/data/strategies';
import {
  type ExpirationOption,
  type StrikeAxis,
  type StrikeTag,
  type StrategyPreview,
  type StrategySymbol,
} from '@/features/strategies/data/previews';
import { X } from 'lucide-react';

type StrategyPreviewModalProps = {
  strategy: StrategySummary;
  preview: StrategyPreview;
  detailTagline?: string;
  onClose: () => void;
};

type SymbolSelectorProps = {
  options: StrategySymbol[];
  selected: string;
  onSelect: (symbol: string) => void;
};

function SymbolSelector({ options, selected, onSelect }: SymbolSelectorProps) {
  if (!options.length) {
    return null;
  }
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(option => (
        <button
          key={option.symbol}
          type="button"
          onClick={() => {
            if (!option.available) {
              return;
            }
            onSelect(option.symbol);
          }}
          disabled={!option.available}
          className={`rounded-full border px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.3em] transition ${
            selected === option.symbol
              ? 'border-white/80 bg-white text-slate-950'
              : 'border-white/20 text-white/50 hover:border-white/40'
          } disabled:cursor-not-allowed disabled:opacity-60`}
        >
          {option.symbol}
        </button>
      ))}
    </div>
  );
}

type ExpirationSelectorProps = {
  options: ExpirationOption[];
  selectedId: string;
  onSelect: (id: string) => void;
};

function ExpirationSelector({ options, selectedId, onSelect }: ExpirationSelectorProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {options.map(option => {
        const isActive = selectedId === option.id;
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onSelect(option.id)}
            className={`flex min-w-[60px] items-center justify-center rounded-full border px-3 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.25em] transition ${
              isActive
                ? 'border-white bg-white text-slate-950 shadow-md'
                : 'border-white/30 text-white/60 hover:border-white/60'
            }`}
          >
            <span>{option.monthLabel}</span>
            {option.yearLabel ? (
              <span className="text-[0.45rem] font-normal text-white/40">{option.yearLabel}</span>
            ) : null}
            <span className="text-[0.45rem] font-normal">{option.expiresIn}</span>
          </button>
        );
      })}
    </div>
  );
}

type DaySelectorProps = {
  days: string[];
  selectedDay: string;
  onSelect: (day: string) => void;
};

function DaySelector({ days, selectedDay, onSelect }: DaySelectorProps) {
  if (!days.length) {
    return null;
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      {days.map(day => {
        const isActive = selectedDay === day;
        return (
          <button
            key={day}
            type="button"
            onClick={() => onSelect(day)}
            className={`flex min-w-[54px] items-center justify-center rounded-full border px-3 py-1 text-sm font-semibold tracking-[0.3em] transition ${
              isActive
                ? 'border-primary bg-primary text-white shadow-inner'
                : 'border-white/20 text-white/60 hover:border-white/60'
            }`}
          >
            {day}
          </button>
        );
      })}
    </div>
  );
}

type StrikeSelectorProps = {
  tags: StrikeTag[];
  axis: StrikeAxis;
  referencePrice: number;
  onTagsChange: (next: StrikeTag[]) => void;
};

type DragState =
  | null
  | {
      type: 'axis';
      pointerId: number;
      startX: number;
      startShift: number;
    }
  | {
      type: 'tag';
      pointerId: number;
      startX: number;
      tagId: string;
      startStrike: number;
    };

function StrikeSelector({ tags, axis, referencePrice, onTagsChange }: StrikeSelectorProps) {
  const axisRef = useRef<HTMLDivElement | null>(null);
  const [axisWidth, setAxisWidth] = useState(720);
  const [axisShift, setAxisShift] = useState(0);
  const [dragState, setDragState] = useState<DragState>(null);
  const [selectedTagId, setSelectedTagId] = useState<string | null>(null);

  useEffect(() => {
    setAxisShift(clampShift(0));
    setSelectedTagId(null);
  }, [axis.min, axis.max, referencePrice]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof ResizeObserver === 'undefined') {
      return;
    }
    const element = axisRef.current;
    if (!element) {
      return;
    }
    const observer = new ResizeObserver(entries => {
      const width = entries[0]?.contentRect.width;
      if (width) {
        setAxisWidth(width);
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const baseRange = Math.max(axis.max - axis.min, 1);
  const desiredWindow = 35;
  const windowSize = Math.min(Math.max(desiredWindow, 15), baseRange);
  const halfWindow = windowSize / 2;
  const minShift = axis.min + halfWindow - referencePrice;
  const maxShift = axis.max - halfWindow - referencePrice;
  const clampShift = (value: number) => Math.max(minShift, Math.min(maxShift, value));
  const clampStrike = (value: number) =>
    Math.max(axis.min - baseRange * 0.1, Math.min(axis.max + baseRange * 0.1, value));

  const visibleMin = referencePrice + axisShift - halfWindow;
  const visibleMax = referencePrice + axisShift + halfWindow;
  const visibleRange = Math.max(visibleMax - visibleMin, 1);

  const valueToPercent = (value: number) => ((value - visibleMin) / visibleRange) * 100;

  const majorTickValues: number[] = [];
  const minorTickValues: number[] = [];
  const pxPerUnit = axisWidth / visibleRange;
  const decimalStep =
    pxPerUnit >= 70 ? 0.1 : pxPerUnit >= 40 ? 0.2 : pxPerUnit >= 25 ? 0.5 : 1;
  const integerStep = pxPerUnit >= 60 ? 1 : pxPerUnit >= 30 ? 2 : pxPerUnit >= 15 ? 5 : 10;

  const majorStart = Math.floor(visibleMin / integerStep) * integerStep;
  const majorEnd = Math.ceil(visibleMax / integerStep) * integerStep;
  for (let unit = majorStart; unit <= majorEnd; unit += integerStep) {
    if (unit >= visibleMin && unit <= visibleMax) {
      majorTickValues.push(unit);
    }
  }
  const decimalStart = Math.floor(visibleMin / decimalStep) * decimalStep;
  const decimalEnd = Math.ceil(visibleMax / decimalStep) * decimalStep;
  for (let value = decimalStart; value <= decimalEnd; value = Number((value + decimalStep).toFixed(4))) {
    if (Math.abs(value % integerStep) < 1e-6) {
      continue;
    }
    if (value > visibleMin && value < visibleMax) {
      minorTickValues.push(Number(value.toFixed(2)));
    }
  }
  const pxToStrike = axisWidth > 0 ? visibleRange / axisWidth : 0;

  const handleAxisPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).dataset.tagId) {
      return;
    }
    if (!axisRef.current) {
      return;
    }
    axisRef.current.setPointerCapture(event.pointerId);
    setDragState({
      type: 'axis',
      pointerId: event.pointerId,
      startX: event.clientX,
      startShift: axisShift,
    });
  };

  const handleTagPointerDown = (event: React.PointerEvent<HTMLButtonElement>, tagId: string) => {
    event.stopPropagation();
    const tag = tags.find(item => item.id === tagId);
    if (!tag || !axisRef.current) {
      return;
    }
    axisRef.current.setPointerCapture(event.pointerId);
    setDragState({
      type: 'tag',
      pointerId: event.pointerId,
      startX: event.clientX,
      tagId,
      startStrike: tag.strike,
    });
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState) {
      return;
    }
    const deltaStrike = (event.clientX - dragState.startX) * pxToStrike;
    if (dragState.type === 'axis') {
      setAxisShift(clampShift(dragState.startShift - deltaStrike));
      return;
    }
    if (dragState.type === 'tag') {
      const nextStrike = clampStrike(dragState.startStrike + deltaStrike);
      onTagsChange(
        tags.map(tag => (tag.id === dragState.tagId ? { ...tag, strike: Number(nextStrike.toFixed(2)) } : tag))
      );
    }
  };

  const releasePointer = (pointerId: number) => {
    if (axisRef.current && axisRef.current.hasPointerCapture(pointerId)) {
      axisRef.current.releasePointerCapture(pointerId);
    }
    setDragState(null);
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState) {
      return;
    }
    releasePointer(event.pointerId);
  };

  const containerHeightPx = 160;
  const middleY = containerHeightPx / 2;
  const topLineY = middleY - 20;
  const bottomLineY = middleY + 20;
  const topTagY = topLineY - 28;
  const bottomTagY = bottomLineY + 14;

  const renderTickLine = (position: 'top' | 'bottom') => {
    const isTop = position === 'top';
    const lineY = isTop ? topLineY : bottomLineY;
    const containerStyle: CSSProperties = {
      left: 0,
      right: 0,
      height: 24,
      top: `${lineY - 12}px`,
    };
    const lineClass =
      'absolute left-0 right-0 ' + (isTop ? 'bottom-0' : 'top-0') + ' h-px bg-white/25';
    return (
      <div key={position} className="pointer-events-none absolute" style={containerStyle}>
        <div className={lineClass} />
        {minorTickValues.map(value => {
          const percent = valueToPercent(value);
          const tickStyle: CSSProperties = {
            left: `${percent}%`,
            width: 1,
            height: 8,
            backgroundColor: 'rgba(255,255,255,0.35)',
            [isTop ? 'bottom' : 'top']: 0,
          };
          return <span key={`${position}-minor-${value}`} className="absolute" style={tickStyle} />;
        })}
        {majorTickValues.map(value => {
          const percent = valueToPercent(value);
          const tickStyle: CSSProperties = {
            left: `${percent}%`,
            width: 1,
            height: 14,
            backgroundColor: 'rgba(255,255,255,0.8)',
            [isTop ? 'bottom' : 'top']: 0,
          };
          return <span key={`${position}-major-${value}`} className="absolute" style={tickStyle} />;
        })}
      </div>
    );
  };

  return (
    <div
      ref={axisRef}
      className="relative mt-2 w-full min-w-[960px] rounded-3xl border border-white/10 bg-slate-950/70 px-6 py-5"
      onPointerDown={handleAxisPointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={() => {
        if (dragState) {
          releasePointer(dragState.pointerId);
        }
      }}
      style={{ height: `${containerHeightPx}px` }}
    >
      <div className="relative h-full">
        {renderTickLine('top')}
        {renderTickLine('bottom')}
        <div
          className="pointer-events-none absolute flex flex-col items-center text-[0.6rem] uppercase tracking-[0.35em] text-white/70"
          style={{
            left: '50%',
            top: `${topLineY - 24}px`,
            transform: 'translate(-50%, 0)',
          }}
        >
          <span className="rounded-full border border-white/20 bg-white/10 px-2 py-0.5">SPY</span>
          <div
            className="mt-1 w-px bg-white/30"
            style={{ height: `${bottomLineY - topLineY + 24}px` }}
          />
        </div>
        {tags.map(tag => {
          const position = valueToPercent(tag.strike);
          const clampedPosition = Math.min(100, Math.max(0, position));
          const isPut = tag.type === 'put';
          const tagColor =
            tag.type === 'put'
              ? 'bg-rose-500 text-white'
              : 'bg-emerald-400 text-slate-950';
          const isSelected = selectedTagId === tag.id;
          const positionStyle: CSSProperties = {
            left: `${clampedPosition}%`,
            transform: 'translate(-50%, 0)',
            top: isPut ? `${topTagY}px` : undefined,
            bottom: isPut ? undefined : `${containerHeightPx - bottomTagY}px`,
          };
          return (
            <div
              key={tag.id}
              className="absolute flex flex-col items-center gap-1"
              style={positionStyle}
            >
              <button
                type="button"
                data-tag-id={tag.id}
                onPointerDown={event => handleTagPointerDown(event, tag.id)}
                onClick={() => setSelectedTagId(tag.id)}
                className={`rounded-full px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.3em] shadow-[0_10px_20px_rgba(0,0,0,0.35)] ${tagColor} ${
                  isSelected ? 'ring-2 ring-white/70' : ''
                }`}
              >
                {tag.label}
              </button>
              {tag.multiplierLabel ? (
                <span className="text-[0.5rem] font-semibold uppercase tracking-[0.3em] text-white/60">
                  {tag.multiplierLabel}
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
      <div
        className="pointer-events-none absolute left-0 right-0 text-[0.75rem] font-semibold uppercase tracking-[0.35em] text-white"
        style={{ top: `${middleY}px`, transform: 'translateY(-50%)' }}
      >
        {majorTickValues.map(value => {
          const label = Math.round(value).toString();
          const percent = valueToPercent(value);
          return (
            <span
              key={`label-${value}`}
              className="absolute"
              style={{ left: `${percent}%`, transform: 'translate(-50%, -50%)' }}
            >
              {label}
            </span>
          );
        })}
      </div>
    </div>
  );
}

const CHART_WIDTH = 640;
const CHART_HEIGHT = 240;

export default function StrategyPreviewModal({
  strategy,
  preview,
  detailTagline,
  onClose,
}: StrategyPreviewModalProps) {
  const expirationOptions = preview.expirations;
  const [selectedExpirationId, setSelectedExpirationId] = useState(
    expirationOptions[0]?.id ?? ''
  );
  const [interactiveTags, setInteractiveTags] = useState(preview.strikeTags);
  const activeExpiration =
    expirationOptions.find(option => option.id === selectedExpirationId) ?? expirationOptions[0];

  const fallbackSymbol: StrategySymbol = {
    symbol: 'SPY',
    price: '$0.00',
    changePercent: '--',
    changeAmount: '--',
    available: true,
  };
  const symbolOptions = preview.symbols.length ? preview.symbols : [fallbackSymbol];
  const defaultSymbol = symbolOptions.find(symbol => symbol.available) ?? symbolOptions[0] ?? fallbackSymbol;

  const [selectedSymbol, setSelectedSymbol] = useState(defaultSymbol.symbol);
  useEffect(() => {
    setSelectedSymbol(defaultSymbol.symbol);
  }, [defaultSymbol.symbol]);

  useEffect(() => {
    setInteractiveTags(preview.strikeTags);
  }, [preview]);

  const handleTagChange = (nextTags: StrikeTag[]) => {
    setInteractiveTags(nextTags);
  };

  const currentSymbol =
    symbolOptions.find(option => option.symbol === selectedSymbol) ?? defaultSymbol;
  const changeIsNegative =
    currentSymbol.changePercent.startsWith('-') && currentSymbol.changePercent !== '--';

  const [selectedDay, setSelectedDay] = useState(activeExpiration?.days[0] ?? '');
  useEffect(() => {
    if (!activeExpiration) {
      setSelectedDay('');
      return;
    }
    setSelectedDay(activeExpiration.days[0] ?? '');
  }, [activeExpiration?.id]);

  const dayBaseline = Number(activeExpiration?.days[0] ?? '11') || 11;
  const dayNumber = Number(selectedDay) || dayBaseline;
  const dayOffset = (dayNumber - dayBaseline) * 0.65;

  const dynamicGraph = preview.graph.map(point => ({
    ...point,
    payout: point.payout + dayOffset,
  }));

  const minStrike = Math.min(...dynamicGraph.map(point => point.strike));
  const maxStrike = Math.max(...dynamicGraph.map(point => point.strike));
  const minPayout = Math.min(...dynamicGraph.map(point => point.payout));
  const maxPayout = Math.max(...dynamicGraph.map(point => point.payout));

  const normalizedPoints = dynamicGraph.map(point => {
    const x = CHART_WIDTH * ((point.strike - minStrike) / Math.max(maxStrike - minStrike, 1));
    const y =
      CHART_HEIGHT -
      (CHART_HEIGHT * ((point.payout - minPayout) / Math.max(maxPayout - minPayout, 1)));
    return { ...point, x, y };
  });

  const linePath = normalizedPoints
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
    .join(' ');
  const areaPath = `${linePath} L ${CHART_WIDTH} ${CHART_HEIGHT} L 0 ${CHART_HEIGHT} Z`;

  const selectedDayLabel = activeExpiration
    ? activeExpiration.dateTemplate.replace(
        '{day}',
        (selectedDay || activeExpiration.days[0]) ?? ''
      )
    : preview.dateLabel;
  const expirationBadgeLabel = activeExpiration?.expiresIn ?? preview.expirationLabel;
  const rangeLabel = activeExpiration?.rangeLabel ?? preview.rangeLabel;
  const ivLabel = activeExpiration?.impliedVolatility ?? preview.impliedVolatility;
  const sliderValue = Math.min(100, Math.max(20, (Number(rangeLabel.replace(/[^\d.-]/g, '')) || 1) * 15));

  const breakEvenStrike = preview.breakEvenStrike + dayOffset * 0.9;
  const breakEvenX =
    CHART_WIDTH * ((breakEvenStrike - minStrike) / Math.max(maxStrike - minStrike, 1));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-8">
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" aria-hidden />
      <div className="relative z-10 w-full max-w-6xl rounded-3xl border border-white/5 bg-slate-950/90 p-6 shadow-2xl max-h-[90vh] overflow-hidden">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">Strategy preview</p>
            <h2 className="text-3xl font-semibold text-white">{strategy.name}</h2>
            <p className="text-sm text-white/70">{detailTagline ?? preview.tagline}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/10 bg-white/5 p-2 transition hover:border-white/40"
          >
            <X className="h-4 w-4 text-white/70" />
          </button>
        </div>

        <div className="mt-6 rounded-3xl border border-white/5 bg-gradient-to-b from-slate-900/80 to-slate-900/50 p-5 shadow-inner">
          <div className="space-y-6">
            <section className="space-y-5 rounded-2xl border border-white/10 bg-slate-950/70 p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-baseline gap-3">
                    <span className="text-xs uppercase tracking-[0.4em] text-white/50">{preview.underlying}</span>
                    <p className="text-3xl font-semibold text-white">{currentSymbol.price}</p>
                    <span
                      className={`text-sm font-semibold ${changeIsNegative ? 'text-rose-300' : 'text-emerald-300'}`}
                    >
                      {currentSymbol.changePercent}
                    </span>
                    <span className="text-xs text-white/60">{currentSymbol.changeAmount}</span>
                  </div>
                  <SymbolSelector options={symbolOptions} selected={selectedSymbol} onSelect={setSelectedSymbol} />
                </div>
                <div className="space-y-1 text-right text-[0.6rem] uppercase tracking-[0.4em] text-white/60">
                  <span className="rounded-full border border-white/20 bg-white/5 px-3 py-1">{expirationBadgeLabel}</span>
                  <span>Delayed</span>
                </div>
              </div>
              <div className="space-y-5">
                <div className="space-y-2">
                  <div className="flex items-center gap-3 text-[0.65rem] uppercase tracking-[0.4em] text-white/60">
                    <span>Expirations</span>
                    <span className="text-white">{expirationBadgeLabel}</span>
                  </div>
                  <ExpirationSelector
                    options={expirationOptions}
                    selectedId={selectedExpirationId}
                    onSelect={setSelectedExpirationId}
                  />
                </div>
                <div className="space-y-3">
                  <p className="text-[0.65rem] uppercase tracking-[0.4em] text-white/60">Strikes</p>
                  <DaySelector days={activeExpiration?.days ?? []} selectedDay={selectedDay} onSelect={setSelectedDay} />
                  <StrikeSelector
                    tags={interactiveTags}
                    axis={preview.strikeAxis}
                    referencePrice={preview.underlyingPrice}
                    onTagsChange={handleTagChange}
                  />
                  <p className="text-[0.65rem] text-white/50">DATE: {selectedDayLabel}</p>
                </div>
              </div>
            </section>
            <section className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
              <div className="h-56 w-full rounded-2xl border border-white/10 bg-slate-950/60 p-4">
                <svg width="100%" height="100%" viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}>
                  <defs>
                    <linearGradient id="strategyFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#22c55e" stopOpacity="0.8" />
                      <stop offset="100%" stopColor="#22c55e" stopOpacity="0.1" />
                    </linearGradient>
                  </defs>
                  <path d={areaPath} fill="url(#strategyFill)" stroke="none" />
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <line
                    x1={breakEvenX}
                    x2={breakEvenX}
                    y1={0}
                    y2={CHART_HEIGHT}
                    stroke="#38bdf8"
                    strokeDasharray="6 6"
                    strokeWidth="2"
                  />
                </svg>
              </div>
            </section>
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-semibold uppercase tracking-[0.3em] text-white/60">
                <div className="flex items-center gap-2">
                  <span className="text-white/70">Range</span>
                  <span className="text-white">{rangeLabel}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-white/70">IV</span>
                  <span className="text-white">{ivLabel}</span>
                </div>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full bg-gradient-to-r from-primary to-emerald-400"
                  style={{ width: `${sliderValue}%` }}
                />
              </div>
            </section>
            <section className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {preview.metrics.map(metric => (
                  <div
                    key={metric.label}
                    className="rounded-2xl border border-white/5 bg-slate-900/70 p-3 text-sm"
                  >
                    <p className="text-xs uppercase tracking-[0.3em] text-white/50">{metric.label}</p>
                    <p
                      className={`mt-1 text-lg font-semibold ${
                        metric.accent === 'positive'
                          ? 'text-emerald-300'
                          : metric.accent === 'negative'
                          ? 'text-rose-300'
                          : 'text-white'
                      }`}
                    >
                      {metric.value}
                    </p>
                  </div>
                ))}
              </div>
            </section>
            <section className="flex flex-wrap gap-3 text-[0.65rem] font-semibold uppercase tracking-[0.4em] text-white/60">
              {['Table', 'Graph', 'Profit / Loss $', 'Contract Value', '% of Max Risk', 'More'].map(
                label => (
                  <span
                    key={label}
                    className="rounded-full border border-white/10 px-4 py-2 text-white/60 transition hover:border-white/40 hover:text-white"
                  >
                    {label}
                  </span>
                )
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
