import { useMemo } from 'react';
import {
    ComposedChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Scatter,
    Cell,
    ZAxis
} from 'recharts';
import { SpyGreeksResponse } from '../api/greeks';
import FrameCard from '@/features/analytics/components/FrameCard';
import { Move } from 'lucide-react';

interface IntervalMapChartProps {
    history: SpyGreeksResponse[];
}

export default function IntervalMapChart({ history }: IntervalMapChartProps) {
    const { scatterData, lineData, domainY } = useMemo(() => {
        if (!history || history.length === 0) {
            return { scatterData: [], lineData: [], domainY: ['auto', 'auto'] };
        }

        const scatter = [];
        const line = [];
        let minStrike = Infinity;
        let maxStrike = -Infinity;

        // Process data newest to oldest (API usually returns newest first, but for chart we need oldest to newest left-to-right)
        // Actually, let's sort by time just to be safe.
        const sortedHistory = [...history].sort((a, b) => {
            const tA = a.created_at ? new Date(a.created_at).getTime() : 0;
            const tB = b.created_at ? new Date(b.created_at).getTime() : 0;
            return tA - tB;
        });

        for (const snap of sortedHistory) {
            let timeStr = 'Invalid';
            if (snap.created_at) {
                try {
                    const d = new Date(snap.created_at);
                    if (!isNaN(d.getTime())) {
                        timeStr = new Intl.DateTimeFormat('en-US', {
                            timeZone: 'America/New_York',
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                            hour12: false
                        }).format(d);
                    } else {
                        timeStr = 'Invalid Date';
                    }
                } catch (e) {
                    console.error("Date parsing error:", e, snap.created_at);
                    timeStr = 'Error';
                }
            } else {
                timeStr = 'Missing';
            }

            line.push({
                time: timeStr,
                spot: snap.spot_price
            });

            for (const strikeData of snap.strikes) {
                // Filter out small GEX to reduce noise if needed, or just plot all
                // For visual clarity, maybe only plot significant GEX?
                // User said "max_strikes=30" so we probably have the relevant ones.

                scatter.push({
                    time: timeStr, // Shared X axis category
                    strike: strikeData.strike,
                    gex: strikeData.net_gex,
                    absGex: Math.abs(strikeData.net_gex),
                    isPositive: strikeData.net_gex > 0
                });

                minStrike = Math.min(minStrike, strikeData.strike);
                maxStrike = Math.max(maxStrike, strikeData.strike);
            }

            // Also account for spot price in Y domain
            minStrike = Math.min(minStrike, snap.spot_price);
            maxStrike = Math.max(maxStrike, snap.spot_price);
        }

        // Add some padding to Y domain
        const padding = (maxStrike - minStrike) * 0.1;

        return {
            scatterData: scatter,
            lineData: line,
            domainY: [Math.floor(minStrike - padding), Math.ceil(maxStrike + padding)]
        };
    }, [history]);

    if (!history || history.length === 0) {
        return (
            <FrameCard className="h-full flex items-center justify-center">
                <p className="text-muted-foreground">Waiting for history data...</p>
            </FrameCard>
        );
    }

    return (
        <FrameCard className="h-full flex flex-col">
            <div className="flex justify-between items-center mb-4 drag-handle cursor-move active:cursor-grabbing">
                <div className="flex items-center">
                    <Move className="w-4 h-4 text-gray-500 mr-2" />
                    <h3 className="text-lg font-bold text-white tracking-wider flex items-center">
                        <span className="w-2 h-6 bg-blue-600 mr-2 rounded-sm shadow-[0_0_10px_#2563eb]"></span>
                        INTERVAL MAP (GEX)
                    </h3>
                </div>
                <div className="flex items-center gap-4 text-xs font-mono">
                    <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                        <span className="text-muted-foreground">Positive GEX</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-red-500"></div>
                        <span className="text-muted-foreground">Negative GEX</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <div className="w-4 h-0.5 bg-blue-400"></div>
                        <span className="text-muted-foreground">Spot Price</span>
                    </div>
                </div>
            </div>

            <div className="flex-1 w-full min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart
                        data={lineData}
                        margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                        <XAxis
                            dataKey="time"
                            type="category"
                            allowDuplicatedCategory={false} // Important for ComposedChart with Scatter
                            stroke="#888"
                            tick={{ fill: '#888', fontSize: 10 }}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis
                            dataKey="strike"
                            type="number"
                            domain={domainY}
                            stroke="#888"
                            tick={{ fill: '#888', fontSize: 12 }}
                            tickLine={false}
                            axisLine={false}
                            label={{ value: 'Strike Price ($)', angle: -90, position: 'insideLeft', fill: '#888', fontSize: 10 }}
                        />
                        <ZAxis type="number" dataKey="absGex" range={[50, 400]} />

                        <Tooltip
                            cursor={{ strokeDasharray: '3 3' }}
                            content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                    // Custom tooltip to handle both Line and Scatter data
                                    const data = payload[0].payload;
                                    return (
                                        <div className="bg-black/90 border border-white/10 p-3 rounded-lg backdrop-blur-md shadow-xl">
                                            <p className="text-xs text-gray-400 mb-1">{data.time}</p>
                                            {payload.map((entry: any, idx: number) => (
                                                <div key={idx} className="flex items-center gap-2 mb-1">
                                                    <div
                                                        className="w-2 h-2 rounded-full"
                                                        style={{ backgroundColor: entry.color || entry.stroke }}
                                                    />
                                                    <span className="text-sm font-mono text-white">
                                                        {entry.name === 'Spot Price'
                                                            ? `Spot: $${entry.value}`
                                                            : `Strike $${entry.payload.strike}: $${(entry.payload.gex / 1000000).toFixed(2)}M`
                                                        }
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    );
                                }
                                return null;
                            }}
                        />

                        {/* Spot Price Line */}
                        <Line
                            data={lineData}
                            dataKey="spot"
                            name="Spot Price"
                            stroke="#60a5fa"
                            strokeWidth={2}
                            dot={false}
                            type="monotone"
                            isAnimationActive={false}
                        />

                        {/* GEX Bubbles */}
                        <Scatter
                            data={scatterData}
                            name="GEX"
                            isAnimationActive={false}
                        >
                            {scatterData.map((entry, index) => (
                                <Cell
                                    key={`cell-${index}`}
                                    fill={entry.isPositive ? '#22c55e' : '#ef4444'}
                                    fillOpacity={0.6}
                                />
                            ))}
                        </Scatter>

                    </ComposedChart>
                </ResponsiveContainer>
            </div>
        </FrameCard>
    );
}
