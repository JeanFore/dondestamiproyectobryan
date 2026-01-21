import { useMemo } from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    ReferenceLine,
    Cell
} from 'recharts';
import { StrikeGexData } from '../api/greeks';
import FrameCard from '@/features/analytics/components/FrameCard';
import { Move } from 'lucide-react';

interface GexProfileChartProps {
    data: StrikeGexData[];
    spotPrice: number;
    onStrikeClick: (strike: number) => void;
}

export default function GexProfileChart({ data, spotPrice, onStrikeClick }: GexProfileChartProps) {
    const chartData = useMemo(() => {
        if (!data) return [];
        return data.map(d => ({
            ...d,
            formattedGex: d.net_gex / 1000000 // Convert to millions for display
        }));
    }, [data]);

    if (!data || data.length === 0) {
        return (
            <FrameCard className="h-full flex items-center justify-center">
                <p className="text-muted-foreground">No GEX data available</p>
            </FrameCard>
        );
    }

    return (
        <FrameCard className="h-full flex flex-col">
            <div className="flex justify-between items-center mb-4 drag-handle cursor-move active:cursor-grabbing">
                <div className="flex items-center">
                    <Move className="w-4 h-4 text-gray-500 mr-2" />
                    <h3 className="text-lg font-bold text-white tracking-wider flex items-center">
                        <span className="w-2 h-6 bg-cyan-500 mr-2 rounded-sm shadow-[0_0_10px_#06b6d4]"></span>
                        NET GEX PROFILE
                    </h3>
                </div>
                <span className="text-xs text-muted-foreground font-mono">($ Millions)</span>
            </div>

            <div className="flex-1 w-full min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={chartData}
                        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                        onClick={(state: any) => {
                            if (state && state.activePayload && state.activePayload[0]) {
                                onStrikeClick(state.activePayload[0].payload.strike);
                            }
                        }}
                    >
                        <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                        <XAxis
                            dataKey="strike"
                            type="number"
                            domain={['dataMin', 'dataMax']}
                            ticks={data.map(d => d.strike)}
                            interval="preserveStartEnd"
                            stroke="#888"
                            tick={{ fill: '#888', fontSize: 12 }}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis
                            stroke="#888"
                            tick={{ fill: '#888', fontSize: 12 }}
                            tickLine={false}
                            axisLine={false}
                        />
                        <Tooltip
                            cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                            content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                    const data = payload[0].payload;
                                    return (
                                        <div className="bg-black/90 border border-white/10 p-3 rounded-lg backdrop-blur-md shadow-xl">
                                            <p className="text-sm font-bold text-white mb-1">Strike: {data.strike}</p>
                                            <p className={`text-sm font-mono ${data.net_gex >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                                Net GEX: ${data.formattedGex.toFixed(2)}M
                                            </p>
                                        </div>
                                    );
                                }
                                return null;
                            }}
                        />
                        <ReferenceLine x={spotPrice} stroke="#facc15" strokeDasharray="3 3" label={{ position: 'top', value: 'SPOT', fill: '#facc15', fontSize: 10 }} />
                        <Bar dataKey="formattedGex" radius={[4, 4, 0, 0]} cursor="pointer">
                            {chartData.map((entry, index) => (
                                <Cell
                                    key={`cell-${index}`}
                                    fill={entry.formattedGex >= 0 ? '#10b981' : '#ef4444'}
                                    stroke={entry.formattedGex >= 0 ? '#059669' : '#b91c1c'}
                                    strokeWidth={1}
                                />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </FrameCard>
    );
}
