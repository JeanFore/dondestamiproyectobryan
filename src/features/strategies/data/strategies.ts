export type StrategyBias = 'bullish' | 'bearish' | 'neutral';
export type ProfitProfile = 'limited' | 'unlimited';
export type LossProfile = 'limited' | 'unlimited';

export type StrategySummary = {
  id: string;
  name: string;
  bias: StrategyBias;
  profit: ProfitProfile;
  loss: LossProfile;
};

export type StrategyGroup = {
  label: string;
  strategies: StrategySummary[];
};

export type StrategyLevel = {
  id: 'novice' | 'intermediate' | 'advanced' | 'expert';
  label: string;
  description: string;
  groups: StrategyGroup[];
};

export type StrategyDetail = StrategySummary & {
  level: StrategyLevel['id'];
  tagline: string;
  explanation: string;
  idealConditions: string[];
  construction: Array<{ action: 'buy' | 'sell'; instrument: 'call' | 'put'; strikeLabel: string; note?: string }>;
  maxProfitText: string;
  maxLossText: string;
  breakevenNotes: string;
};

export const strategyCatalog: StrategyLevel[] = [
  {
    id: 'novice',
    label: 'Novice',
    description: 'Estrategias direccionales simples para comenzar con opciones.',
    groups: [
      {
        label: 'Basic',
        strategies: [
          { id: 'long-call', name: 'Long Call', bias: 'bullish', profit: 'unlimited', loss: 'limited' },
          { id: 'long-put', name: 'Long Put', bias: 'bearish', profit: 'limited', loss: 'limited' },
        ],
      },
      {
        label: 'Income',
        strategies: [
          { id: 'covered-call', name: 'Covered Call', bias: 'neutral', profit: 'limited', loss: 'unlimited' },
          { id: 'cash-secured-put', name: 'Cash-Secured Put', bias: 'bullish', profit: 'limited', loss: 'unlimited' },
        ],
      },
      {
        label: 'Other',
        strategies: [{ id: 'protective-put', name: 'Protective Put', bias: 'bearish', profit: 'unlimited', loss: 'limited' }],
      },
    ],
  },
  {
    id: 'intermediate',
    label: 'Intermediate',
    description: 'Estructuras multi-leg para rango y spreads de crédito/débito.',
    groups: [
      {
        label: 'Credit Spreads',
        strategies: [
          { id: 'bull-put-spread', name: 'Bull Put Spread', bias: 'bullish', profit: 'limited', loss: 'limited' },
          { id: 'bear-call-spread', name: 'Bear Call Spread', bias: 'bearish', profit: 'limited', loss: 'limited' },
        ],
      },
      {
        label: 'Debit Spreads',
        strategies: [
          { id: 'bull-call-spread', name: 'Bull Call Spread', bias: 'bullish', profit: 'limited', loss: 'limited' },
          { id: 'bear-put-spread', name: 'Bear Put Spread', bias: 'bearish', profit: 'limited', loss: 'limited' },
        ],
      },
      {
        label: 'Neutral',
        strategies: [
          { id: 'iron-condor', name: 'Iron Condor', bias: 'neutral', profit: 'limited', loss: 'limited' },
          { id: 'long-put-butterfly', name: 'Long Put Butterfly', bias: 'neutral', profit: 'limited', loss: 'limited' },
        ],
      },
      {
        label: 'Calendar',
        strategies: [
          { id: 'calendar-call-spread', name: 'Calendar Call Spread', bias: 'neutral', profit: 'limited', loss: 'limited' },
          { id: 'calendar-put-spread', name: 'Calendar Put Spread', bias: 'neutral', profit: 'limited', loss: 'limited' },
        ],
      },
      {
        label: 'Directional',
        strategies: [
          { id: 'straddle', name: 'Straddle', bias: 'neutral', profit: 'unlimited', loss: 'limited' },
          { id: 'strangle', name: 'Strangle', bias: 'neutral', profit: 'unlimited', loss: 'limited' },
        ],
      },
    ],
  },
  {
    id: 'advanced',
    label: 'Advanced',
    description: 'Estrategias ratio y condor inverso pensadas para traders activos.',
    groups: [
      {
        label: 'Naked',
        strategies: [
          { id: 'short-put', name: 'Short Put', bias: 'bullish', profit: 'limited', loss: 'unlimited' },
          { id: 'short-call', name: 'Short Call', bias: 'bearish', profit: 'limited', loss: 'unlimited' },
        ],
      },
      {
        label: 'Ratio Spreads',
        strategies: [
          { id: 'call-ratio-backspread', name: 'Call Ratio Backspread', bias: 'bullish', profit: 'unlimited', loss: 'limited' },
          { id: 'put-broken-wing', name: 'Put Broken Wing', bias: 'bearish', profit: 'limited', loss: 'limited' },
          { id: 'jade-lizard', name: 'Jade Lizard', bias: 'bearish', profit: 'limited', loss: 'unlimited' },
        ],
      },
      {
        label: 'Neutral',
        strategies: [
          { id: 'short-strangle', name: 'Short Strangle', bias: 'neutral', profit: 'limited', loss: 'unlimited' },
          { id: 'long-call-condor', name: 'Long Call Condor', bias: 'neutral', profit: 'limited', loss: 'limited' },
        ],
      },
    ],
  },
  {
    id: 'expert',
    label: 'Expert',
    description: 'Combinaciones sintéticas y arbitraje sofisticado.',
    groups: [
      {
        label: 'Synthetic',
        strategies: [
          { id: 'long-synthetic-future', name: 'Long Synthetic Future', bias: 'bullish', profit: 'unlimited', loss: 'unlimited' },
          { id: 'synthetic-put', name: 'Synthetic Put', bias: 'bearish', profit: 'limited', loss: 'limited' },
        ],
      },
      {
        label: 'Arbitrage',
        strategies: [
          { id: 'long-combo', name: 'Long Combo', bias: 'neutral', profit: 'limited', loss: 'limited' },
          { id: 'reverse-jade-lizard', name: 'Reverse Jade Lizard', bias: 'bearish', profit: 'limited', loss: 'unlimited' },
        ],
      },
      {
        label: 'Other',
        strategies: [
          { id: 'strip', name: 'Strip', bias: 'bearish', profit: 'unlimited', loss: 'limited' },
          { id: 'strap', name: 'Strap', bias: 'bullish', profit: 'unlimited', loss: 'limited' },
        ],
      },
    ],
  },
];

export const strategyDetails: Record<string, StrategyDetail> = {
  'reverse-jade-lizard': {
    id: 'reverse-jade-lizard',
    name: 'Reverse Jade Lizard',
    level: 'expert',
    bias: 'bearish',
    profit: 'limited',
    loss: 'unlimited',
    tagline: 'Combinación ligeramente bajista sin riesgo a la baja cuando se arma correctamente.',
    explanation:
      'Se combina un short call fuera del dinero con un bull put spread fuera del dinero. Si el crédito total supera el ancho del spread de puts, se elimina el riesgo a la baja but mantienes riesgo ilimitado al alza.',
    idealConditions: [
      'Acciones sobrecompradas con IV alta',
      'Sesgo bajista moderado a corto plazo',
      'Confort con riesgo ilimitado si el subyacente se dispara',
    ],
    construction: [
      { action: 'sell', instrument: 'call', strikeLabel: 'Strike C (OTM)' },
      { action: 'sell', instrument: 'put', strikeLabel: 'Strike A (ITM/ATM)' },
      { action: 'buy', instrument: 'put', strikeLabel: 'Strike B (más bajo)' },
    ],
    maxProfitText: 'Crédito neto recibido, si el precio subyacente cierra por encima del strike del call.',
    maxLossText: 'Ilimitado por la pata short call. A la baja es cero si el crédito > ancho del spread.',
    breakevenNotes: 'En el lado alcista: strike del call + crédito. En el lado bajista: strike corto del put - crédito.',
  },
  'iron-condor': {
    id: 'iron-condor',
    name: 'Iron Condor',
    level: 'intermediate',
    bias: 'neutral',
    profit: 'limited',
    loss: 'limited',
    tagline: 'Clásico rango neutral con límite de riesgo y de recompensa.',
    explanation:
      'Vendes un spread de calls y un spread de puts a la vez. Capturas prima cuando el activo se mantiene dentro del rango definido por los strikes cortos.',
    idealConditions: [
      'Mercados laterales',
      'Volatilidad implícita elevada que pueda comprimirse',
      'Eventos conocidos detrás de ti (sin earnings cercanos)',
    ],
    construction: [
      { action: 'sell', instrument: 'call', strikeLabel: 'Short Call' },
      { action: 'buy', instrument: 'call', strikeLabel: 'Long Call (más OTM)' },
      { action: 'sell', instrument: 'put', strikeLabel: 'Short Put' },
      { action: 'buy', instrument: 'put', strikeLabel: 'Long Put (más OTM)' },
    ],
    maxProfitText: 'Igual al crédito recibido, si el subyacente cierra entre los strikes cortos.',
    maxLossText: 'Ancho del spread - crédito recibido.',
    breakevenNotes: 'Strike put corto - crédito y strike call corto + crédito.',
  },
  'long-call': {
    id: 'long-call',
    name: 'Long Call',
    level: 'novice',
    bias: 'bullish',
    profit: 'unlimited',
    loss: 'limited',
    tagline: 'Apuesta direccional alcista con riesgo fijo (la prima).',
    explanation: 'Compras una call para exponerte a subidas fuertes con un desembolso limitado.',
    idealConditions: ['Expectativa de movimiento explosivo', 'Volatilidad implícita baja', 'Catalizadores cercanos'],
    construction: [{ action: 'buy', instrument: 'call', strikeLabel: 'Strike seleccionado' }],
    maxProfitText: 'Ilimitado: el valor sube con el subyacente.',
    maxLossText: 'Prima pagada.',
    breakevenNotes: 'Strike + prima pagada.',
  },
};

export const defaultStrategyId = 'reverse-jade-lizard';

export const strategySummaryIndex: Record<string, StrategySummary> = strategyCatalog
  .flatMap(level => level.groups)
  .flatMap(group => group.strategies)
  .reduce<Record<string, StrategySummary>>((acc, strategy) => {
    acc[strategy.id] = strategy;
    return acc;
  }, {});
