import React, { useEffect, useRef } from 'react';
import { createChart, ColorType, IChartApi, ISeriesApi, CandlestickSeries, CandlestickData, Time } from 'lightweight-charts';
import { useLoader } from '@/context/LoaderContext';

export default function TradingLoader() {
    const { isLoading } = useLoader();
    const chartContainerRef = useRef<HTMLDivElement>(null);
    const chartRef = useRef<IChartApi | null>(null);
    const seriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);

    useEffect(() => {
        if (!isLoading || !chartContainerRef.current) return;

        // Initialize Chart
        const chart = createChart(chartContainerRef.current, {
            width: 200,
            height: 100,
            layout: {
                background: { type: ColorType.Solid, color: 'transparent' },
                textColor: 'transparent',
                attributionLogo: false,
            },
            grid: {
                vertLines: { visible: false },
                horzLines: { visible: false },
            },
            timeScale: {
                visible: false,
                borderVisible: false,
            },
            rightPriceScale: {
                visible: false,
                borderVisible: false,
            },
            crosshair: {
                vertLine: { visible: false },
                horzLine: { visible: false },
            },
            handleScroll: false,
            handleScale: false,
        });

        // v5 API: use addSeries with the series class
        const candlestickSeries = chart.addSeries(CandlestickSeries, {
            upColor: '#26a69a',
            downColor: '#ef5350',
            borderVisible: false,
            wickUpColor: '#26a69a',
            wickDownColor: '#ef5350',
        });

        chartRef.current = chart;
        seriesRef.current = candlestickSeries;

        // Generate initial data
        let lastClose = 100;
        let lastTime = Math.floor(Date.now() / 1000) - 1000;
        const initialData: CandlestickData<Time>[] = [];

        for (let i = 0; i < 20; i++) {
            const open = lastClose;
            const change = (Math.random() - 0.5) * 2;
            const close = open + change;
            const high = Math.max(open, close) + Math.random();
            const low = Math.min(open, close) - Math.random();

            initialData.push({
                time: (lastTime + i * 60) as Time,
                open,
                high,
                low,
                close,
            });
            lastClose = close;
        }

        candlestickSeries.setData(initialData);
        chart.timeScale().fitContent();

        // Animation Loop
        let currentTime = (initialData[initialData.length - 1].time as number);

        const animInterval = setInterval(() => {
            currentTime += 60;
            const open = lastClose;
            const change = (Math.random() - 0.5) * 2;
            const close = open + change;
            const high = Math.max(open, close) + Math.random();
            const low = Math.min(open, close) - Math.random();

            candlestickSeries.update({
                time: currentTime as Time,
                open,
                high,
                low,
                close,
            });
            lastClose = close;
        }, 200);

        return () => {
            clearInterval(animInterval);
            chart.remove();
        };
    }, [isLoading]);

    if (!isLoading) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm transition-opacity duration-300">
            <div className="flex flex-col items-center gap-4">
                <div
                    ref={chartContainerRef}
                    className="overflow-hidden rounded-lg opacity-90"
                />
                <div className="text-sm font-medium text-white/80 animate-pulse">
                    Loading Market Data...
                </div>
            </div>
        </div>
    );
}
