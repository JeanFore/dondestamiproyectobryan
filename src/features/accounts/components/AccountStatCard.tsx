import clsx from 'clsx';
import type { ElementType } from 'react';

type Props = {
  label: string;
  value: string;
  helper?: string;
  icon?: ElementType;
  accent?: 'sky' | 'emerald' | 'amber' | 'violet';
};

const accents: Record<NonNullable<Props['accent']>, { bg: string; icon: string }> = {
  sky: { bg: 'bg-sky-500/15 text-sky-400 border-sky-500/20', icon: 'text-sky-300' },
  emerald: { bg: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20', icon: 'text-emerald-300' },
  amber: { bg: 'bg-amber-500/15 text-amber-400 border-amber-500/20', icon: 'text-amber-300' },
  violet: { bg: 'bg-violet-500/15 text-violet-400 border-violet-500/20', icon: 'text-violet-300' },
};

export function AccountStatCard({ label, value, helper, icon: Icon, accent = 'sky' }: Props) {
  const palette = accents[accent];

  return (
    <div className="rounded-3xl border border-border/60 bg-card/70 p-4 shadow-inner">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground">{label}</p>
          <p className="mt-2 text-2xl font-semibold text-foreground">{value}</p>
          {helper ? <p className="mt-1 text-xs text-muted-foreground/80">{helper}</p> : null}
        </div>
        {Icon ? (
          <span
            className={clsx(
              'flex h-11 w-11 items-center justify-center rounded-2xl border',
              palette.bg,
            )}
          >
            <Icon className={clsx('h-5 w-5', palette.icon)} />
          </span>
        ) : null}
      </div>
    </div>
  );
}
