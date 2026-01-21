import type { PortfolioValuation } from '@/features/portfolio/services/portfolio.api';

export default function ExposureBar({ valuation }: { valuation: PortfolioValuation[] }) {
  const total = valuation.reduce((sum, item) => sum + Math.max(item.adjustedCostBasis, 0), 0);
  const palette = ['bg-sky-500/60', 'bg-indigo-500/60', 'bg-emerald-500/60', 'bg-amber-500/60', 'bg-rose-500/60'];
  return (
    <div className="flex h-12 overflow-hidden rounded-3xl border border-border/70 bg-muted/20">
      {valuation.map((item, index) => {
        const weight = total > 0 ? (Math.max(item.adjustedCostBasis, 0) / total) * 100 : 0;
        return (
          <div
            key={item.instrumentId}
            style={{ width: `${weight}%` }}
            className={`relative flex items-center justify-center text-xs font-semibold tracking-wide text-background ${palette[index % palette.length]}`}
          >
            {weight > 8 ? item.symbol : null}
            <span className="absolute inset-0 bg-background/5 backdrop-blur-[1px]" />
          </div>
        );
      })}
    </div>
  );
}