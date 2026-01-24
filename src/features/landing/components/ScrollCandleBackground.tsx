import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import { SPY_DATA } from '../../../assets/data/spy_data';

export interface ScrollCandleBackgroundHandle {
    update: (scrollProgress: number) => void;
}

export const ScrollCandleBackground = forwardRef<ScrollCandleBackgroundHandle>((_, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const candleRefs = useRef<(HTMLDivElement | null)[]>([]);

    // Pre-calculate normalized data
    const data = useMemo(() => {
        const prices = SPY_DATA.flatMap((d: any) => [d.high, d.low]);
        const max = Math.max(...prices);
        const min = Math.min(...prices);
        const range = max - min;

        const volumes = SPY_DATA.map((d: any) => d.volume);
        const maxVol = Math.max(...volumes);

        return SPY_DATA.map((d: any, i: number) => {
            const nHigh = (d.high - min) / range;
            const nLow = (d.low - min) / range;
            const nOpen = (d.open - min) / range;
            const nClose = (d.close - min) / range;
            const nVol = d.volume / maxVol;

            const bodyTop = 1 - Math.max(nOpen, nClose); // CSS top is inverted (0 is top)
            const bodyHeight = Math.abs(nOpen - nClose);
            const wickTop = 1 - nHigh;
            const wickHeight = nHigh - nLow;

            const isBullish = d.close >= d.open;

            return {
                ...d,
                nHigh, nLow, nOpen, nClose, nVol,
                bodyTop, bodyHeight, wickTop, wickHeight,
                isBullish
            };
        });
    }, []);

    useImperativeHandle(ref, () => ({
        update: (progress: number) => {
            const totalCandles = data.length;
            const visibleIndex = Math.floor(progress * totalCandles);

            for (let i = 0; i < totalCandles; i++) {
                const el = candleRefs.current[i];
                if (!el) continue;

                if (i <= visibleIndex) {
                    // Reveal candle
                    el.style.opacity = '1';
                    // Optional: Add glow to the leading candle
                    if (i === visibleIndex) {
                        el.style.filter = `drop-shadow(0 0 5px ${data[i].isBullish ? '#10b981' : '#ef4444'})`;
                    } else {
                        el.style.filter = 'none';
                    }
                } else {
                    el.style.opacity = '0';
                }
            }
        }
    }));

    return (
        <div className="scroll-candle-bg" ref={containerRef}>
            {data.map((d: any, i: number) => (
                <div
                    key={d.date}
                    ref={(el) => { candleRefs.current[i] = el; }}
                    className={`bg-candle-item ${d.isBullish ? 'bg-candle-bull' : 'bg-candle-bear'}`}
                    style={{
                        left: `${(i / data.length) * 100}%`,
                        width: `${100 / data.length}%`,
                        height: '100%',
                        position: 'absolute',
                        top: 0,
                        opacity: 0,
                        transition: 'opacity 0.1s'
                    }}
                >
                    {/* Wick */}
                    <div
                        className="bg-candle-wick"
                        style={{
                            top: `${d.wickTop * 100}%`,
                            height: `${d.wickHeight * 100}%`
                        }}
                    />
                    {/* Body */}
                    <div
                        className="bg-candle-body"
                        style={{
                            top: `${d.bodyTop * 100}%`,
                            height: `${Math.max(d.bodyHeight * 100, 0.4)}%`
                        }}
                    />
                    {/* Volume */}
                    <div
                        className="bg-candle-vol"
                        style={{
                            position: 'absolute',
                            bottom: 0,
                            left: '10%',
                            right: '10%',
                            height: `${d.nVol * 20}%`, // Max 20% height for volume
                            background: 'currentColor',
                            opacity: 0.3
                        }}
                    />
                </div>
            ))}
        </div>
    );
});

ScrollCandleBackground.displayName = 'ScrollCandleBackground';
