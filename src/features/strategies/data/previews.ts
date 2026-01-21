import { strategyCatalog, type StrategySummary, type StrategyBias } from './strategies';

export type StrategySymbol = {
  symbol: string;
  price: string;
  changePercent: string;
  changeAmount: string;
  available: boolean;
};

export type ExpirationOption = {
  id: string;
  monthLabel: string;
  yearLabel?: string;
  expiresIn: string;
  dateTemplate: string;
  days: string[];
  rangeLabel: string;
  impliedVolatility: string;
};

export type StrikeTag = {
  id: string;
  strike: number;
  label: string;
  type: 'put' | 'call';
  multiplierLabel?: string;
  selected?: boolean;
};

export type StrikeAxis = {
  min: number;
  max: number;
  ticks: number[];
};

export type StrategyPreviewMetric = {
  label: string;
  value: string;
  accent?: 'positive' | 'negative' | 'neutral';
};

export type StrategyPreview = {
  id: string;
  tagline: string;
  underlying: string;
  underlyingPrice: number;
  expirationLabel: string;
  dateLabel: string;
  rangeLabel: string;
  impliedVolatility: string;
  breakEvenStrike: number;
  graph: Array<{ strike: number; payout: number }>;
  metrics: StrategyPreviewMetric[];
  expirations: ExpirationOption[];
  symbols: StrategySymbol[];
  strikeAxis: StrikeAxis;
  strikeTags: StrikeTag[];
};

const biasTaglines: Record<StrategyBias, string> = {
  bullish: 'Apuesta alcista con una ventana de ganancias ilimitadas al romper el punto de equilibrio.',
  bearish: 'Busca una caída en el subyacente mientras se controla el riesgo en el lado opuesto.',
  neutral: 'Captura primas manteniendo el precio dentro de un rango definido.',
};

const expirationTemplates = [
  {
    id: 'nov',
    monthLabel: 'Nov',
    expiresIn: '6h',
    dateTemplate: 'Tue Nov {day}th 3:00pm (6h)',
    days: ['11', '12', '13', '14', '17', '18', '20'],
    rangeBase: 0.9,
    ivBase: 23.3,
  },
  {
    id: 'dec',
    monthLabel: 'Dec',
    expiresIn: '2d',
    dateTemplate: 'Fri Dec {day}th 3:00pm (2d)',
    days: ['5', '12', '19', '26'],
    rangeBase: 1.1,
    ivBase: 24.1,
  },
  {
    id: 'jan26',
    monthLabel: 'Jan',
    yearLabel: "'26",
    expiresIn: '12d',
    dateTemplate: 'Thu Jan {day}th 3:00pm (12d)',
    days: ['16', '23', '30'],
    rangeBase: 1.3,
    ivBase: 25.0,
  },
  {
    id: 'feb',
    monthLabel: 'Feb',
    expiresIn: '40d',
    dateTemplate: 'Mon Feb {day}th 3:00pm (40d)',
    days: ['3', '10', '17', '24'],
    rangeBase: 1.45,
    ivBase: 25.8,
  },
  {
    id: 'mar',
    monthLabel: 'Mar',
    expiresIn: '68d',
    dateTemplate: 'Fri Mar {day}th 3:00pm (68d)',
    days: ['6', '13', '20', '27'],
    rangeBase: 1.6,
    ivBase: 26.4,
  },
  {
    id: 'apr',
    monthLabel: 'Apr',
    expiresIn: '95d',
    dateTemplate: 'Tue Apr {day}th 3:00pm (95d)',
    days: ['3', '10', '17', '24'],
    rangeBase: 1.8,
    ivBase: 27.1,
  },
];

const offsets = [-30, -20, -10, 0, 10, 20, 30, 40, 50];

const buildHash = (summary: StrategySummary) =>
  summary.id
    .split('')
    .reduce((sum, char) => sum + char.charCodeAt(0), 0);

const createGraph = (
  summary: StrategySummary,
  basePrice: number,
  hash: number
): Array<{ strike: number; payout: number }> => {
  const direction = summary.bias === 'bullish' ? 1 : summary.bias === 'bearish' ? -1 : 0;
  const slope = summary.profit === 'unlimited' ? 0.08 : 0.05;
  const floor = summary.loss === 'limited' ? 8 : 4;

  return offsets.map((offset, index) => {
    const strike = basePrice + offset;
    let bonus = Math.sin((strike + index * 7) / 8) * 3;
    if (!Number.isFinite(bonus)) bonus = 0;
    let payout = 18 + direction * offset * slope + bonus;

    if (summary.bias === 'neutral') {
      payout = 15 + Math.cos((strike + hash) / 12) * 4 + Math.abs(offset) * 0.08;
    }

    if (summary.loss === 'unlimited') {
      payout += Math.max(0, -direction * offset) * 0.4;
    } else {
      payout -= Math.max(0, -direction * offset) * 0.1;
    }

    if (summary.profit === 'limited') {
      payout = Math.min(payout, 42);
    }

    payout += hash % 5;
    if (payout < floor) {
      payout = floor + Math.abs(offset) * 0.05;
    }

    return {
      strike: Number(strike.toFixed(2)),
      payout: Number(payout.toFixed(2)),
    };
  });
};

const roundDown5 = (value: number) => Math.floor(value / 5) * 5;
const roundUp5 = (value: number) => Math.ceil(value / 5) * 5;

const createStrikeAxis = (tags: StrikeTag[], basePrice: number): StrikeAxis => {
  const tagStrikes = tags.map(tag => tag.strike);
  const minVal = roundDown5(Math.min(basePrice - 25, ...tagStrikes));
  const maxVal = roundUp5(Math.max(basePrice + 25, ...tagStrikes));

  const ticks: number[] = [];
  for (let tick = minVal; tick <= maxVal; tick += 5) {
    ticks.push(tick);
  }

  return {
    min: minVal,
    max: maxVal,
    ticks,
  };
};

const createStrikeTags = (summary: StrategySummary, basePrice: number): StrikeTag[] => {
  const normalizedBase = Math.round(basePrice / 5) * 5;
  if (summary.id === 'put-broken-wing') {
    return [
      {
        id: `${summary.id}-short-put`,
        strike: normalizedBase - 12,
        label: `${normalizedBase - 12}P`,
        type: 'put',
      },
      {
        id: `${summary.id}-short-put-heavy`,
        strike: normalizedBase - 6,
        label: `${normalizedBase - 6}P`,
        type: 'put',
        multiplierLabel: 'x2',
        selected: true,
      },
      {
        id: `${summary.id}-long-put`,
        strike: normalizedBase - 1,
        label: `${normalizedBase - 1}P`,
        type: 'put',
      },
      {
        id: `${summary.id}-short-call`,
        strike: normalizedBase + 6,
        label: `${normalizedBase + 6}C`,
        type: 'call',
      },
      {
        id: `${summary.id}-long-call`,
        strike: normalizedBase + 11,
        label: `${normalizedBase + 11}C`,
        type: 'call',
      },
    ];
  }

  const offsetsForTags = [-25, -15, -5, 0, 10, 20];
  return offsetsForTags.map((offset, index) => {
    const strike = normalizedBase + offset;
    const isCall = offset >= 0;
    return {
      id: `${summary.id}-strike-${strike}`,
      strike,
      label: `${strike}${isCall ? 'C' : 'P'}`,
      type: isCall ? 'call' : 'put',
      multiplierLabel: index === 2 ? 'x2' : undefined,
      selected: index === 3,
    };
  });
};

const createExpirations = (summary: StrategySummary, hash: number): ExpirationOption[] => {
  return expirationTemplates.map((template, index) => {
    const rangeValue = template.rangeBase + (hash % 3) * 0.1 + index * 0.05;
    const ivValue = template.ivBase + index * 0.6 + (hash % 4) * 0.3;
    return {
      id: `${summary.id}-${template.id}`,
      monthLabel: template.monthLabel,
      yearLabel: template.yearLabel,
      expiresIn: template.expiresIn,
      dateTemplate: template.dateTemplate,
      days: template.days,
      rangeLabel: `±${rangeValue.toFixed(1)}%`,
      impliedVolatility: `${ivValue.toFixed(1)}%`,
    };
  });
};

const createPreview = (summary: StrategySummary, index: number): StrategyPreview => {
  const hash = buildHash(summary);
  const basePrice = 570 + (hash % 120);
  const breakEvenStrike =
    basePrice + (summary.bias === 'bullish' ? 6 : summary.bias === 'bearish' ? -6 : 0);
  const netDebit = 12 + ((hash + index) % 28);
  const maxProfitAmount = summary.profit === 'unlimited' ? null : 60 + ((hash + index) % 70);
  const maxLossAmount = summary.loss === 'unlimited' ? null : 30 + ((hash + index) % 40);
  const expirationList = createExpirations(summary, hash);
  const fallbackExpiration = expirationList[0];
  const fallbackDate =
    fallbackExpiration?.dateTemplate.replace('{day}', fallbackExpiration?.days[0] ?? '11') ??
    'Tue Nov 11th 3:00pm (7h)';

  const changeBase = ((hash + index) % 30) - 15;
  const percentChangeValue = (changeBase * 0.12).toFixed(2);
  const changePercent = `${Number(percentChangeValue) >= 0 ? '+' : ''}${percentChangeValue}%`;
  const changeAmountValue = Math.abs(Number(percentChangeValue) * 1.3).toFixed(2);
  const changeAmount = `${Number(percentChangeValue) >= 0 ? '+' : '-'}$${changeAmountValue}`;

  const multiplies = [
    { symbol: 'SPY', available: true },
    { symbol: 'QQQ', available: false },
    { symbol: 'AAPL', available: false },
  ];

  const symbolOptions = multiplies.map(option => ({
    symbol: option.symbol,
    price: option.available ? `$${basePrice.toFixed(2)}` : '--',
    changePercent: option.available ? changePercent : '--',
    changeAmount: option.available ? changeAmount : 'Próximamente',
    available: option.available,
  }));

  const metrics: StrategyPreviewMetric[] = [
    {
      label: 'Net Credit',
      value: `$${netDebit.toFixed(2)}`,
      accent: 'negative',
    },
    {
      label: 'Max Loss',
      value: maxLossAmount ? `$${maxLossAmount.toFixed(2)}` : 'Unlimited',
      accent: summary.loss === 'limited' ? 'negative' : 'neutral',
    },
    {
      label: 'Max Profit',
      value: maxProfitAmount ? `$${maxProfitAmount.toFixed(2)}` : 'Infinite',
      accent: summary.profit === 'unlimited' ? 'positive' : 'neutral',
    },
    {
      label: 'Chance of Profit',
      value: `${Math.min(95, 45 + ((hash + index) % 35))}%`,
      accent: 'neutral',
    },
    {
      label: 'Breakeven',
      value: `$${breakEvenStrike.toFixed(2)}`,
      accent: 'neutral',
    },
  ];

  const strikeTags = createStrikeTags(summary, basePrice);
  const strikeAxis = createStrikeAxis(strikeTags, basePrice);

  return {
    id: summary.id,
    tagline: biasTaglines[summary.bias],
    underlying: 'SPY',
    underlyingPrice: basePrice,
    expirationLabel: fallbackExpiration?.expiresIn ?? 'Expira en 7h',
    dateLabel: fallbackDate,
    rangeLabel: fallbackExpiration?.rangeLabel ?? '±5%',
    impliedVolatility: fallbackExpiration?.impliedVolatility ?? '23.3%',
    breakEvenStrike,
    graph: createGraph(summary, basePrice, hash),
    metrics,
    expirations: expirationList,
    symbols: symbolOptions,
    strikeAxis,
    strikeTags,
  };
};

const previews: Record<string, StrategyPreview> = {};
const summaries: StrategySummary[] = [];

strategyCatalog.forEach(level => {
  level.groups.forEach(group => {
    group.strategies.forEach(summary => {
      summaries.push(summary);
    });
  });
});

summaries.forEach((summary, index) => {
  previews[summary.id] = createPreview(summary, index);
});

export { previews as strategyPreviews };
