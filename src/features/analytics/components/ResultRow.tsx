import type { SymbolHit } from '@/features/analytics/services/symbolSearch.service';

const nf0 = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
const nf4 = new Intl.NumberFormat(undefined, { maximumFractionDigits: 4 });

function formatPrice(value: number | null | undefined) {
  if (value === null || value === undefined) return '--';
  const absolute = Math.abs(value);
  if (absolute >= 1000) return nf0.format(value);
  if (absolute >= 1) return nf2.format(value);
  return nf4.format(value);
}

function pctClass(value: number | null | undefined) {
  if (value === null || value === undefined) {
    return 'text-muted-foreground';
  }
  return value >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400';
}

function formatPct(value: number | null | undefined) {
  if (value === null || value === undefined) return '--';
  return `${nf2.format(value * 100)}%`;
}

function highlight(text: string, query: string) {
  if (!query) return text;
  const index = text.toLowerCase().indexOf(query.toLowerCase());
  if (index === -1) return text;
  return (
    <>
      {text.slice(0, index)}
      <mark className="bg-yellow-200/60 dark:bg-yellow-300/20 rounded px-0.5">
        {text.slice(index, index + query.length)}
      </mark>
      {text.slice(index + query.length)}
    </>
  );
}

type Props = {
  hit: SymbolHit;
  q: string;
  active?: boolean;
  onHover?: () => void;
  onClick?: () => void;
};

export default function ResultRow({ hit, q, active, onHover, onClick }: Props) {
  return (
    <li
      onMouseEnter={onHover}
      onClick={onClick}
      className={[
        'px-4 md:px-5 py-3 cursor-pointer transition border-t first:border-t-0',
        active ? 'bg-muted/70' : 'hover:bg-muted/50',
      ].join(' ')}
    >
      <div className="flex items-center gap-3">
        <div className="size-9 rounded-xl bg-gradient-to-br from-muted to-muted/40 border grid place-items-center text-xs font-semibold">
          {hit.logoUrl ? (
            <img src={hit.logoUrl} alt={hit.symbol} className="size-9 rounded-xl object-cover" />
          ) : (
            hit.symbol.slice(0, 3)
          )}
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold truncate">{highlight(hit.symbol, q)}</span>
            <span className="text-xs text-muted-foreground">{hit.exchange}</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted border">{hit.assetClass}</span>
          </div>
          <div className="text-xs text-muted-foreground truncate">
            {highlight(hit.name, q)} {hit.country ? `- ${hit.country}` : ''}
          </div>
          {!!hit.tags?.length && (
            <div className="mt-1 flex gap-1.5 flex-wrap">
              {hit.tags.slice(0, 4).map(tag => (
                <span
                  key={tag}
                  className="inline-flex items-center h-5 px-2 rounded-full text-[11px] border bg-muted"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="ml-auto text-right">
          <div className="text-sm font-semibold tabular-nums">
            {formatPrice(hit.last)}{' '}
            <span className="text-xs font-normal text-muted-foreground">{hit.currency}</span>
          </div>
          <div className="flex gap-3 justify-end text-xs tabular-nums">
            <span className={pctClass(hit.change1hPct)}>1h {formatPct(hit.change1hPct)}</span>
            <span className={pctClass(hit.change24hPct)}>24h {formatPct(hit.change24hPct)}</span>
          </div>
        </div>
      </div>
    </li>
  );
}
