import ChatbotPanel from './ChatbotPanel';
import TradingViewTabs from './TradingViewTabs';

type SymbolOverviewCardProps = {
  tvSymbol: string;
  colorTheme?: 'light' | 'dark';
  locale?: 'en' | 'es' | 'pt' | 'fr' | 'de';
  onSymbolSelect?: (symbol: string) => void;
};

export default function SymbolOverviewCard({
  tvSymbol,
  colorTheme,
  locale = 'en',
  onSymbolSelect,
}: SymbolOverviewCardProps) {
  return (
    <section className="flex flex-col gap-2 lg:flex-row">
      <TradingViewTabs tvSymbol={tvSymbol} colorTheme={colorTheme} locale={locale} />
      <ChatbotPanel tvSymbol={tvSymbol} className="flex-1 min-h-[400px]" onSymbolSelect={onSymbolSelect} />
    </section>
  );
}
