import { useMemo, useState } from 'react';
import { Lightbulb, TrendingUp, ShieldCheck, BookOpen } from 'lucide-react';
import { useAccountDirectory } from '@/features/accounts/hooks/useAccountDirectory';
import { useAccountBalances } from '@/features/accounts/hooks/useAccountBalances';
import { formatCurrency, formatPercent } from '@/features/portfolio/utils/formatting';
import {
  strategyCatalog,
  strategyDetails,
  strategySummaryIndex,
  defaultStrategyId,
  type StrategySummary,
} from '@/features/strategies/data/strategies';
import { strategyPreviews } from '@/features/strategies/data/previews';
import StrategyPreviewModal from '@/features/strategies/components/StrategyPreviewModal';

const biasStyles: Record<string, string> = {
  bullish: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  bearish: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  neutral: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
};

const outcomeStyles: Record<string, string> = {
  limited: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  unlimited: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
};

function StrategyChip({
  summary,
  isSelected,
  onSelect,
}: {
  summary: StrategySummary;
  isSelected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`rounded-xl px-3 py-1 text-sm font-semibold transition-colors ${
        isSelected ? 'bg-primary/20 text-primary' : 'text-muted-foreground hover:bg-muted/40'
      }`}
    >
      {summary.name}
    </button>
  );
}

export default function StrategiesPage() {
  const [activeStrategyId, setActiveStrategyId] = useState(defaultStrategyId);
  const [previewStrategyId, setPreviewStrategyId] = useState<string | null>(null);
  const { accounts, loading: accountsLoading, error: accountsError } = useAccountDirectory();
  const { balances, loading: balancesLoading, error: balancesError } = useAccountBalances();

  const { totalStarting, totalCurrent } = useMemo(() => {
    if (!accounts.length) {
      return { totalStarting: 0, totalCurrent: 0 };
    }
    return {
      totalStarting: accounts.reduce((sum, account) => sum + (account.startingBalance ?? 0), 0),
      totalCurrent: accounts.reduce((sum, account) => sum + (account.currentBalance ?? 0), 0),
    };
  }, [accounts]);

  const totalBuyingPower = useMemo(() => {
    if (!balances.length) {
      return 0;
    }
    return balances.reduce((sum, balance) => sum + (balance.buyingPower ?? 0), 0);
  }, [balances]);

  const detail = strategyDetails[activeStrategyId] ?? strategyDetails[defaultStrategyId];
  const delta = totalCurrent - totalStarting;
  const deltaPct = totalStarting > 0 ? delta / totalStarting : null;
  const previewSummary = previewStrategyId
    ? strategySummaryIndex[previewStrategyId]
    : undefined;
  const previewData = previewStrategyId ? strategyPreviews[previewStrategyId] : undefined;

  return (
    <div className="space-y-6 p-6 h-[90vh] overflow-y-auto">
      <header className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.4em] text-muted-foreground">Strategies</p>
          <h1 className="text-3xl font-semibold text-foreground">Guía táctica de opciones</h1>
          <p className="text-sm text-muted-foreground">
            Explora estructuras de opciones según tu nivel y compara tu poder de fuego (starting vs current balance).
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="rounded-2xl border border-border/60 bg-card/80 px-4 py-3">
            <p className="text-[0.65rem] uppercase tracking-[0.3em] text-muted-foreground">Balance inicial</p>
            <p className="text-xl font-semibold">{accountsLoading ? '...' : formatCurrency(totalStarting)}</p>
          </div>
          <div className="rounded-2xl border border-border/60 bg-card/80 px-4 py-3">
            <p className="text-[0.65rem] uppercase tracking-[0.3em] text-muted-foreground">Balance actual</p>
            <p className="text-xl font-semibold">{accountsLoading ? '...' : formatCurrency(totalCurrent)}</p>
          </div>
          <div className="rounded-2xl border border-border/60 bg-card/80 px-4 py-3">
            <p className="text-[0.65rem] uppercase tracking-[0.3em] text-muted-foreground">Variación</p>
            <p className={`text-xl font-semibold ${delta >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {accountsLoading ? '...' : `${formatCurrency(delta)} ${formatPercent(deltaPct)}`}
            </p>
          </div>
          <div className="rounded-2xl border border-border/60 bg-card/80 px-4 py-3">
            <p className="text-[0.65rem] uppercase tracking-[0.3em] text-muted-foreground">Buying power</p>
            <p className="text-xl font-semibold">
              {balancesLoading ? '...' : formatCurrency(totalBuyingPower)}
            </p>
          </div>
        </div>
      </header>

      {accountsError ? <p className="text-sm text-rose-400">{accountsError}</p> : null}
      {balancesError ? <p className="text-sm text-rose-400">{balancesError}</p> : null}

      <section className="rounded-3xl border border-border/60 bg-card/70 p-4 shadow-inner">
        <div className="mb-4 flex items-center gap-2">
          <Lightbulb className="h-4 w-4 text-amber-400" />
          <div>
            <h2 className="text-lg font-semibold text-foreground">Catálogo por nivel</h2>
            <p className="text-xs text-muted-foreground">Selecciona una estrategia para ver la explicación paso a paso.</p>
          </div>
        </div>
        <div className="grid gap-4 lg:grid-cols-4">
          {strategyCatalog.map(level => (
            <div key={level.id} className="rounded-2xl border border-border/40 bg-background/30 p-4">
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.3em] text-muted-foreground">
                {level.label}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{level.description}</p>
              <div className="mt-3 space-y-3">
                {level.groups.map(group => (
                  <div key={group.label}>
                    <p className="text-[0.65rem] uppercase tracking-wide text-muted-foreground/80">{group.label}</p>
                    <div className="mt-1 flex flex-wrap gap-2">
                      {group.strategies.map(item => (
                        <StrategyChip
                          key={item.id}
                          summary={item}
                          isSelected={activeStrategyId === item.id}
                          onSelect={() => setActiveStrategyId(item.id)}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <div className="rounded-3xl border border-border/60 bg-card/80 p-6 shadow-2xl">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-2xl font-semibold text-foreground">{detail.name}</h3>
            <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${biasStyles[detail.bias]}`}>
              {detail.bias.toUpperCase()}
            </span>
            <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${outcomeStyles[detail.profit]}`}>
              {detail.profit === 'limited' ? 'Limited Profit' : 'Unlimited Profit'}
            </span>
            <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${outcomeStyles[detail.loss]}`}>
              {detail.loss === 'limited' ? 'Limited Loss' : 'Unlimited Loss'}
            </span>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">{detail.tagline}</p>
          <p className="mt-3 text-base text-foreground/90">{detail.explanation}</p>

          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            <div className="rounded-2xl border border-border/50 bg-background/30 p-4">
              <ShieldCheck className="h-5 w-5 text-primary" />
              <p className="mt-2 text-xs uppercase tracking-wide text-muted-foreground">Máx. Ganancia</p>
              <p className="text-sm text-foreground">{detail.maxProfitText}</p>
            </div>
            <div className="rounded-2xl border border-border/50 bg-background/30 p-4">
              <ShieldCheck className="h-5 w-5 text-rose-400" />
              <p className="mt-2 text-xs uppercase tracking-wide text-muted-foreground">Máx. Pérdida</p>
              <p className="text-sm text-foreground">{detail.maxLossText}</p>
            </div>
            <div className="rounded-2xl border border-border/50 bg-background/30 p-4">
              <TrendingUp className="h-5 w-5 text-emerald-400" />
              <p className="mt-2 text-xs uppercase tracking-wide text-muted-foreground">Breakeven</p>
              <p className="text-sm text-foreground">{detail.breakevenNotes}</p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">Condiciones ideales</p>
              <ul className="mt-3 list-disc space-y-2 pl-4 text-sm text-foreground/90">
                {detail.idealConditions.map(item => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">Construcción</p>
              <ol className="mt-3 space-y-2 text-sm text-foreground/90">
                {detail.construction.map((leg, index) => (
                  <li key={`${leg.instrument}-${leg.strikeLabel}-${index}`} className="rounded-xl border border-border/40 bg-background/30 px-3 py-2">
                    <span className="font-semibold capitalize">{leg.action}</span> {leg.instrument} @ {leg.strikeLabel}
                    {leg.note ? <span className="text-muted-foreground"> — {leg.note}</span> : null}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        <aside className="rounded-3xl border border-border/60 bg-card/80 p-6 shadow-inner">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            <h4 className="text-lg font-semibold text-foreground">Playbook rápido</h4>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Usa el diferencial entre balance actual vs inicial para dimensionar la posición. Conserva máximo 5% del capital en riesgo por estructura avanzada.
          </p>
          <div className="mt-4 space-y-3 text-sm">
            <p>
              <span className="text-muted-foreground">Capital disponible:</span>{' '}
              <span className="font-semibold">{formatCurrency(Math.max(totalCurrent, 0))}</span>
            </p>
            <p>
              <span className="text-muted-foreground">Riesgo sugerido (5%):</span>{' '}
              <span className="font-semibold">{formatCurrency(totalCurrent * 0.05)}</span>
            </p>
            <p>
              <span className="text-muted-foreground">Gap desde el inicio:</span>{' '}
              <span className={`font-semibold ${delta >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {formatCurrency(delta)}
              </span>
            </p>
          </div>
          <div className="mt-6 rounded-2xl border border-border/40 bg-gradient-to-br from-primary/15 via-transparent to-emerald-500/10 p-4 text-sm text-muted-foreground">
            <p className="font-semibold text-foreground">Tip</p>
            <p>
              Ajustá el número de contratos para que el máximo riesgo (spread width o exposición neta) sea inferior al
              5% del balance actual. Usa cuentas paper antes de pasar a real para las estrategias Expert.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPreviewStrategyId(activeStrategyId)}
            className="mt-6 w-full rounded-2xl border border-primary/50 bg-gradient-to-r from-primary to-emerald-500 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:from-primary/80 hover:to-emerald-400"
          >
            Ver gráfico de {detail.name}
          </button>
        </aside>
      </section>
      {previewSummary && previewData ? (
        <StrategyPreviewModal
          strategy={previewSummary}
          preview={previewData}
          detailTagline={strategyDetails[previewSummary.id]?.tagline}
          onClose={() => setPreviewStrategyId(null)}
        />
      ) : null}
    </div>
  );
}
