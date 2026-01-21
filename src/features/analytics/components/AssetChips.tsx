import React from 'react';
import type { AssetClass } from '@/features/analytics/services/symbolSearch.service';

const TABS: AssetClass[] = ['All','Stocks','Funds','Futures','Forex','Crypto','Indices','Bonds','Economy','Options'];

type Props = {
  value: AssetClass;
  onChange: (v: AssetClass) => void;
};

export default function AssetChips({ value, onChange }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      {TABS.map(t => (
        <button
          key={t}
          onClick={() => onChange(t)}
          className={[
            'h-7 px-3 rounded-full text-xs border transition',
            value === t ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted hover:bg-muted/80',
          ].join(' ')}
        >
          {t}
        </button>
      ))}
    </div>
  );
}
