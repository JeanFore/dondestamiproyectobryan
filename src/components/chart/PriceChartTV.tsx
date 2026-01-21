import { useEffect, useRef, useState, useCallback } from 'react';
import {
  createChart,
  ColorType,
  CrosshairMode,
  LineStyle,
  CandlestickSeries,
  HistogramSeries,
  type IChartApi,
  type ISeriesApi,
  type CandlestickData,
  type HistogramData,
  MouseEventParams,
} from 'lightweight-charts';
import ChartToolbar from './ChartToolbar';
import ChartLegend from './ChartLegend';

const TV_COLORS = {
  background: '#131722',
  grid: '#1e222d',
  text: '#d1d4dc',
  upColor: '#089981',
  downColor: '#f23645',
  avgLine: '#2962ff',
};

type Props = {
  symbol: string;
  baseCost: number;
  quantity: number;
  candles?: CandlestickData[];
  volume?: HistogramData[];
  height?: number;
  initialPrice?: number;
  expectedNetProfit?: number;
  showAverageLine?: boolean;
  showInitialLine?: boolean;
  showTargetLine?: boolean;
  timeframe?: '1D' | '1H';
  onTimeframeChange?: (tf: '1D' | '1H') => void;
};

export default function PriceChartTV({
  symbol,
  baseCost,
  quantity,
  candles = [],
  volume = [],
  height = 500,
  initialPrice = 0,
  expectedNetProfit = 0,
  showAverageLine = true,
  showInitialLine = true,
  showTargetLine = true,
  timeframe = '1D',
  onTimeframeChange,
}: Props) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartApiRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const [legendData, setLegendData] = useState<any | null>(null);

  // DEBUG: Verifica si realmente llegan datos
  // useEffect(() => {
  //    console.log(`PriceChartTV [${symbol}] candles received:`, candles.length);
  // }, [candles, symbol]);

  const handleCrosshairMove = useCallback(
    (param: MouseEventParams) => {
      if (!param.time || param.point === undefined) {
        if (candles.length > 0) {
           setLegendData(candles[candles.length - 1]);
        }
        return;
      }
      const candleData = param.seriesData.get(candleSeriesRef.current!) as CandlestickData;
      if (candleData) setLegendData(candleData);
    },
    [candles]
  );

  useEffect(() => {
    if (!chartContainerRef.current) return;

    // Limpiar chart previo si existe (crucial en React StrictMode)
    if (chartApiRef.current) {
      chartApiRef.current.remove();
    }

    const chart = createChart(chartContainerRef.current, {
      height: height,
      width: chartContainerRef.current.clientWidth, // Forzar ancho inicial
      layout: {
        background: { type: ColorType.Solid, color: TV_COLORS.background },
        textColor: TV_COLORS.text,
        fontFamily: "'Trebuchet MS', Roboto, Ubuntu, sans-serif",
        fontSize: 11,
      },
      grid: {
        vertLines: { color: TV_COLORS.grid },
        horzLines: { color: TV_COLORS.grid },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
            color: '#758696',
            style: LineStyle.Dashed,
            labelBackgroundColor: '#758696',
        },
        horzLine: {
            color: '#758696',
            style: LineStyle.Dashed,
            labelBackgroundColor: '#758696',
        },
      },
      timeScale: {
        borderColor: TV_COLORS.grid,
        timeVisible: true,
        rightOffset: 5, // Un poco de espacio a la derecha
      },
      rightPriceScale: {
        borderColor: TV_COLORS.grid,
      },
    });

    chartApiRef.current = chart;

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: TV_COLORS.upColor,
      downColor: TV_COLORS.downColor,
      borderUpColor: TV_COLORS.upColor,
      borderDownColor: TV_COLORS.downColor,
      wickUpColor: TV_COLORS.upColor,
      wickDownColor: TV_COLORS.downColor,
    });
    candleSeriesRef.current = candleSeries;

    // CARGA DE DATOS
    if (candles && candles.length > 0) {
      candleSeries.setData(candles);
      setLegendData(candles[candles.length - 1]);
      chart.timeScale().fitContent(); // Asegura que los datos se vean
    }

    if (volume && volume.length > 0) {
      const volumeSeries = chart.addSeries(HistogramSeries, {
        color: '#26a69a',
        priceFormat: { type: 'volume' },
        priceScaleId: '',
      });
      volumeSeries.priceScale().applyOptions({
        scaleMargins: { top: 0.8, bottom: 0 },
      });
      volumeSeries.setData(volume);
    }

    const avg = quantity > 0 ? baseCost / quantity : 0;
    const initialLinePrice = initialPrice;
    const targetPrice = avg + (expectedNetProfit ?? 0) / 100;
    const lineConfigs: Array<{ price: number; color: string; title: string; visible: boolean }> = [
      { price: avg, color: '#2962ff', title: 'AVG', visible: showAverageLine },
      { price: initialLinePrice, color: '#f97316', title: 'I/P', visible: showInitialLine },
      { price: targetPrice, color: '#22c55e', title: 'G. Profit', visible: showTargetLine },
    ];

    lineConfigs.forEach(config => {
      if (!config.visible || !config.price || Number.isNaN(config.price)) return;
      candleSeries.createPriceLine({
        price: config.price,
        color: config.color,
        lineWidth: 1,
        lineStyle: LineStyle.Dashed,
        axisLabelVisible: true,
        title: config.title,
      });
    });

    chart.subscribeCrosshairMove(handleCrosshairMove);

    // ResizeObserver robusto
    const resizeObserver = new ResizeObserver((entries) => {
      if (!chartApiRef.current || entries.length === 0) return;
      const { width, height } = entries[0].contentRect;
      // Asegurar que no sea 0 para evitar errores de TV
      if (width > 0 && height > 0) {
          chartApiRef.current.applyOptions({ width, height });
      }
    });
    resizeObserver.observe(chartContainerRef.current);

    // Forzar un resize después de un pequeño delay por si es un modal animado
    setTimeout(() => {
        if (chartContainerRef.current && chartApiRef.current) {
            chartApiRef.current.applyOptions({ 
                width: chartContainerRef.current.clientWidth,
                height: chartContainerRef.current.clientHeight 
            });
        }
    }, 100);

    return () => {
      resizeObserver.disconnect();
      if (chartApiRef.current) {
          chartApiRef.current.unsubscribeCrosshairMove(handleCrosshairMove);
          chartApiRef.current.remove();
          chartApiRef.current = null;
      }
    };
  }, [
    baseCost,
    quantity,
    candles,
    volume,
    height,
    handleCrosshairMove,
    initialPrice,
    expectedNetProfit,
    showAverageLine,
    showInitialLine,
    showTargetLine,
  ]);

  return (
    <div className="flex w-full flex-col overflow-hidden rounded-xl border border-[#2a2e39] bg-[#131722]">
      <ChartToolbar
        symbol={symbol}
        activeTimeframe={timeframe}
        onTimeframeChange={next => onTimeframeChange?.(next)}
      />
      <div className="relative flex-1" style={{ minHeight: height }}>
         {(!candles || candles.length === 0) && (
             <div className="absolute inset-0 z-10 flex items-center justify-center text-sm text-zinc-500">
                 No data available for {symbol}
             </div>
         )}
         <ChartLegend symbol={symbol} data={legendData} />
         <div ref={chartContainerRef} className="h-full w-full" />
      </div>
    </div>
  );
}
