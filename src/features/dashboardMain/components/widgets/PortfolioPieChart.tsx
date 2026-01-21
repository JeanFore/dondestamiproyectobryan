// src/features/portfolio/components/PortfolioPieChart.tsx
import { PieChart, pieArcLabelClasses } from '@mui/x-charts/PieChart';
import { useDrawingArea } from '@mui/x-charts/hooks';
import { chartsTooltipClasses } from '@mui/x-charts';
import { styled } from '@mui/material/styles';
import type { Theme } from '@mui/material/styles';
import { formatCurrency } from '@/features/portfolio/utils/formatting';

const formatCurrencyCompact = (value: number) => {
  const abs = Math.abs(value);

  if (abs >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)} B`;
  if (abs >= 1_000_000) return `${(value / 1_000_000).toFixed(1)} M`;
  if (abs >= 1_000) return `${(value / 1_000).toFixed(1)} K`;

  return formatCurrency(value);
};

export type PieSegment = {
  id: string | number;
  label: string;
  value: number;
  color: string;
};

export type PortfolioPieChartProps = {
  grossValue: number;
  middleRingData: PieSegment[];
  holdingsData: PieSegment[];
  height?: number;
};

const CenterText = styled('text')(({ theme }: { theme: Theme }) => ({
  fill: theme.palette.mode === 'dark' ? '#fff' : '#0f172a',
  textAnchor: 'middle',
  dominantBaseline: 'central',
  fontWeight: 600,
  fontSize: 16,
}));

function PieCenterLabel({ grossValue }: { grossValue: number }) {
  const { width, height, left, top } = useDrawingArea();
  const x = left + width / 2;
  const y = top + height / 2;
  const compact = formatCurrencyCompact(grossValue);

  return (
    <CenterText x={x} y={y}>
      <tspan x={x} dy="-0.4em" fontSize={11} opacity={0.8}>
        Gross Portfolio
      </tspan>
      <tspan x={x} dy="1.2em" fontSize={18}>
        {compact}
      </tspan>
    </CenterText>
  );
}

export function PortfolioPieChart({
  grossValue,
  middleRingData,
  holdingsData,
  height = 290,
}: PortfolioPieChartProps) {
  return (
    <PieChart
      height={height}
      margin={{ top: 0, bottom: 0, left: -10, right: -10 }}
      series={[
        {
          innerRadius: 0,
          outerRadius: 65,
          data: [{ id: 'gross', label: 'Gross', value: grossValue || 1, color: '#0ea5e9' }],
          valueFormatter: () => formatCurrency(grossValue),
          highlightScope: { fade: 'global', highlight: 'series' },
          cornerRadius: 2,
        },
        {
          innerRadius: 68,
          outerRadius: 105,
          arcLabelRadius: (68 + 105) / 2,
          arcLabelMinAngle: 10,
          data: middleRingData.length
            ? middleRingData
            : [{ id: 'empty', value: 1, label: 'N/A', color: '#1f2937' }],
          arcLabel: ({ label }) => label ?? '',
          highlightScope: { fade: 'global', highlight: 'item' },
          cornerRadius: 4,
        },
        {
          innerRadius: 108,
          outerRadius: 138,
          arcLabelRadius: (108 + 138) / 2,
          arcLabelMinAngle: 10,
          data: holdingsData.length
            ? holdingsData
            : [{ id: 'holding', value: 1, label: 'N/A', color: '#475569' }],
          arcLabel: ({ label }) => label ?? '',
          highlightScope: { fade: 'global', highlight: 'item' },
          cornerRadius: 3,
        },
      ]}
      sx={{
        [`& .${pieArcLabelClasses.root}`]: {
          fill: '#0A013C',
          fontSize: 10,
          dominantBaseline: 'central',
          textAnchor: 'middle',
        },
        '& .MuiChartsLegend-root': {
          display: 'none',
        },
      }}
      slotProps={{
        tooltip: {
          sx: {
            // fondo del "paper" del tooltip
            [`& .${chartsTooltipClasses.paper}`]: {
              backgroundColor: '#020617',
              color: '#e5e7eb',
              borderRadius: 12,
              border: '1px solid rgba(148,163,184,0.4)',
              boxShadow: '0 18px 40px rgba(15,23,42,0.9)',
            },
            // por si acaso, root del tooltip
            [`&.${chartsTooltipClasses.root}`]: {
              color: '#e5e7eb',
            },
            // celda de la etiqueta (Book, Profit, ticker, etc.)
            [`& .${chartsTooltipClasses.labelCell}`]: {
              color: '#e5e7eb',
              fontSize: 12,
            },
            // celda del valor
            [`& .${chartsTooltipClasses.valueCell}`]: {
              color: '#e5e7eb',
              fontSize: 12,
              fontWeight: 600,
            },
          },
        },
      }}
    >
      <PieCenterLabel grossValue={grossValue} />
    </PieChart>
  );
}
