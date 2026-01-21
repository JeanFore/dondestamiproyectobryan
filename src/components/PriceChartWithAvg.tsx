import { useEffect, useRef } from "react";
import {
  createChart,
  ColorType,
  CrosshairMode,
  LineStyle,
  CandlestickSeries,
  type CandlestickData,
} from "lightweight-charts";

type Props = {
  symbol: string;
  baseCost: number;   // p.ej. 130.12
  quantity: number;   // p.ej. 49
  candles?: CandlestickData[];
  height?: number;
};

export default function PriceChartV5({
  symbol,
  baseCost,
  quantity,
  candles = [],
  height = 380,
}: Props) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!ref.current) return;

    const chart = createChart(ref.current, {
      height,
      layout: {
        background: { type: ColorType.Solid, color: "rgba(0,0,0,0)" },
        textColor: "#cbd5e1",
      },
      grid: {
        vertLines: { color: "rgba(100,100,100,.15)" },
        horzLines: { color: "rgba(100,100,100,.15)" },
      },
      rightPriceScale: { borderVisible: false },
      timeScale: { borderVisible: false },
      crosshair: { mode: CrosshairMode.Normal },
    });

    // v5: crear la serie así
    const series = chart.addSeries(CandlestickSeries, {
      upColor: "#16a34a",
      downColor: "#ef4444",
      borderUpColor: "#16a34a",
      borderDownColor: "#ef4444",
      wickUpColor: "#16a34a",
      wickDownColor: "#ef4444",
    });

    if (candles.length) series.setData(candles);

    const avg = quantity > 0 ? baseCost / quantity : 0;

    // Línea de precio al promedio
    const avgLine = series.createPriceLine({
      price: avg,
      color: "#3b82f6",
      lineWidth: 2,
      lineStyle: LineStyle.Dashed,
      axisLabelVisible: true,
      title: `Avg ${avg.toFixed(2)}`,
    });

    const resize = () => {
      if (!ref.current) return;
      chart.applyOptions({ width: ref.current.clientWidth });
    };
    resize();
    window.addEventListener("resize", resize);

    return () => {
      series.removePriceLine(avgLine);
      chart.remove();
      window.removeEventListener("resize", resize);
    };
  }, [baseCost, quantity, height, candles]);

  return (
    <div className="w-full rounded-xl border border-zinc-700 bg-zinc-900 p-2">
      <div className="mb-2 text-sm text-zinc-300">
        {symbol} • Avg: <span className="font-semibold">${(baseCost / quantity).toFixed(2)}</span>
      </div>
      <div ref={ref} style={{ width: "100%", height }} />
    </div>
  );
}
