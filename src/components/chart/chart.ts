// types/chart.ts
import { CandlestickData, HistogramData } from 'lightweight-charts';

export type ChartData = {
  candles: CandlestickData[];
  volume?: HistogramData[]; // Opcional por si no tienes datos de volumen aún
};