import { useEffect, useState } from 'react';
import { fetchSpyPrice } from '../api/greeks';
import { ArrowUp, ArrowDown, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SpotPriceTickerProps {
    interval: number;
    isPolling: boolean;
}

export default function SpotPriceTicker({ interval, isPolling }: SpotPriceTickerProps) {
    const [price, setPrice] = useState<number | null>(null);
    const [prevPrice, setPrevPrice] = useState<number | null>(null);
    const [timestamp, setTimestamp] = useState<string | null>(null);

    useEffect(() => {
        if (!isPolling) return;

        let timeoutId: ReturnType<typeof setTimeout>;

        const pollPrice = async () => {
            try {
                const data = await fetchSpyPrice();
                setPrevPrice(prev => price ?? prev); // Keep prev if price is null
                setPrice(data.price);
                setTimestamp(data.timestamp);
            } catch (error) {
                console.error('Failed to fetch SPY price', error);
            }
        };

        const scheduleNextPoll = () => {
            const now = Date.now();
            // Clock alignment logic
            const delay = interval - (now % interval);

            console.log(`[SpotPriceTicker] Next poll in ${(delay / 1000).toFixed(1)}s`);

            timeoutId = setTimeout(() => {
                pollPrice();
                scheduleNextPoll();
            }, delay);
        };

        // Initial fetch and schedule
        pollPrice();
        scheduleNextPoll();

        return () => clearTimeout(timeoutId);
    }, [interval, isPolling]);

    const isUp = price && prevPrice ? price >= prevPrice : true;
    const change = price && prevPrice ? price - prevPrice : 0;

    return (
        <div className="flex items-center space-x-4 bg-black/40 border border-white/10 rounded-lg px-4 py-2 backdrop-blur-md shadow-[0_0_15px_rgba(0,255,255,0.1)]">
            <div className="flex items-center space-x-2">
                <div className="bg-cyan-500/20 p-1.5 rounded-full">
                    <Activity className="w-4 h-4 text-cyan-400" />
                </div>
                <span className="text-lg font-bold text-white tracking-wider">SPY</span>
            </div>

            <div className="h-8 w-px bg-white/10 mx-2" />

            <div className="flex flex-col">
                <div className="flex items-center space-x-2">
                    <span className={cn(
                        "text-2xl font-mono font-bold tracking-tight",
                        isUp ? "text-green-400" : "text-red-400"
                    )}>
                        {price?.toFixed(2) || '---'}
                    </span>
                    {change !== 0 && (
                        <span className={cn(
                            "flex items-center text-xs font-medium px-1.5 py-0.5 rounded",
                            isUp ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"
                        )}>
                            {isUp ? <ArrowUp className="w-3 h-3 mr-1" /> : <ArrowDown className="w-3 h-3 mr-1" />}
                            {Math.abs(change).toFixed(2)}
                        </span>
                    )}
                </div>
                <span className="text-[10px] text-muted-foreground font-mono">
                    {timestamp ? new Date(timestamp).toLocaleTimeString() : 'Loading...'}
                </span>
            </div>
        </div>
    );
}
