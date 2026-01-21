import type { PortfolioValuation } from '@/features/portfolio/services/portfolio.api';

export function buildSparklineSeries(valuation: PortfolioValuation): number[] {
  const base = valuation.adjustedCostBasis;
  const withPremiums = base + valuation.netPremiumsCc;
  const withProfit =
    withPremiums + (valuation.expectedNetProfit ?? 0);
  return [base, withPremiums, withProfit];
}

export function mapInstrumentType(type: string): string {
  switch (type.toUpperCase()) {
    case 'STOCK':
      return 'STK';
    case 'OPTION':
      return 'OPT';
    case 'CRYPTO':
      return 'CRYPTO';
    default:
      return type.toUpperCase();
  }
}

export function findMostValuableAsset(items: PortfolioValuation[]): string {
  if (!items || items.length === 0) {
    return '-';
  }

  const mostValuable = items.reduce((max, current) => {
    return (current.marketValue ?? 0) > (max.marketValue ?? 0) ? current : max;
  });

  return mostValuable.symbol;
}

export function findHighestPotentialAsset(items: PortfolioValuation[]): string {
  if (!items || items.length === 0) {
    return '-';
  }

  const mostPotential = items.reduce((max, current) => {
    // Compara el 'expected_gross_profit', tratando null como 0
    return (current.expectedGrossProfit ?? 0) > (max.expectedGrossProfit ?? 0) ? current : max;
  });

  // Si el profit máximo sigue siendo 0 (o null), simplemente devuelve '-'
  if (!mostPotential.expectedGrossProfit) {
    return '-';
  }

  return mostPotential.symbol;
}