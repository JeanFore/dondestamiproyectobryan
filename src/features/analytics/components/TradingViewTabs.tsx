import { useState } from 'react';

import FrameCard from './FrameCard';
import TradingViewFinancials from './TradingViewFinancials';
import TradingViewSymbolInfo from './TradingViewSymbolInfo';
import TradingViewTechnicalAnalysis from './TradingViewTechnicalAnalysis';
import TradingViewSymbolProfile from './TradingViewSymbolProfile';

type Props = {
  tvSymbol: string;
  colorTheme?: 'light' | 'dark';
  locale?: 'en' | 'es' | 'pt' | 'fr' | 'de';
};

type TabId = 'overview' | 'fundamentals';

export default function TradingViewTabs({ tvSymbol, colorTheme, locale = 'en' }: Props) {
  const [activeTab, setActiveTab] = useState<TabId>('overview');

  return (
    <FrameCard className="w-full lg:max-w-[540px] max-h-[760px]">
      <header className="flex flex-wrap items-center gap-2 border-b pb-3">
        {([
          { id: 'overview', label: 'Resumen' },
          { id: 'fundamentals', label: 'Fundamentales' },
        ] satisfies Array<{ id: TabId; label: string }>).map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={[
              'rounded-lg px-3 py-1.5 text-sm font-medium transition',
              activeTab === tab.id
                ? 'bg-primary text-primary-foreground shadow'
                : 'bg-background/70 text-muted-foreground hover:text-foreground',
            ].join(' ')}
          >
            {tab.label}
          </button>
        ))}
      </header>

      <div className="mt-4 space-y-4">
        {activeTab === 'overview' && (
          <div className="space-y-3">
            <TradingViewSymbolInfo
              tvSymbol={tvSymbol}
              width="100%"
              height={300}
              colorTheme="dark"
              locale={locale}
            />

            <TradingViewTechnicalAnalysis
              tvSymbol={tvSymbol}
              width="100%"
              height={350}
              colorTheme="dark"
              locale={locale}
              interval="1D"
              displayMode="multiple"
              disableInterval={false}
              showIntervalTabs
              isTransparent={false}
            />
          </div>
        )}

        {activeTab === 'fundamentals' && (
          <div className="space-y-3">
            <TradingViewFinancials
              tvSymbol={tvSymbol}
              width="100%"
              height={300}
              displayMode="regular"
              colorTheme="dark"
              locale={locale}
              isTransparent={false}
            />

            <TradingViewSymbolProfile
              tvSymbol={tvSymbol}
              width="100%"
              height={300}
              colorTheme="dark"
              locale={locale}
              isTransparent={false}
            />
          </div>
        )}
      </div>
    </FrameCard>
  );
}
